// GET /api/global → total market cap, volume, dominance, Fear & Greed index (30 days) and trending coins.
const { guard, getJson, firstOk, memo, cacheFor, cgHeaders, fail, num, round, clean } = require('./_lib');

async function globalStats() {
  return firstOk([
    async () => {
      const p = (await getJson('https://api.coingecko.com/api/v3/global', { headers: cgHeaders() }, 3500))?.data;
      if (!p?.total_market_cap?.usd) throw new Error('cg_global');
      return {
        mcap: num(p.total_market_cap.usd), vol: num(p.total_volume?.usd), mcapChange24h: round(num(p.market_cap_change_percentage_24h_usd), 6),
        btcDom: round(num(p.market_cap_percentage?.btc), 6), ethDom: round(num(p.market_cap_percentage?.eth), 6), coins: num(p.active_cryptocurrencies), source: 'CoinGecko'
      };
    },
    async () => {
      const p = await getJson('https://api.coinpaprika.com/v1/global', {}, 3500);
      if (!p?.market_cap_usd) throw new Error('paprika_global');
      return { mcap: num(p.market_cap_usd), vol: num(p.volume_24h_usd), mcapChange24h: num(p.market_cap_change_24h), btcDom: num(p.bitcoin_dominance_percentage), ethDom: null, coins: num(p.cryptocurrencies_number), source: 'CoinPaprika' };
    }
  ]);
}

async function fearGreed() {
  const p = await getJson('https://api.alternative.me/fng/?limit=31', {}, 3500);
  const rows = Array.isArray(p?.data) ? p.data : [];
  const hist = rows.map(r => ({ v: num(r.value), l: clean(r.value_classification, 20), t: num(r.timestamp) * 1000 })).filter(r => r.v != null && r.t);
  if (!hist.length) throw new Error('fng_empty');
  return { value: hist[0].v, label: hist[0].l, ts: hist[0].t, history: hist.reverse(), source: 'Alternative.me' };
}

async function trending() {
  const p = await getJson('https://api.coingecko.com/api/v3/search/trending', { headers: cgHeaders() }, 3500);
  return (p?.coins || []).slice(0, 7).map(({ item }) => ({
    id: clean(item.id, 80), sym: clean(item.symbol, 15).toUpperCase(), name: clean(item.name), rank: num(item.market_cap_rank),
    img: typeof item.small === 'string' && item.small.startsWith('https://') ? item.small : null,
    ch24h: round(num(item.data?.price_change_percentage_24h?.usd), 6), price: num(item.data?.price)
  }));
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'global', max: 120, win: 60 })) return;
  try {
    const payload = await memo('global', 120000, 12 * 3600 * 1000, async () => {
      const [g, f, t] = await Promise.allSettled([globalStats(), fearGreed(), trending()]);
      if (g.status !== 'fulfilled' && f.status !== 'fulfilled') throw new Error('global_unavailable');
      return { global: g.status === 'fulfilled' ? g.value : null, fng: f.status === 'fulfilled' ? f.value : null, trending: t.status === 'fulfilled' ? t.value : [], updatedAt: new Date().toISOString() };
    });
    cacheFor(res, 300, 900);
    return res.status(200).json(payload);
  } catch (_) {
    return fail(res, 'global_unavailable');
  }
};
