const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { sendAlert } = require('../mailer');

const SHARED_SECRET = process.env.ESP32_SECRET || 'esp32secret';
const db = new sqlite3.Database(path.join(__dirname, '..', 'attendance.db'));

router.post('/heartbeat', (req, res) => {
  const auth = req.headers['x-esp32-secret'];
  if (auth !== SHARED_SECRET) return res.status(403).json({ error: 'Forbidden' });

  const { student_id, bpm, raw } = req.body;
  if (!student_id) return res.status(400).json({ error: 'Missing student_id' });

  const stmt = db.prepare('INSERT INTO heartbeats (student_id, bpm, raw_json) VALUES (?, ?, ?)');
  stmt.run(student_id, bpm || null, raw ? JSON.stringify(raw) : null, function(err) {
    if (err) return res.status(500).json({ error: err.message });

    if (bpm === 0 || bpm < 40 || bpm > 180) {
      db.get('SELECT parent_email FROM students WHERE student_id = ?', [student_id], (err2, row) => {
        if (!err2 && row && row.parent_email) {
          sendAlert(row.parent_email, `Alert: heartbeat for ${student_id}`, `Abnormal heartbeat detected: ${bpm} bpm at ${new Date().toISOString()}`)
            .catch(console.error);
        }
      });
    }
    res.json({ ok: true });
  });
});

module.exports = router;
