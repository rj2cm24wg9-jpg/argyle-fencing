// Enquiry email via Resend. Env: RESEND_API_KEY, ENQUIRY_FROM_EMAIL, ENQUIRY_TO_EMAIL.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = req.body || {};
  if (b.company_website) return res.status(200).json({ ok: true }); // honeypot
  if (!b.name || !b.email || !b.message) return res.status(400).json({ error: 'Please complete name, email and message.' });
  if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: 'Email is not configured. Please call 07742 720881.' });
  const lines = Object.entries(b).filter(([k]) => k !== 'photos' && k !== 'company_website')
    .map(([k, v]) => `${k}: ${v}`).join('\n');
  const attachments = (b.photos || []).slice(0, 4).map(p => ({ filename: p.name, content: p.data }));
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || 'website@argylefencing.com',
      to: [process.env.ENQUIRY_TO_EMAIL || 'accounts@argylefencing.com'],
      reply_to: b.email,
      subject: `Website enquiry from ${b.name}`,
      text: lines, attachments,
    }),
  });
  if (!r.ok) return res.status(502).json({ error: 'Email sending failed. Please call 07742 720881.' });
  return res.status(200).json({ ok: true });
};
