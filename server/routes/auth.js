const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../db');

const router = express.Router();
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
});

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isStrongPassword(password) {
  return (
    password.length >= 12 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function createSession(user) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
  return { token, user: { id: user.id, fullName: user.full_name, role: user.role } };
}

router.post('/register', async (req, res) => {
  const fullName = cleanText(req.body.fullName);
  const email = cleanText(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!fullName || fullName.length > 100) {
    return res.status(400).json({ error: 'Le nom est obligatoire (100 caractères maximum).' });
  }
  if (!EMAIL_FORMAT.test(email) || email.length > 255) {
    return res.status(400).json({ error: "L'email n'est pas valide." });
  }
  if (!isStrongPassword(password)) {
    return res.status(400).json({ error: 'Le mot de passe ne respecte pas les règles de sécurité.' });
  }
  if (req.body.acceptPrivacy !== true) {
    return res.status(400).json({ error: 'Vous devez accepter la politique de confidentialité.' });
  }

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    'INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, role',
    [fullName, email, passwordHash]
  );
  res.status(201).json(createSession(result.rows[0]));
});

router.post('/login', loginLimiter, async (req, res) => {
  const email = cleanText(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = result.rows[0];
  const isPasswordValid = user && (await bcrypt.compare(password, user.password_hash));

  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }
  res.json(createSession(user));
});

module.exports = router;
