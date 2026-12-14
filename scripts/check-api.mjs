// Calls every API handler directly and prints a short health report. Usage: node scripts/check-api.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

function call(name, query = {}, method = 'GET', body) {
  const handler = require(`../api/${name}.js`);
  return new Promise(resolve => {
    const headers = {};
    const res = {
      statusCode: 200,
      setHeader: (k, v) => { headers[k.toLowerCase()] = v; },
      getHeader: k => headers[k.toLowerCase()],
      status(code) { this.statusCode = code; return this; },
      json(obj) { resolve({ status: this.statusCode, headers, body: obj }); return this; },
      end() { resolve({ status: this.statusCode, headers, body: null }); }
    };
    const req = { method, query, body, headers: { host: 'localhost', origin: 'http://localhost' }, socket: { remoteAddress: '127.0.0.1' } };
    Promise.resolve(handler(req, res)).catch(e => resolve({ status: 500, body: { error: e.message } }));
  });
}

const checks = [
  ['market', {}, r => `${r.body.source}, ${r.body.data?.length} coins, BTC $${r.body.data?.[0]?.price}, fx EUR ${r.body.fx?.EUR}, spark ${r.body.data?.[0]?.spark?.length}`],
  ['global', {}, r => `mcap $${(r.body.global?.mcap / 1e12).toFixed(2)}T (${r.body.global?.source}), F&G ${r.body.fng?.value} ${r.body.fng?.label}, trending ${r.body.trending?.length}`],
  ...['1D', '7D', '1M', '3M', '1Y', '5Y'].map(range => ['candles', { sym: 'BTC', cg: 'bitcoin', range }, r => `${range}: ${r.body.source}, ${r.body.candles?.length} candles, last close ${r.body.candles?.at(-1)?.[4]}`]),
  ['candles', { sym: 'ADA', cg: 'cardano', range: '7D' }, r => `ADA 7D: ${r.body.source}, ${r.body.candles?.length}`],
  ['candles', { sym: 'USDT', cg: 'tether', range: '7D' }, r => `USDT 7D: ${r.body.source}, ${r.body.candles?.length}`],
  ['candles', { sym: 'HYPE', cg: 'hyperliquid', range: '1M' }, r => `HYPE 1M: ${r.body.source}, ${r.body.candles?.length}`],
  ['candles', { sym: 'BTC', range: 'BAD' }, r => `invalid range → ${r.status}`],
  ['history', { sym: 'BTC', cg: 'bitcoin' }, r => `${r.body.source}, ${r.body.days?.length} days from ${new Date(r.body.days?.[0]?.[0]).toISOString().slice(0, 10)}`],
  ['bitcoin', {}, r => `${r.body.source}, height ${r.body.height}, fees ${JSON.stringify(r.body.fees)}, hashrate ${(r.body.hashrate / 1e18).toFixed(1)} EH/s`],
  ['gas', {}, r => `${r.body.source}, base ${r.body.baseFee} gwei, low/avg/high ${r.body.low}/${r.body.avg}/${r.body.high}`],
  ['contact', {}, r => `GET → ${r.status} (expected 405)`]
];

let failed = 0;
for (const [name, q, fmt] of checks) {
  const t = Date.now();
  const r = await call(name, q);
  const ok = r.status === 200 || (name === 'contact' && r.status === 405) || (q.range === 'BAD' && r.status === 400);
  if (!ok) failed++;
  let line;
  try { line = fmt(r); } catch (e) { line = JSON.stringify(r.body).slice(0, 200); }
  console.log(`${ok ? 'OK  ' : 'FAIL'} /api/${name} ${JSON.stringify(q)} [${r.status}, ${Date.now() - t} ms] ${line}`);
}
console.log(failed ? `${failed} check(s) failed` : 'All API checks passed');
process.exit(failed ? 1 : 0);
