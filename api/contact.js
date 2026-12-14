// POST /api/contact → validates the form and forwards it by email with Resend.
// Environment variables (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  secret key from resend.com
//   CONTACT_TO      inbox that receives the messages (e.g. your Gmail)
//   CONTACT_FROM    sender on a domain verified in Resend, e.g. "Nodari <web@nodaricrypto.com>"
const { guard } = require('./_lib');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (await guard(req, res, { methods: ['POST'], bucket: 'contact', max: 5, win: 600, maxBody: 8000 })) return;
  try {
    const origin = req.headers.origin;
    if (!origin || new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'forbidden' });
  } catch (_) { return res.status(403).json({ error: 'forbidden' }); }

  let d = req.body;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { d = {}; } }
  d = d && typeof d === 'object' ? d : {};
  if (d.website) return res.status(200).json({ ok: true }); // honeypot: bots fill hidden fields
  const started = Number(d.t);
  if (Number.isFinite(started) && Date.now() - started < 2500) return res.status(200).json({ ok: true }); // submitted too fast to be human

  const name = String(d.name || '').trim().slice(0, 80);
  const email = String(d.email || '').trim().slice(0, 120);
  const msg = String(d.message || '').trim().slice(0, 4000);
  const lang = d.lang === 'es' ? 'es' : 'en';
  if (name.length < 2 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email) || msg.length < 10) return res.status(400).json({ error: 'invalid' });

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO, from = String(process.env.CONTACT_FROM || '').trim();
  if (!key || !to || !from || /[\r\n]/.test(from)) return res.status(503).json({ error: 'not_configured' });

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: to.split(',').map(s => s.trim()).filter(Boolean), reply_to: email,
        subject: `[Nodari ${lang.toUpperCase()}] ${name.replace(/[\r\n]/g, ' ')}`,
        html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p>${esc(msg).replace(/\n/g, '<br>')}</p>`,
        text: `${name} <${email}>\n\n${msg}`
      }),
      signal: ctl.signal
    });
    if (!r.ok) throw new Error('send');
    return res.status(200).json({ ok: true });
  } catch (_) {
    return res.status(502).json({ error: 'send_failed' });
  } finally {
    clearTimeout(timer);
  }
};
