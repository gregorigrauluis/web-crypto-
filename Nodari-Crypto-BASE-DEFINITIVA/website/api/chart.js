// Proxy de histórico de precios de CoinGecko con lista blanca, límite de peticiones y caché compartida.
const { guard } = require('./_guard');
const IDS = new Set(['bitcoin', 'ethereum', 'binancecoin', 'cardano', 'solana', 'ripple']);
const DAYS = new Set(['7', '30', '90']);

module.exports = async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (await guard(req, res, { methods: ['GET'], bucket: 'ch', max: 40, win: 60 })) return;

  const query = req.query || {};
  if (Object.keys(query).some(name => !['id', 'days'].includes(name))) return res.status(400).json({ error: 'invalid' });
  const idValue = query.id;
  const daysValue = query.days;
  const id = Array.isArray(idValue) ? '' : String(idValue || '');
  const days = Array.isArray(daysValue) ? '' : String(daysValue || '30');
  if (!IDS.has(id) || !DAYS.has(days)) return res.status(400).json({ error: 'invalid' });

  const key = process.env.COINGECKO_API_KEY;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const headers = { Accept: 'application/json' };
    if (key) headers['x-cg-demo-api-key'] = key;
    const endpoint = `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`;
    const upstream = await fetch(endpoint, { signal: ctl.signal, headers });
    if (!upstream.ok) throw new Error('upstream');
    const payload = await upstream.json();
    const raw = Array.isArray(payload.prices) ? payload.prices : [];
    const points = raw.filter(p => Array.isArray(p) && Number.isFinite(Number(p[0])) && Number.isFinite(Number(p[1])) && Number(p[1]) >= 0);
    if (points.length < 2) throw new Error('empty');

    const count = Math.min(120, points.length);
    const prices = Array.from({ length: count }, (_, i) => points[Math.round(i * (points.length - 1) / (count - 1))])
      .map(p => [Math.round(Number(p[0])), Number(Number(p[1]).toPrecision(8))]);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900, stale-if-error=86400');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(200).json({ source: 'CoinGecko', id, days: Number(days), prices });
  } catch (_) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'chart_unavailable' });
  } finally {
    clearTimeout(timer);
  }
};
