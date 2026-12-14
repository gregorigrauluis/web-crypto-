// GET /api/history?sym=BTC&cg=bitcoin → daily closing prices in USD (up to ~5.5 years) for the DCA calculator.
// Providers: Binance (2 pages of 1,000 days) → Kraken (720 days) → CoinGecko (365 days).
const { guard, getJson, firstOk, memo, cacheFor, cgHeaders, fail, round } = require('./_lib');
const KRAKEN = { BTC: 'XBT', DOGE: 'XDG' };
const DAY = 86400000;

const finish = (source, rows) => {
  const map = new Map();
  for (const [t, c] of rows) if (Number.isFinite(t) && Number.isFinite(c) && c > 0) map.set(Math.floor(t / DAY) * DAY, round(c));
  const days = [...map.entries()].sort((a, b) => a[0] - b[0]);
  if (days.length < 30) throw new Error('too_few');
  return { source, days };
};

async function binance(sym) {
  const base = `https://data-api.binance.vision/api/v3/klines?symbol=${sym}USDT&interval=1d&limit=1000`;
  const recent = await getJson(base, {}, 3000);
  if (!Array.isArray(recent) || !recent.length) throw new Error('bn_empty');
  let rows = recent;
  if (recent.length === 1000) {
    const older = await getJson(`${base}&endTime=${Number(recent[0][0]) - 1}`, {}, 3000).catch(() => []);
    if (Array.isArray(older)) rows = older.concat(recent);
  }
  return finish('Binance', rows.map(k => [Number(k[0]), Number(k[4])]));
}

async function kraken(sym) {
  const p = await getJson(`https://api.kraken.com/0/public/OHLC?pair=${(KRAKEN[sym] || sym)}USD&interval=1440`, {}, 3000);
  const key = Object.keys(p?.result || {}).find(k => k !== 'last');
  if (!key) throw new Error('kr_empty');
  return finish('Kraken', p.result[key].map(k => [k[0] * 1000, Number(k[4])]));
}

async function coingecko(cg) {
  if (!cg) throw new Error('no_id');
  const p = await getJson(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(cg)}/market_chart?vs_currency=usd&days=365&interval=daily`, { headers: cgHeaders() }, 3500);
  return finish('CoinGecko', (p?.prices || []).map(([t, c]) => [Number(t), Number(c)]));
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'history', max: 40, win: 60 })) return;
  const q = req.query || {};
  if (Object.keys(q).some(k => !['sym', 'cg'].includes(k))) return fail(res, 'invalid_query', 400);
  const sym = String(Array.isArray(q.sym) ? '' : q.sym || '').toUpperCase();
  const cg = String(Array.isArray(q.cg) ? '' : q.cg || '').toLowerCase();
  if (!/^[A-Z0-9]{2,12}$/.test(sym) || (cg && !/^[a-z0-9-]{2,80}$/.test(cg))) return fail(res, 'invalid_query', 400);
  try {
    const data = await memo(`h:${sym}:${cg}`, 3 * 3600 * 1000, 48 * 3600 * 1000, () => firstOk([() => binance(sym), () => kraken(sym), () => coingecko(cg)]));
    cacheFor(res, 21600, 43200);
    return res.status(200).json({ sym, ...data });
  } catch (_) {
    return fail(res, 'history_unavailable');
  }
};
