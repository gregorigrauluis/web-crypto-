// API de mercado con proveedor principal y alternativa automática.
// Las claves solo se leen en el servidor y nunca se devuelven al navegador.
const { guard } = require('./_guard');

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const clean = s => String(s == null ? '' : s).replace(/[^\w .\-+()\/]/g, '').slice(0, 40);
const PCT = ['percent_change_1h', 'percent_change_24h', 'percent_change_7d', 'percent_change_30d', 'percent_change_60d', 'percent_change_90d'];
const CMC_BASE = 'https://pro-api.coinmarketcap.com';
const CG_BASE = 'https://api.coingecko.com/api/v3';

async function timedFetch(url, options = {}, timeoutMs = 2400) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function normalizeCMC(payload) {
  if (payload?.status?.error_code != null && String(payload.status.error_code) !== '0') {
    throw new Error('cmc_provider_error');
  }
  const source = Array.isArray(payload?.data) ? payload.data : [];
  const data = source.slice(0, 30).map(c => {
    const q = (c.quote && c.quote.USD) || {};
    const quote = {
      price: num(q.price),
      volume_24h: num(q.volume_24h),
      market_cap: num(q.market_cap),
      last_updated: typeof q.last_updated === 'string' ? q.last_updated : null
    };
    PCT.forEach(field => { quote[field] = num(q[field]); });
    return {
      id: num(c.id),
      cmc_rank: num(c.cmc_rank),
      name: clean(c.name),
      symbol: clean(c.symbol).toUpperCase(),
      slug: clean(c.slug),
      circulating_supply: num(c.circulating_supply),
      total_supply: num(c.total_supply),
      max_supply: num(c.max_supply),
      quote: { USD: quote }
    };
  });
  if (!data.length || !data.some(c => c.quote.USD.price != null)) throw new Error('cmc_empty');
  const updatedAt = data.find(c => c.quote.USD.last_updated)?.quote.USD.last_updated || (typeof payload?.status?.timestamp === 'string' ? payload.status.timestamp : null);
  return { source: 'CoinMarketCap', updatedAt, data };
}

async function requestCMC(apiKey) {
  // CoinMarketCap Keyless publica listings bajo v3; la API autenticada clásica utiliza v1.
  const path = apiKey ? '/v1/cryptocurrency/listings/latest' : '/public-api/v3/cryptocurrency/listings/latest';
  const qs = new URLSearchParams({ start: '1', limit: '30', convert: 'USD', sort: 'market_cap', sort_dir: 'desc' });
  const headers = { Accept: 'application/json' };
  if (apiKey) headers['X-CMC_PRO_API_KEY'] = apiKey;
  const response = await timedFetch(`${CMC_BASE}${path}?${qs.toString()}`, { headers });
  if (!response.ok) throw new Error(`cmc_http_${response.status}`);
  return normalizeCMC(await response.json());
}

async function requestCoinGecko() {
  const qs = new URLSearchParams({
    vs_currency: 'usd', order: 'market_cap_desc', per_page: '30', page: '1',
    sparkline: 'false', price_change_percentage: '1h,24h,7d,30d'
  });
  const headers = { Accept: 'application/json' };
  const key = String(process.env.COINGECKO_API_KEY || '').trim();
  if (key) headers['x-cg-demo-api-key'] = key;
  const response = await timedFetch(`${CG_BASE}/coins/markets?${qs.toString()}`, { headers });
  if (!response.ok) throw new Error(`coingecko_http_${response.status}`);
  const payload = await response.json();
  if (!Array.isArray(payload)) throw new Error('coingecko_invalid_payload');
  const data = payload.slice(0, 30).map(c => {
    const quote = {
      price: num(c.current_price),
      volume_24h: num(c.total_volume),
      market_cap: num(c.market_cap),
      last_updated: typeof c.last_updated === 'string' ? c.last_updated : null,
      percent_change_1h: num(c.price_change_percentage_1h_in_currency),
      percent_change_24h: num(c.price_change_percentage_24h),
      percent_change_7d: num(c.price_change_percentage_7d_in_currency),
      percent_change_30d: num(c.price_change_percentage_30d_in_currency),
      percent_change_60d: null,
      percent_change_90d: null
    };
    return {
      id: null,
      cmc_rank: num(c.market_cap_rank),
      name: clean(c.name),
      symbol: clean(c.symbol).toUpperCase(),
      slug: clean(c.id),
      circulating_supply: num(c.circulating_supply),
      total_supply: num(c.total_supply),
      max_supply: num(c.max_supply),
      quote: { USD: quote }
    };
  });
  if (!data.length || !data.some(c => c.quote.USD.price != null)) throw new Error('coingecko_empty');
  return {
    source: 'CoinGecko',
    updatedAt: data.find(c => c.quote.USD.last_updated)?.quote.USD.last_updated || null,
    data
  };
}

module.exports = async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (await guard(req, res, { methods: ['GET'], bucket: 'm', max: 60, win: 60 })) return;
  if (Object.keys(req.query || {}).length) return res.status(400).json({ error: 'invalid_query' });

  res.setHeader('X-Robots-Tag', 'noindex');
  const apiKey = String(process.env.CMC_API_KEY || '').trim();
  const attempts = [];
  // Intenta el endpoint configurado y después el endpoint público sin clave si falla.
  if (apiKey) attempts.push(() => requestCMC(apiKey));
  attempts.push(() => requestCMC(''));
  // Alternativa independiente si CoinMarketCap está temporalmente inaccesible.
  attempts.push(() => requestCoinGecko());

  for (const attempt of attempts) {
    try {
      const result = await attempt();
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400');
      return res.status(200).json(result);
    } catch (_) {
      // No exponemos al navegador detalles internos, URLs con parámetros ni posibles claves.
    }
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(502).json({ error: 'market_unavailable' });
};
