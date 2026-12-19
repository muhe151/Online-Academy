const escapeHtml = value => String(value || '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export async function sendAccountNotification(user, subject, heading, message) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [user.email],
        subject,
        html: `<div style="font:16px/1.6 Arial,sans-serif;color:#24304d;max-width:560px;margin:auto"><h2>${escapeHtml(heading)}</h2><p>Hello ${escapeHtml(user.name)},</p><p>${escapeHtml(message)}</p><p style="color:#78819a">If you did not do this, contact hello@daloacademy.com.</p><p>Dalo Academy</p></div>`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.error('Email notification failed:', response.status, await response.text());
  } catch (error) {
    console.error('Email notification failed:', error.message);
  }
}
