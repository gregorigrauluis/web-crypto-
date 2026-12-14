// Formulario de contacto: valida, comprueba origen, limita envíos y reenvía por Resend.
// Requiere variables de entorno: RESEND_API_KEY, CONTACT_TO y CONTACT_FROM.
const { guard } = require('./_guard');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (await guard(req, res, { methods: ['POST'], bucket: 'c', max: 5, win: 600, maxBody: 8000 })) return;
  try { const o = req.headers.origin; if (!o || new URL(o).host !== req.headers.host) return res.status(403).json({ error: 'forbidden' }); }
  catch (e) { return res.status(403).json({ error: 'forbidden' }); }
  let d = req.body; if (typeof d === 'string') { if (Buffer.byteLength(d, 'utf8') > 8000) return res.status(413).json({ error: 'too_large' }); try { d = JSON.parse(d); } catch (e) { d = {}; } } d = d || {};
  if (Buffer.byteLength(JSON.stringify(d), 'utf8') > 8000) return res.status(413).json({ error: 'too_large' });
  if (d.web) return res.status(200).json({ ok: true }); // trampa antispam
  const name = String(d.name || '').trim().slice(0, 80), email = String(d.email || '').trim().slice(0, 120), msg = String(d.message || '').trim().slice(0, 3000);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || msg.length < 10) return res.status(400).json({ error: 'invalid' });
  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO, from = String(process.env.CONTACT_FROM || '').trim();
  if (!key || !to || !from || /[\r\n]/.test(from)) return res.status(503).json({ error: 'not_configured' });
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: 'Contacto web: ' + name.replace(/[\r\n]/g, ' '),
        html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p>${esc(msg).replace(/\n/g, '<br>')}</p>` }), signal: ctl.signal });
    if (!r.ok) throw new Error('send');
    return res.status(200).json({ ok: true });
  } catch (_) { return res.status(502).json({ error: 'send_failed' }); }
  finally { clearTimeout(timer); }
};
