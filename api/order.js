// Cash order request email via Resend. Env: RESEND_API_KEY, ENQUIRY_FROM_EMAIL, ORDER_NOTIFY_EMAIL.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = req.body || {};
  if (!b.name || !b.phone || !b.email || !Array.isArray(b.items) || !b.items.length)
    return res.status(400).json({ error: 'Missing order details.' });
  if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: 'Email is not configured.' });
  const text = ['Cash order request (pay on delivery/collection)', '',
    ...b.items.map(i => `- ${i.title} x ${i.qty}`), '',
    `Name: ${b.name}`, `Phone: ${b.phone}`, `Email: ${b.email}`,
    `Address: ${b.address || ''}`, `Notes: ${b.notes || ''}`].join('\n');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || 'website@argylefencing.com',
      to: [process.env.ORDER_NOTIFY_EMAIL || 'accounts@argylefencing.com'],
      reply_to: b.email, subject: `Shop order request from ${b.name}`, text,
    }),
  });
  if (!r.ok) return res.status(502).json({ error: 'Email sending failed.' });
  return res.status(200).json({ ok: true });
};
