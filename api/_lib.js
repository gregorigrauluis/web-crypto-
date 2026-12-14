// Shared helpers for the serverless API: rate limiting, timeouts, in-instance caching and provider fallback.
// Files that start with "_" are not exposed as endpoints by Vercel.
const MEM = new Map();
const CACHE = new Map();

const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const round = (v, digits = 10) => (v == null || !Number.isFinite(v) ? null : Number(v.toPrecision(digits)));
const clean = (s, max = 60) => String(s == null ? '' : s).replace(/[^\p{L}\p{N} .\-+()\/&']/gu, '').trim().slice(0, max);

function clientIp(req) {
  const forwarded = process.env.VERCEL ? '' : String(req.headers['x-forwarded-for'] || '').split(',')[0];
  const raw = String(req.headers['x-real-ip'] || forwarded || req.socket?.remoteAddress || 'anon').trim().slice(0, 64);
  return /^[0-9a-fA-F:.]+$/.test(raw) ? raw : 'anon';
}

// Rate limit: Upstash Redis when configured (shared between instances), otherwise per-instance memory.
async function over(ip, bucket, max, win) {
  const url = String(process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = `rl:${bucket}:${ip}`;
  if (url && token) {
    try {
      const r = await timedFetch(`${url}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([['INCR', key], ['EXPIRE', key, win, 'NX']])
      }, 1500);
      if (r.ok) {
        const body = await r.json();
        if (Array.isArray(body) && !body[0]?.error) return Number(body[0]?.result) > max;
      }
    } catch (_) { /* fall back to memory */ }
  }
  const now = Date.now();
  let rec = MEM.get(key);
  if (!rec || rec.resetAt <= now) rec = { count: 0, resetAt: now + win * 1000 };
  rec.count += 1;
  MEM.set(key, rec);
  if (MEM.size > 5000) for (const [k, v] of MEM) { if (v.resetAt <= now || MEM.size > 4000) MEM.delete(k); if (MEM.size <= 4000) break; }
  return rec.count > max;
}

async function guard(req, res, { methods = ['GET'], bucket, max = 120, win = 60, maxBody = 10000 }) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '));
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).json({ error: 'method_not_allowed' });
    return true;
  }
  const length = Number(req.headers['content-length']);
  if (Number.isFinite(length) && length > maxBody) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(413).json({ error: 'too_large' });
    return true;
  }
  if (await over(clientIp(req), bucket, max, win)) {
    res.setHeader('Retry-After', String(win));
    res.setHeader('Cache-Control', 'no-store');
    res.status(429).json({ error: 'rate_limited' });
    return true;
  }
  return false;
}

async function timedFetch(url, options = {}, timeoutMs = 3000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, headers: { 'User-Agent': 'NodariCrypto/2.0 (+https://www.nodaricrypto.com)', ...(options.headers || {}) }, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getJson(url, options = {}, timeoutMs = 3000) {
  const r = await timedFetch(url, { ...options, headers: { Accept: 'application/json', ...(options.headers || {}) } }, timeoutMs);
  if (!r.ok) throw new Error(`http_${r.status}`);
  return r.json();
}

// Try providers in order and return the first valid result.
async function firstOk(attempts) {
  let lastErr;
  for (const attempt of attempts) {
    try {
      const out = await attempt();
      if (out) return out;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('all_providers_failed');
}

// Small per-instance cache: fresh for ttl, kept as a stale fallback for staleMs when providers fail.
async function memo(key, ttlMs, staleMs, fn) {
  const now = Date.now();
  const hit = CACHE.get(key);
  if (hit && hit.exp > now) return hit.value;
  try {
    const value = await fn();
    CACHE.set(key, { value, exp: now + ttlMs, staleUntil: now + staleMs });
    if (CACHE.size > 300) CACHE.delete(CACHE.keys().next().value);
    return value;
  } catch (e) {
    if (hit && hit.staleUntil > now) return { ...hit.value, stale: true };
    throw e;
  }
}

function cacheFor(res, seconds, swr = seconds * 4) {
  res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${swr}, stale-if-error=86400`);
}

function cgHeaders() {
  const h = {};
  const key = String(process.env.COINGECKO_API_KEY || '').trim();
  if (key) h['x-cg-demo-api-key'] = key;
  return h;
}

function fail(res, error = 'unavailable', code = 502) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(code).json({ error });
}

module.exports = { guard, clientIp, timedFetch, getJson, firstOk, memo, cacheFor, cgHeaders, fail, num, round, clean };
