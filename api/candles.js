// GET /api/candles?sym=BTC&cg=bitcoin&range=1D|7D|1M|3M|1Y|5Y
// Returns OHLCV candles in USD: { source, interval (ms), candles: [[t, o, h, l, c, v], ...] } ascending.
// Providers: Binance (spot USDT pairs) → Coinbase → Kraken → CoinGecko OHLC.
const { guard, getJson, firstOk, memo, cacheFor, cgHeaders, fail, round } = require('./_lib');

const RANGES = {
  '1D': { bn: ['5m', 288], cb: [300, 288], kr: [5, 288], cg: 1, ms: 300000, ttl: 60 },
  '7D': { bn: ['1h', 168], cb: [3600, 168], kr: [60, 168], cg: 7, ms: 3600000, ttl: 300 },
  '1M': { bn: ['4h', 180], cb: [21600, 120], kr: [240, 180], cg: 30, ms: 14400000, ttl: 900 },
  '3M': { bn: ['1d', 90], cb: [86400, 90], kr: [1440, 90], cg: 90, ms: 86400000, ttl: 3600 },
  '1Y': { bn: ['1d', 365], cb: [86400, 300], kr: [1440, 365], cg: 365, ms: 86400000, ttl: 3600 },
  '5Y': { bn: ['1w', 261], cb: null, kr: [10080, 261], cg: null, ms: 604800000, ttl: 21600 }
};
const KRAKEN = { BTC: 'XBT', DOGE: 'XDG' };
const STABLE = new Set(['USDT', 'USDC', 'DAI', 'FDUSD', 'TUSD', 'USDE', 'PYUSD', 'USDS', 'USD1']);

const okCandles = rows => {
  const out = rows.filter(r => r.every(Number.isFinite) && r[4] > 0).sort((a, b) => a[0] - b[0]);
  if (out.length < 5) throw new Error('too_few');
  return out.map(r => [r[0], round(r[1]), round(r[2]), round(r[3]), round(r[4]), round(r[5] || 0, 8)]);
};

async function binance(sym, cfg) {
  if (sym === 'USDT') throw new Error('no_pair');
  const [interval, limit] = cfg.bn;
  const rows = await getJson(`https://data-api.binance.vision/api/v3/klines?symbol=${sym}USDT&interval=${interval}&limit=${limit}`, {}, 2500);
  if (!Array.isArray(rows)) throw new Error('bn_invalid');
  return { source: 'Binance', candles: okCandles(rows.map(k => [Number(k[0]), Number(k[1]), Number(k[2]), Number(k[3]), Number(k[4]), Number(k[7])])) };
}

async function coinbase(sym, cfg) {
  if (!cfg.cb) throw new Error('no_range');
  const [gran, count] = cfg.cb;
  const end = Math.floor(Date.now() / 1000);
  const start = end - gran * count;
  const rows = await getJson(`https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=${gran}&start=${new Date(start * 1000).toISOString()}&end=${new Date(end * 1000).toISOString()}`, {}, 2500);
  if (!Array.isArray(rows)) throw new Error('cb_invalid');
  // Coinbase: [time, low, high, open, close, volume(base)] → volume converted to quote (USD) approx. with close.
  return { source: 'Coinbase', candles: okCandles(rows.map(k => [k[0] * 1000, k[3], k[2], k[1], k[4], k[5] * k[4]])) };
}

async function kraken(sym, cfg) {
  const [interval, count] = cfg.kr;
  const pair = (KRAKEN[sym] || sym) + 'USD';
  const p = await getJson(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=${interval}`, {}, 2500);
  if (p?.error?.length) throw new Error('kr_error');
  const key = Object.keys(p?.result || {}).find(k => k !== 'last');
  const rows = key ? p.result[key] : null;
  if (!Array.isArray(rows)) throw new Error('kr_invalid');
  return { source: 'Kraken', candles: okCandles(rows.slice(-count).map(k => [k[0] * 1000, Number(k[1]), Number(k[2]), Number(k[3]), Number(k[4]), Number(k[6]) * Number(k[5] || k[4])])) };
}

async function coingecko(cg, cfg) {
  if (!cfg.cg || !cg) throw new Error('no_range');
  const rows = await getJson(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(cg)}/ohlc?vs_currency=usd&days=${cfg.cg}`, { headers: cgHeaders() }, 3000);
  if (!Array.isArray(rows)) throw new Error('cg_invalid');
  return { source: 'CoinGecko', candles: okCandles(rows.map(k => [k[0], k[1], k[2], k[3], k[4], 0])) };
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'candles', max: 90, win: 60 })) return;
  const q = req.query || {};
  if (Object.keys(q).some(k => !['sym', 'cg', 'range'].includes(k))) return fail(res, 'invalid_query', 400);
  const sym = String(Array.isArray(q.sym) ? '' : q.sym || '').toUpperCase();
  const cg = String(Array.isArray(q.cg) ? '' : q.cg || '').toLowerCase();
  const range = String(Array.isArray(q.range) ? '' : q.range || '7D').toUpperCase();
  const cfg = RANGES[range];
  if (!/^[A-Z0-9]{2,12}$/.test(sym) || (cg && !/^[a-z0-9-]{2,80}$/.test(cg)) || !cfg) return fail(res, 'invalid_query', 400);
  try {
    const attempts = STABLE.has(sym)
      ? [() => coinbase(sym, cfg), () => kraken(sym, cfg), () => coingecko(cg, cfg), () => binance(sym, cfg)]
      : [() => binance(sym, cfg), () => coinbase(sym, cfg), () => kraken(sym, cfg), () => coingecko(cg, cfg)];
    const data = await memo(`c:${sym}:${cg}:${range}`, cfg.ttl * 1000 * 0.8, 24 * 3600 * 1000, () => firstOk(attempts));
    cacheFor(res, cfg.ttl, cfg.ttl * 4);
    return res.status(200).json({ sym, range, interval: cfg.ms, ...data });
  } catch (_) {
    return fail(res, 'chart_unavailable');
  }
};
