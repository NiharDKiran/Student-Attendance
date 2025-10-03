const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'user@example.com',
    pass: process.env.SMTP_PASS || 'password'
  }
});

async function sendAlert(to, subject, text) {
  return transporter.sendMail({
    from: process.env.SMTP_FROM || 'no-reply@attendance.local',
    to,
    subject,
    text
  });
}

module.exports = { sendAlert };
