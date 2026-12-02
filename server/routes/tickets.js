const express = require('express');
const pool = require('../db');
const { checkAuth, checkRole } = require('../middleware/checkAuth');

const router = express.Router();
const STATUSES = ['ouvert', 'ferme'];

router.use(checkAuth);

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

async function findTicket(ticketId, user) {
  if (!/^\d{1,9}$/.test(ticketId)) return null;
  const result = await pool.query(
    `SELECT t.id, t.title, t.description, t.status, t.user_id, t.created_at, u.full_name AS author
     FROM tickets t JOIN users u ON u.id = t.user_id
     WHERE t.id = $1`,
    [ticketId]
  );
  const ticket = result.rows[0];
  if (!ticket) return null;
  if (user.role === 'employee' && ticket.user_id !== user.id) return null;
  return ticket;
}

router.get('/', async (req, res) => {
  const status = req.query.status || null;
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }

  const ownerId = req.user.role === 'employee' ? req.user.id : null;
  const result = await pool.query(
    `SELECT t.id, t.title, t.status, t.created_at, u.full_name AS author,
       (SELECT COUNT(*) FROM messages m WHERE m.ticket_id = t.id)::int AS message_count
     FROM tickets t JOIN users u ON u.id = t.user_id
     WHERE ($1::int IS NULL OR t.user_id = $1) AND ($2::text IS NULL OR t.status = $2)
     ORDER BY t.created_at DESC`,
    [ownerId, status]
  );
  res.json(result.rows);
});

router.post('/', checkRole('employee'), async (req, res) => {
  const title = cleanText(req.body.title);
  const description = cleanText(req.body.description);

  if (!title || title.length > 100) {
    return res.status(400).json({ error: 'Le titre est obligatoire (100 caractères maximum).' });
  }
  if (!description || description.length > 5000) {
    return res.status(400).json({ error: 'La description est obligatoire.' });
  }

  const result = await pool.query(
    'INSERT INTO tickets (title, description, user_id) VALUES ($1, $2, $3) RETURNING *',
    [title, description, req.user.id]
  );
  res.status(201).json(result.rows[0]);
});

router.get('/:id', async (req, res) => {
  const ticket = await findTicket(req.params.id, req.user);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket introuvable.' });
  }

  const messages = await pool.query(
    `SELECT m.id, m.content, m.created_at, u.full_name AS author, u.role AS author_role
     FROM messages m JOIN users u ON u.id = m.user_id
     WHERE m.ticket_id = $1
     ORDER BY m.created_at ASC`,
    [ticket.id]
  );
  res.json({ ...ticket, messages: messages.rows });
});

router.post('/:id/messages', async (req, res) => {
  const ticket = await findTicket(req.params.id, req.user);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket introuvable.' });
  }

  const content = cleanText(req.body.content);
  if (!content || content.length > 5000) {
    return res.status(400).json({ error: 'Le message est obligatoire.' });
  }

  const result = await pool.query(
    'INSERT INTO messages (content, ticket_id, user_id) VALUES ($1, $2, $3) RETURNING *',
    [content, ticket.id, req.user.id]
  );
  res.status(201).json(result.rows[0]);
});

router.patch('/:id/status', checkRole('technician'), async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }

  const ticket = await findTicket(req.params.id, req.user);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket introuvable.' });
  }

  const result = await pool.query(
    'UPDATE tickets SET status = $1 WHERE id = $2 RETURNING id, status',
    [status, ticket.id]
  );
  res.json(result.rows[0]);
});

module.exports = router;
