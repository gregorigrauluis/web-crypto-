// GET /api/bitcoin → Bitcoin network data: block height, fee estimates, mempool, difficulty adjustment, hashrate.
// Providers: mempool.space → Blockstream (height and fees only).
const { guard, getJson, timedFetch, firstOk, memo, cacheFor, fail, num, round } = require('./_lib');
const MS = 'https://mempool.space/api';

async function text(url) {
  const r = await timedFetch(url, {}, 3000);
  if (!r.ok) throw new Error(`http_${r.status}`);
  return (await r.text()).trim();
}

async function fromMempool() {
  const [height, fees, diff, pool, hash] = await Promise.allSettled([
    text(`${MS}/blocks/tip/height`), getJson(`${MS}/v1/fees/recommended`), getJson(`${MS}/v1/difficulty-adjustment`), getJson(`${MS}/mempool`), getJson(`${MS}/v1/mining/hashrate/3d`)
  ]);
  const h = height.status === 'fulfilled' ? num(height.value) : null;
  if (!h || fees.status !== 'fulfilled') throw new Error('mempool_core');
  const f = fees.value, d = diff.status === 'fulfilled' ? diff.value : null, m = pool.status === 'fulfilled' ? pool.value : null, hr = hash.status === 'fulfilled' ? hash.value : null;
  return {
    source: 'mempool.space', height: h,
    fees: { fastest: num(f.fastestFee), halfHour: num(f.halfHourFee), hour: num(f.hourFee), economy: num(f.economyFee), minimum: num(f.minimumFee) },
    difficulty: d ? { progress: round(num(d.progressPercent), 6), change: round(num(d.difficultyChange), 6), retargetAt: num(d.estimatedRetargetDate), remainingBlocks: num(d.remainingBlocks), avgBlockMs: num(d.timeAvg), nextRetargetHeight: num(d.nextRetargetHeight) } : null,
    mempool: m ? { count: num(m.count), vsize: num(m.vsize), totalFee: num(m.total_fee) } : null,
    hashrate: hr ? num(hr.currentHashrate) : null
  };
}

async function fromBlockstream() {
  const [h, est] = await Promise.all([text('https://blockstream.info/api/blocks/tip/height'), getJson('https://blockstream.info/api/fee-estimates')]);
  const pick = t => round(num(est?.[t]), 4);
  return { source: 'Blockstream', height: num(h), fees: { fastest: pick('1'), halfHour: pick('3'), hour: pick('6'), economy: pick('144'), minimum: pick('1008') }, difficulty: null, mempool: null, hashrate: null };
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'btc', max: 90, win: 60 })) return;
  if (Object.keys(req.query || {}).length) return fail(res, 'invalid_query', 400);
  try {
    const data = await memo('btc', 25000, 6 * 3600 * 1000, () => firstOk([fromMempool, fromBlockstream]));
    cacheFor(res, 30, 120);
    return res.status(200).json({ ...data, updatedAt: new Date().toISOString() });
  } catch (_) {
    return fail(res, 'bitcoin_unavailable');
  }
};
