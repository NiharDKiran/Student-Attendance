const { sendAlert } = require('../backend/mailer');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { student_id, bpm, to } = req.body || {};
  // Prefer explicit 'to' param but allow student_id lookup in DB in future
  if (!to && !student_id) return res.status(400).json({ error: 'Missing to or student_id' });
  const recipient = to;
  try {
    await sendAlert(recipient, `Abnormal heartbeat detected`, `Student ${student_id || ''} reported abnormal BPM: ${bpm}`);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: String(err) }); }
};
