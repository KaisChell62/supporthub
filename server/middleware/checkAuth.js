const jwt = require('jsonwebtoken');

function checkAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Vous devez être connecté.' });
  }
}

function checkRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Action non autorisée.' });
    }
    next();
  };
}

module.exports = { checkAuth, checkRole };
