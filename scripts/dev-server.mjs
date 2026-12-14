// Local preview that behaves like Vercel: clean URLs for /public and /api/* serverless functions.
// Usage: node scripts/dev-server.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const require = createRequire(import.meta.url);
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));

function resolveStatic(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/\/+$/, '') || '/';
  const candidates = clean === '/' ? ['index.html'] : [clean.slice(1), clean.slice(1) + '.html', clean.slice(1) + '/index.html'];
  for (const c of candidates) {
    const f = path.join(PUB, c);
    if (!f.startsWith(PUB)) return null;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

async function runApi(req, res, url) {
  const name = url.pathname.replace(/^\/api\//, '').replace(/[^a-z0-9_-]/gi, '');
  const file = path.join(ROOT, 'api', name + '.js');
  if (!name || name.startsWith('_') || !fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"not_found"}'); }
  let body = '';
  for await (const chunk of req) body += chunk;
  const query = {};
  for (const [k, v] of url.searchParams) query[k] = query[k] === undefined ? v : [].concat(query[k], v);
  req.query = query;
  try { req.body = body && /json/.test(req.headers['content-type'] || '') ? JSON.parse(body) : body; } catch { req.body = body; }
  res.status = code => { res.statusCode = code; return res; };
  res.json = obj => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); return res; };
  res.send = data => { res.end(typeof data === 'string' ? data : JSON.stringify(data)); return res; };
  delete require.cache[require.resolve(file)];
  const handler = require(file);
  await handler(req, res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const started = Date.now();
  try {
    const redirect = (vercel.redirects || []).find(r => r.source === url.pathname);
    if (redirect) { res.writeHead(redirect.permanent ? 308 : 307, { Location: redirect.destination }); return res.end(); }
    if (url.pathname.startsWith('/api/')) return await runApi(req, res, url);
    if (url.pathname.endsWith('.html') && url.pathname !== '/index.html') { res.writeHead(308, { Location: url.pathname.replace(/\.html$/, '') }); return res.end(); }
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) { res.writeHead(308, { Location: url.pathname.replace(/\/+$/, '') + url.search }); return res.end(); }
    const file = resolveStatic(url.pathname);
    if (!file) {
      const nf = url.pathname.startsWith('/es/') ? path.join(PUB, 'es/404.html') : path.join(PUB, '404.html');
      res.writeHead(404, { 'Content-Type': TYPES['.html'] });
      return res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not found');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(fs.readFileSync(file));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal error');
  } finally {
    if (url.pathname.startsWith('/api/')) console.log(`${req.method} ${url.pathname}${url.search} → ${res.statusCode} (${Date.now() - started} ms)`);
  }
}).listen(PORT, () => console.log(`Nodari preview running at http://localhost:${PORT}`));
