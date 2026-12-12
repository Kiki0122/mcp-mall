const nodemailer = require('nodemailer');

let cachedTransporter = null;

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return cachedTransporter;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Forwards a contact form submission to the configured admin email.
 * Returns { sent: boolean, messageId?: string, reason?: string }.
 */
async function sendContactEmail({ name, email, phone, message, toEmail }) {
  const recipient = toEmail || process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  if (!isSmtpConfigured() || !recipient) {
    console.warn(
      '⚠️  SMTP is not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS, ADMIN_EMAIL in backend/.env). Skipping email forward.'
    );
    return { sent: false, reason: 'SMTP is not configured.' };
  }

  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `"MCP Mall Website" <${process.env.SMTP_USER}>`;
  const subject = `[MCP Mall Contact] Pesan baru dari ${name}`;

  const text = [
    'Pesan baru dari form Contact & Location MCP Mall:',
    '',
    `Nama    : ${name}`,
    `Email   : ${email}`,
    `Telepon : ${phone || '-'}`,
    '',
    'Pesan:',
    message,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1f2937;">
      <h2 style="color: #7c1d26; margin-bottom: 16px;">Pesan Baru — MCP Mall Contact Form</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        <tr>
          <td style="padding: 6px 0; font-weight: bold; width: 100px;">Nama</td>
          <td style="padding: 6px 0;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Email</td>
          <td style="padding: 6px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Telepon</td>
          <td style="padding: 6px 0;">${escapeHtml(phone || '-')}</td>
        </tr>
      </table>
      <div style="padding: 14px; background: #f9fafb; border-left: 4px solid #7c1d26; white-space: pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin-top: 16px; font-size: 12px; color: #6b7280;">
        Balas email ini langsung untuk membalas pengirim (${escapeHtml(email)}).
      </p>
    </div>
  `;

  const info = await transporter.sendMail({
    from,
    to: recipient,
    replyTo: email,
    subject,
    text,
    html,
  });

  return { sent: true, messageId: info.messageId };
}

module.exports = { sendContactEmail, isSmtpConfigured };
