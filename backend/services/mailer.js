const nodemailer = require("nodemailer");

let transporter = null;

// Only builds a real SMTP transporter if EMAIL_USER/EMAIL_PASS are set.
// Without them (e.g. local dev where no one wants to configure Gmail just to
// click around), sendPasswordResetEmail falls back to logging the link to
// the console so the flow is still fully testable.
function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return transporter;
}

async function sendPasswordResetEmail(toEmail, resetUrl) {
  const t = getTransporter();

  if (!t) {
    console.log(`\n📧 EMAIL_USER/EMAIL_PASS not set — password reset link for ${toEmail}:\n${resetUrl}\n`);
    return;
  }

  await t.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: toEmail,
    subject: "Reset your ProductScribe password",
    html: `
      <p>You (or someone else) requested a password reset for your ProductScribe account.</p>
      <p><a href="${resetUrl}">Click here to choose a new password</a></p>
      <p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
    `,
  });
}

module.exports = { sendPasswordResetEmail };