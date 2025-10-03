const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '..', 'attendance.db'));
const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_strong_secret';

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

router.post('/mark', auth, (req, res) => {
  const student_id = req.user.student_id;
  const method = req.body.method || 'password';
  const stmt = db.prepare('INSERT INTO attendance (student_id, method) VALUES (?, ?)');
  stmt.run(student_id, method, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true, id: this.lastID });
  });
});

module.exports = router;
