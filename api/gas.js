// GET /api/gas → Ethereum gas estimate (gwei) from the last 20 blocks via public JSON-RPC nodes.
const { guard, timedFetch, firstOk, memo, cacheFor, fail, round } = require('./_lib');
const RPCS = ['https://ethereum-rpc.publicnode.com', 'https://eth.llamarpc.com', 'https://1rpc.io/eth', 'https://eth.drpc.org'];

const hex = v => (typeof v === 'string' && /^0x[0-9a-f]+$/i.test(v) ? parseInt(v, 16) : NaN);
const median = arr => { const s = arr.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };

async function fromRpc(url) {
  const r = await timedFetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_feeHistory', params: ['0x14', 'latest', [10, 50, 90]] }) }, 2500);
  if (!r.ok) throw new Error(`http_${r.status}`);
  const p = await r.json();
  const fh = p?.result;
  if (!fh || !Array.isArray(fh.baseFeePerGas) || !Array.isArray(fh.reward)) throw new Error('rpc_invalid');
  const nextBase = hex(fh.baseFeePerGas[fh.baseFeePerGas.length - 1]);
  const oldest = hex(fh.oldestBlock);
  if (!Number.isFinite(nextBase) || !Number.isFinite(oldest)) throw new Error('rpc_values');
  const prio = [0, 1, 2].map(i => median(fh.reward.map(rw => hex(rw[i]))));
  const gwei = wei => round(wei / 1e9, 6);
  // Low: base + 10th percentile tip; average: base×1.1 + median tip; high: base×1.25 + 90th percentile tip.
  return {
    source: new URL(url).hostname, block: oldest + fh.reward.length - 1, baseFee: gwei(nextBase),
    low: gwei(nextBase + prio[0]), avg: gwei(nextBase * 1.1 + prio[1]), high: gwei(nextBase * 1.25 + prio[2]),
    tips: prio.map(gwei), utilization: round(median(fh.gasUsedRatio || []) * 100, 4)
  };
}

module.exports = async (req, res) => {
  if (await guard(req, res, { bucket: 'gas', max: 90, win: 60 })) return;
  if (Object.keys(req.query || {}).length) return fail(res, 'invalid_query', 400);
  try {
    const data = await memo('gas', 10000, 3600 * 1000, () => firstOk(RPCS.map(u => () => fromRpc(u))));
    cacheFor(res, 15, 45);
    return res.status(200).json({ ...data, updatedAt: new Date().toISOString() });
  } catch (_) {
    return fail(res, 'gas_unavailable');
  }
};
