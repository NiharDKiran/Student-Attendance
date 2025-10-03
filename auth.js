const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '..', 'attendance.db'));
const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_strong_secret';

// Register
router.post('/register', async (req, res) => {
  const { student_id, full_name, password, parent_email } = req.body;
  if (!student_id || !full_name || !password || !parent_email) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const password_hash = await bcrypt.hash(password, 10);
  const stmt = db.prepare('INSERT INTO students (student_id, full_name, password_hash, parent_email) VALUES (?, ?, ?, ?)');
  stmt.run(student_id, full_name, password_hash, parent_email, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Student ID already registered' });
      return res.status(500).json({ error: err.message });
    }
    res.json({ ok: true, student_id });
  });
});

// Password login
router.post('/login', (req, res) => {
  const { student_id, password } = req.body;
  if (!student_id || !password) return res.status(400).json({ error: 'Missing fields' });
  db.get('SELECT * FROM students WHERE student_id = ?', [student_id], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ student_id }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ ok: true, token, student_id });
  });
});

// Issue token for face-verified student (backend trusts caller)
router.post('/issue_token_for_face', (req, res) => {
  const { student_id } = req.body;
  if (!student_id) return res.status(400).json({ error: 'Missing' });
  db.get('SELECT * FROM students WHERE student_id = ?', [student_id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    const token = jwt.sign({ student_id }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ ok: true, token });
  });
});

module.exports = router;
