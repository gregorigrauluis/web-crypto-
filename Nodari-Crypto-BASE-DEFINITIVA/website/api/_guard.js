// Defensa común de API: métodos permitidos, tamaño de petición y rate limit.
// Upstash proporciona el contador compartido entre instancias; la memoria es solo un fallback.
const MEM = new Map();

function clientIp(req) {
  // En Vercel, x-real-ip lo coloca la plataforma. Nunca usamos cabeceras sin límite de tamaño.
  // En producción, no confíes en un X-Forwarded-For aportado por el cliente si falta la IP fiable del proxy.
  const forwarded = process.env.VERCEL ? '' : String(req.headers['x-forwarded-for'] || '').split(',')[0];
  const raw = String(req.headers['x-real-ip'] || forwarded || 'anon').trim().slice(0, 64);
  return /^[0-9a-fA-F:.]+$/.test(raw) ? raw : 'anon';
}

async function over(ip, bucket, max, win) {
  const url = String(process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = `rl:${bucket}:${ip}`;

  if (url && token) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 1800);
    try {
      const r = await fetch(`${url}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([['INCR', key], ['EXPIRE', key, win, 'NX']]),
        signal: ctl.signal
      });
      if (!r.ok) throw new Error('rate_store_unavailable');
      const body = await r.json();
      if (!Array.isArray(body) || body[0]?.error || body[1]?.error) throw new Error('rate_store_invalid');
      return Number(body[0]?.result) > max;
    } catch (_) {
      // Si Redis falla, se aplica el contador local en vez de dejar la API sin ningún límite.
    } finally {
      clearTimeout(timer);
    }
  }

  const now = Date.now();
  let record = MEM.get(key);
  if (!record || record.resetAt <= now) record = { count: 0, resetAt: now + win * 1000 };
  record.count += 1;
  MEM.set(key, record);

  // Limpieza acotada para que el mapa no crezca indefinidamente con IPs distintas.
  if (MEM.size > 2500) {
    for (const [k, v] of MEM) {
      if (v.resetAt <= now) MEM.delete(k);
      if (MEM.size <= 2000) break;
    }
    while (MEM.size > 2500) MEM.delete(MEM.keys().next().value);
  }
  return record.count > max;
}

async function guard(req, res, options) {
  res.setHeader('Cache-Control', 'no-store');
  if (options.methods && !options.methods.includes(req.method)) {
    res.setHeader('Allow', options.methods.join(', '));
    res.status(405).json({ error: 'method_not_allowed' });
    return true;
  }
  const length = Number(req.headers['content-length']);
  if (Number.isFinite(length) && length > (options.maxBody || 10000)) {
    res.status(413).json({ error: 'too_large' });
    return true;
  }
  if (await over(clientIp(req), options.bucket, options.max, options.win)) {
    res.setHeader('Retry-After', String(options.win));
    res.status(429).json({ error: 'rate_limited' });
    return true;
  }
  return false;
}

module.exports = { guard, clientIp };
