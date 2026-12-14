// GET /api/market → top 100 coins by market cap (USD) + fiat exchange rates.
// Providers: CoinGecko → CoinPaprika → CoinMarketCap (keyless). Edge-cached for 60 s.
const { guard, getJson, firstOk, memo, cacheFor, cgHeaders, fail, num, round, clean } = require('./_lib');

const CG = 'https://api.coingecko.com/api/v3';
const FIATS = ['usd', 'eur', 'gbp', 'cad', 'aud', 'chf', 'jpy', 'mxn', 'brl', 'inr'];
// CoinGecko ids for symbols, used to keep links working when a fallback provider answers.
const CG_IDS = { BTC: 'bitcoin', ETH: 'ethereum', USDT: 'tether', XRP: 'ripple', BNB: 'binancecoin', SOL: 'solana', USDC: 'usd-coin', DOGE: 'dogecoin', ADA: 'cardano', TRX: 'tron', LINK: 'chainlink', AVAX: 'avalanche-2', DOT: 'polkadot', LTC: 'litecoin', BCH: 'bitcoin-cash', XLM: 'stellar', TON: 'the-open-network', SHIB: 'shiba-inu', HBAR: 'hedera-hashgraph', SUI: 'sui' };

function downsample(arr, n) {
  if (!Array.isArray(arr) || arr.length < 2) return null;
  const pts = arr.map(Number).filter(Number.isFinite);
  if (pts.length <= n) return pts.map(v => round(v, 6));
  return Array.from({ length: n }, (_, i) => round(pts[Math.round(i * (pts.length - 1) / (n - 1))], 6));
}

async function fromCoinGecko() {
  const qs = new URLSearchParams({ vs_currency: 'usd', order: 'market_cap_desc', per_page: '100', page: '1', sparkline: 'true', price_change_percentage: '1h,24h,7d,30d,1y', precision: 'full' });
  const rows = await getJson(`${CG}/coins/markets?${qs}`, { headers: cgHeaders() }, 4500);
  if (!Array.isArray(rows) || rows.length < 10) throw new Error('cg_empty');
  const data = rows.map(c => ({
    id: clean(c.id, 80), sym: clean(c.symbol, 15).toUpperCase(), name: clean(c.name), img: typeof c.image === 'string' && c.image.startsWith('https://') ? c.image.replace('/large/', '/small/') : null,
    rank: num(c.market_cap_rank), price: num(c.current_price), mcap: num(c.market_cap), vol: num(c.total_volume),
    ch1h: round(num(c.price_change_percentage_1h_in_currency), 6), ch24h: round(num(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h), 6),
    ch7d: round(num(c.price_change_percentage_7d_in_currency), 6), ch30d: round(num(c.price_change_percentage_30d_in_currency), 6), ch1y: round(num(c.price_change_percentage_1y_in_currency), 6),
    high: num(c.high_24h), low: num(c.low_24h), circ: num(c.circulating_supply), total: num(c.total_supply), max: num(c.max_supply), fdv: num(c.fully_diluted_valuation),
    ath: num(c.ath), athChg: round(num(c.ath_change_percentage), 6), athDate: typeof c.ath_date === 'string' ? c.ath_date.slice(0, 10) : null,
    spark: downsample(c.sparkline_in_7d?.price, 48)
  })).filter(c => c.price != null && c.id);
  const updatedAt = rows.map(c => c.last_updated).filter(Boolean).sort().pop() || new Date().toISOString();
  return { source: 'CoinGecko', sourceUrl: 'https://www.coingecko.com/', updatedAt, data };
}

