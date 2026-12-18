import nodemailer from 'nodemailer';

let transporter;
function getTransporter() {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_EMAIL', 'SMTP_PASSWORD', 'SMTP_FROM_EMAIL'];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length) throw new Error(`Email service is not configured. Missing: ${missing.join(', ')}`);
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
      auth: { user: process.env.SMTP_EMAIL, pass: process.env.SMTP_PASSWORD }
    });
  }
  return transporter;
}

export async function sendPasswordResetOtp(email, otp) {
  const minutes = Number(process.env.OTP_EXPIRY_MINUTES || 5);
  const fromName = process.env.SMTP_FROM_NAME || 'HireTrack';
  const from = process.env.SMTP_FROM_EMAIL;
  const subject = 'Your HireTrack password reset code';
  const html = `<!doctype html><html><body style="margin:0;background:#f3f5fa;font-family:Arial,sans-serif;color:#182235"><div style="max-width:560px;margin:32px auto;background:#fff;border-radius:14px;padding:32px"><h1 style="color:#5365e8">HireTrack</h1><h2>Password reset request</h2><p>Use this one-time code to reset your HireTrack password:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:18px;background:#f2f4ff;border-radius:10px;text-align:center">${otp}</div><p>This code expires in ${minutes} minutes.</p><p style="color:#68748a;font-size:13px">Never share this code. HireTrack will never ask you to disclose it. If you did not request a password reset, you can ignore this email.</p></div></body></html>`;
  return getTransporter().sendMail({
    from: `"${fromName}" <${from}>`, to: email, subject,
    text: `Your HireTrack password reset code is ${otp}. It expires in ${minutes} minutes. Do not share this code.`,
    html
  });
}