async function fromPaprika() {
  const rows = await getJson('https://api.coinpaprika.com/v1/tickers?quotes=USD&limit=120', {}, 4500);
  if (!Array.isArray(rows) || rows.length < 10) throw new Error('paprika_empty');
  const data = rows.sort((a, b) => (a.rank || 9999) - (b.rank || 9999)).slice(0, 100).map(c => {
    const q = c.quotes?.USD || {};
    const sym = clean(c.symbol, 15).toUpperCase();
    return {
      id: CG_IDS[sym] || clean(c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), sym, name: clean(c.name), img: null,
      rank: num(c.rank), price: num(q.price), mcap: num(q.market_cap), vol: num(q.volume_24h),
      ch1h: num(q.percent_change_1h), ch24h: num(q.percent_change_24h), ch7d: num(q.percent_change_7d), ch30d: num(q.percent_change_30d), ch1y: num(q.percent_change_1y),
      high: null, low: null, circ: num(c.circulating_supply), total: num(c.total_supply), max: num(c.max_supply) || null, fdv: num(c.max_supply) && num(q.price) ? num(c.max_supply) * num(q.price) : null,
      ath: num(q.ath_price), athChg: num(q.percent_from_price_ath), athDate: typeof q.ath_date === 'string' ? q.ath_date.slice(0, 10) : null, spark: null
    };
  }).filter(c => c.price != null);
  return { source: 'CoinPaprika', sourceUrl: 'https://coinpaprika.com/', updatedAt: rows[0]?.last_updated || new Date().toISOString(), data };
}

async function fromCMC() {
  const qs = new URLSearchParams({ start: '1', limit: '100', convert: 'USD', sort: 'market_cap', sort_dir: 'desc' });
  const payload = await getJson(`https://pro-api.coinmarketcap.com/public-api/v3/cryptocurrency/listings/latest?${qs}`, {}, 4500);
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  if (rows.length < 10) throw new Error('cmc_empty');
  const data = rows.map(c => {
    const list = Array.isArray(c.quote) ? c.quote : Array.isArray(c.quotes) ? c.quotes : null;
    const q = (list ? list.find(x => x.symbol === 'USD' || x.name === 'USD') : c.quote?.USD) || {};
    const sym = clean(c.symbol, 15).toUpperCase();
    return {
      id: CG_IDS[sym] || clean(c.slug || c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), sym, name: clean(c.name),
      img: Number.isInteger(c.id) ? `https://s2.coinmarketcap.com/static/img/coins/64x64/${c.id}.png` : null,
      rank: num(c.cmc_rank ?? c.cmcRank), price: num(q.price), mcap: num(q.market_cap ?? q.marketCap), vol: num(q.volume_24h ?? q.volume24h),
      ch1h: num(q.percent_change_1h ?? q.percentChange1h), ch24h: num(q.percent_change_24h ?? q.percentChange24h), ch7d: num(q.percent_change_7d ?? q.percentChange7d),
      ch30d: num(q.percent_change_30d ?? q.percentChange30d), ch1y: null, high: null, low: null,
      circ: num(c.circulating_supply ?? c.circulatingSupply), total: num(c.total_supply ?? c.totalSupply), max: num(c.max_supply ?? c.maxSupply), fdv: null,
      ath: null, athChg: null, athDate: null, spark: null
    };
  }).filter(c => c.price != null);
  if (data.length < 10) throw new Error('cmc_invalid');
  return { source: 'CoinMarketCap', sourceUrl: 'https://coinmarketcap.com/', updatedAt: payload?.status?.timestamp || new Date().toISOString(), data };
}

async function fxRates() {
  return firstOk([
    async () => {
      const p = await getJson(`${CG}/exchange_rates`, { headers: cgHeaders() }, 3000);
      const usd = num(p?.rates?.usd?.value);
      if (!usd) throw new Error('fx_cg');
      const out = {};
      for (const f of FIATS) { const v = num(p.rates[f]?.value); if (v) out[f.toUpperCase()] = round(v / usd, 8); }
      if (Object.keys(out).length < 5) throw new Error('fx_cg_partial');
      return { rates: out, source: 'CoinGecko' };
    },
    async () => {
      const p = await getJson(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${FIATS.filter(f => f !== 'usd').map(f => f.toUpperCase()).join(',')}`, {}, 3000);
      if (!p?.rates) throw new Error('fx_ecb');
      return { rates: { USD: 1, ...p.rates }, source: 'ECB (Frankfurter)' };
    }
  ]);
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'market', max: 120, win: 60 })) return;
  try {
    const payload = await memo('market', 45000, 6 * 3600 * 1000, async () => {
      const [market, fx] = await Promise.all([
        firstOk([fromCoinGecko, fromPaprika, fromCMC]),
        fxRates().catch(() => ({ rates: { USD: 1 }, source: null }))
      ]);
      return { ...market, fx: fx.rates, fxSource: fx.source };
    });
    cacheFor(res, 60, 240);
    return res.status(200).json(payload);
  } catch (_) {
    return fail(res, 'market_unavailable');
  }
};
