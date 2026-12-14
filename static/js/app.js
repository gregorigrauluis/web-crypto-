/* Nodari core: live data store, WebSocket ticks, formatting, market tables, search, theme and navigation. */
(() => {
  'use strict';
  const ND = window.ND || {};
  const T = ND.t || {};
  const LANG = ND.lang || 'en';
  const LOC = LANG === 'es' ? 'es-ES' : 'en-US';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
  const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------- events ----------------
  const bus = new Map();
  const on = (evt, fn) => { if (!bus.has(evt)) bus.set(evt, new Set()); bus.get(evt).add(fn); return () => bus.get(evt).delete(fn); };
  const emit = (evt, data) => (bus.get(evt) || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });

  // ---------------- currency & formatting ----------------
  const FIATS = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'CHF', 'JPY', 'MXN', 'BRL', 'INR'];
  function defaultCurrency() {
    const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en-US']).map(l => String(l).toLowerCase());
    const l = langs[0] || 'en-us';
    if (/-gb$|-uk$/.test(l)) return 'GBP';
    if (/-ca$/.test(l)) return 'CAD';
    if (/-au$|-nz$/.test(l)) return 'AUD';
    if (/-ch$/.test(l)) return 'CHF';
    if (/^ja/.test(l)) return 'JPY';
    if (/^es-mx/.test(l)) return 'MXN';
    if (/^pt-br/.test(l)) return 'BRL';
    if (/-in$|^hi/.test(l)) return 'INR';
    if (/^(de|fr|it|nl|fi|pt|el|sk|sl|et|lv|lt|ga|mt|hr)(-|$)/.test(l) || /^es-es/.test(l) || l === 'es' || /-(de|at|fr|it|nl|be|ie|es|pt|fi|gr)$/.test(l)) return 'EUR';
    return 'USD';
  }
  let currency = FIATS.includes(store('nd-cur')) ? store('nd-cur') : defaultCurrency();
  const fmtCache = new Map();
  const nf = opts => { const key = JSON.stringify(opts); if (!fmtCache.has(key)) fmtCache.set(key, new Intl.NumberFormat(LOC, opts)); return fmtCache.get(key); };
  const effCurrency = () => (currency === 'USD' || Data.fx[currency] ? currency : 'USD');
  const toFiat = usd => usd * (Data.fx[effCurrency()] || 1);
  function decimalsFor(v) {
    const a = Math.abs(v);
    if (a >= 1000) return [2, 2];
    if (a >= 1) return [2, 2];
    if (a >= 0.01) return [4, 4];
    if (a >= 0.0001) return [6, 6];
    return [2, 10];
  }
  const fmt = {
    price(usd, opts = {}) {
      if (usd == null || !Number.isFinite(usd)) return '—';
      const v = opts.raw ? usd : toFiat(usd);
      const c = opts.currency || effCurrency();
      const [min, max] = decimalsFor(v);
      if (Math.abs(v) < 0.0001 && v !== 0) return nf({ style: 'currency', currency: c, maximumSignificantDigits: 4 }).format(v);
      return nf({ style: 'currency', currency: c, minimumFractionDigits: c === 'JPY' && Math.abs(v) >= 1 ? 0 : min, maximumFractionDigits: c === 'JPY' && Math.abs(v) >= 1 ? 0 : max }).format(v);
    },
    // Axis labels: just enough decimals to tell neighbouring ticks apart (no "€47,000.00").
    axis(v, step) {
      if (v == null || !Number.isFinite(v)) return '';
      const c = effCurrency();
      const d = c === 'JPY' && step >= 1 ? 0 : Math.min(8, Math.max(0, Math.ceil(-Math.log10(step || 1) + 0.0001)));
      return nf({ style: 'currency', currency: c, minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
    },
    compact(usd, opts = {}) {
      if (usd == null || !Number.isFinite(usd)) return '—';
      const v = opts.raw ? usd : toFiat(usd);
      return nf({ style: 'currency', currency: opts.currency || effCurrency(), notation: 'compact', maximumFractionDigits: 2 }).format(v);
    },
    pct(v, digits = 2) { return v == null || !Number.isFinite(v) ? '—' : nf({ style: 'percent', signDisplay: 'exceptZero', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v / 100); },
    plainPct(v, digits = 1) { return v == null || !Number.isFinite(v) ? '—' : nf({ style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v / 100); },
    num(v, max = 2) { return v == null || !Number.isFinite(v) ? '—' : nf({ maximumFractionDigits: max }).format(v); },
    supply(v) { return v == null || !Number.isFinite(v) ? '—' : nf({ notation: 'compact', maximumFractionDigits: 2 }).format(v); },
    date(ts, opts = { dateStyle: 'medium' }) { const d = new Date(ts); return Number.isFinite(d.getTime()) ? d.toLocaleString(LOC, opts) : '—'; },
    time(ts) { const d = new Date(ts); return Number.isFinite(d.getTime()) ? d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'; },
    cls(v) { return v > 0 ? 'up' : v < 0 ? 'down' : ''; }
  };

  // ---------------- data store ----------------
  const Data = { coins: [], byId: new Map(), bySym: new Map(), fx: { USD: 1 }, source: null, updatedAt: null, global: null, loaded: false };
  async function getJSON(url, timeout = 12000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctl.signal });
      if (!r.ok) throw new Error('http_' + r.status);
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  let marketTimer = null, marketFails = 0, marketInflight = null;
  function loadMarket() {
    if (marketInflight) return marketInflight;
    marketInflight = (async () => {
      try {
        const p = await getJSON('/api/market');
        if (!p || !Array.isArray(p.data) || !p.data.length) throw new Error('empty');
        Data.coins = p.data;
        Data.byId = new Map(p.data.map(c => [c.id, c]));
        Data.bySym = new Map();
        p.data.forEach(c => { if (!Data.bySym.has(c.sym)) Data.bySym.set(c.sym, c); });
        Data.fx = Object.assign({ USD: 1 }, p.fx || {});
        Data.source = p.source; Data.sourceUrl = p.sourceUrl; Data.updatedAt = p.updatedAt; Data.loaded = true;
        marketFails = 0;
        // Keep live prices that are newer than the snapshot.
        Live.prices.forEach((t, sym) => { const c = Data.bySym.get(sym); if (c && Live.accept(c, t.p)) { c.price = t.p; if (t.chg != null) c.ch24h = t.chg; } });
        emit('market', Data);
        Live.want(p.data.slice(0, 100).map(c => c.sym));
      } catch (e) {
        marketFails++;
        emit('market-error', e);
      } finally {
        marketInflight = null;
        clearTimeout(marketTimer);
        marketTimer = setTimeout(loadMarket, marketFails ? Math.min(60000, 8000 * marketFails) : 60000);
      }
    })();
    return marketInflight;
  }
  async function loadGlobal() {
    try {
      Data.global = await getJSON('/api/global');
      emit('global', Data.global);
    } catch (_) { emit('global-error'); }
    setTimeout(loadGlobal, Data.global ? 300000 : 30000);
  }

  // ---------------- live prices over WebSocket ----------------
  // Binance public market-data stream first, Coinbase second, REST polling as the last resort.
  const COINBASE = new Set(['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOGE', 'LINK', 'AVAX', 'DOT', 'LTC', 'BCH', 'XLM', 'SHIB', 'UNI', 'AAVE', 'SUI', 'HBAR', 'NEAR', 'APT', 'ICP', 'FIL', 'ATOM', 'ETC', 'ARB', 'OP', 'POL', 'USDT', 'ALGO', 'XTZ', 'CRV', 'MKR', 'INJ', 'RENDER', 'ONDO', 'SEI', 'TIA', 'PEPE', 'BONK', 'WIF']);
  const STABLE = new Set(['USDT', 'USDC', 'FDUSD', 'DAI', 'USDE', 'USDS', 'PYUSD', 'TUSD']);
  const Live = {
    prices: new Map(), wanted: new Set(), subscribed: new Set(), ws: null, provider: null, failed: { binance: 0, coinbase: 0 }, lastEmit: new Map(), timer: null, firstMsg: false,
    accept(coin, price) { return !coin || !coin.price || (price > coin.price * 0.75 && price < coin.price * 1.33); },
    want(syms) {
      let changed = false;
      syms.forEach(s => { if (s && /^[A-Z0-9]{2,12}$/.test(s) && !this.wanted.has(s)) { this.wanted.add(s); changed = true; } });
      if (!changed) return;
      // An open (or opening) socket gets the new symbols added in place instead of being torn down.
      if (this.ws && this.ws.readyState <= 1) { this.flush(); return; }
      clearTimeout(this.timer); this.timer = setTimeout(() => this.connect(), 300);
    },
    flush() {
      const ws = this.ws;
      if (!ws || ws.readyState !== 1) return; // called again from onopen
      const missing = [...this.wanted].filter(s => !this.subscribed.has(s));
      if (this.provider === 'binance') {
        const add = missing.filter(s => !STABLE.has(s)).slice(0, Math.max(0, 900 - this.subscribed.size));
        missing.forEach(s => this.subscribed.add(s));
        if (add.length) ws.send(JSON.stringify({ method: 'SUBSCRIBE', params: add.map(s => s.toLowerCase() + 'usdt@miniTicker'), id: Date.now() % 1e9 }));
      } else if (this.provider === 'coinbase') {
        const add = missing.filter(s => COINBASE.has(s));
        missing.forEach(s => this.subscribed.add(s));
        if (add.length) ws.send(JSON.stringify({ type: 'subscribe', product_ids: add.map(s => s + '-USD'), channels: ['ticker'] }));
      }
    },
    close() { if (this.ws) { this.ws.onclose = null; this.ws.onerror = null; try { this.ws.close(); } catch (_) { } this.ws = null; } this.provider = null; this.subscribed.clear(); emit('live-status', false); },
    connect() {
      if (document.hidden || !this.wanted.size || !('WebSocket' in window)) return;
      const allSubscribed = [...this.wanted].every(s => this.subscribed.has(s) || (this.provider === 'coinbase' && !COINBASE.has(s)));
      if (this.ws && this.ws.readyState <= 1 && allSubscribed) return;
      this.close();
      if (this.failed.binance < 2) this.binance(); else if (this.failed.coinbase < 2) this.coinbase(); else setTimeout(() => { this.failed = { binance: 0, coinbase: 0 }; this.connect(); }, 120000);
    },
    watchdog(provider) {
      this.firstMsg = false;
      const ws = this.ws;
      setTimeout(() => { if (this.ws === ws && this.provider === provider && !this.firstMsg) { this.failed[provider]++; this.close(); this.connect(); } }, 8000);
    },
    binance() {
      const syms = [...this.wanted].filter(s => !STABLE.has(s)).slice(0, 200);
      const streams = syms.map(s => s.toLowerCase() + 'usdt@miniTicker');
      if (!streams.length) return;
      let ws;
      try { ws = new WebSocket('wss://data-stream.binance.vision/stream?streams=' + streams.join('/')); } catch (_) { this.failed.binance++; return this.connect(); }
      this.ws = ws; this.provider = 'binance';
      syms.forEach(s => this.subscribed.add(s));
      this.wanted.forEach(s => { if (STABLE.has(s)) this.subscribed.add(s); });
      this.watchdog('binance');
      ws.onopen = () => this.flush();
      ws.onmessage = ev => {
        let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
        const d = m && m.data;
        if (!d || !d.s || !d.c) return;
        const sym = d.s.replace(/USDT$/, '');
        const p = Number(d.c), o = Number(d.o);
        this.tick(sym, p, o > 0 ? (p - o) / o * 100 : null, Number(d.E) || Date.now());
      };
      ws.onerror = () => { };
      ws.onclose = () => { if (this.ws !== ws) return; this.ws = null; this.subscribed.clear(); emit('live-status', false); if (!this.firstMsg) this.failed.binance++; setTimeout(() => this.connect(), 3000); };
    },
    coinbase() {
      const products = [...this.wanted].filter(s => COINBASE.has(s)).map(s => s + '-USD');
      if (!products.length) return;
      let ws;
      try { ws = new WebSocket('wss://ws-feed.exchange.coinbase.com'); } catch (_) { this.failed.coinbase++; return; }
      this.ws = ws; this.provider = 'coinbase';
      this.wanted.forEach(s => this.subscribed.add(s));
      this.watchdog('coinbase');
      ws.onopen = () => { ws.send(JSON.stringify({ type: 'subscribe', product_ids: products, channels: ['ticker'] })); this.flush(); };
      ws.onmessage = ev => {
        let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
        if (m.type !== 'ticker' || !m.product_id) return;
        const p = Number(m.price), o = Number(m.open_24h);
        this.tick(m.product_id.replace(/-USD$/, ''), p, o > 0 ? (p - o) / o * 100 : null, Date.parse(m.time) || Date.now());
      };
      ws.onerror = () => { };
      ws.onclose = () => { if (this.ws !== ws) return; this.ws = null; this.subscribed.clear(); emit('live-status', false); if (!this.firstMsg) this.failed.coinbase++; setTimeout(() => this.connect(), 3000); };
    },
    tick(sym, p, chg, t) {
      if (!Number.isFinite(p) || p <= 0) return;
      const coin = Data.bySym.get(sym);
      if (!this.accept(coin, p)) return;
      if (!this.firstMsg) { this.firstMsg = true; emit('live-status', true); }
      this.prices.set(sym, { p, chg, t });
      const now = Date.now();
      if (now - (this.lastEmit.get(sym) || 0) < 900) return;
      this.lastEmit.set(sym, now);
      if (coin) { coin.price = p; if (chg != null && Number.isFinite(chg)) coin.ch24h = chg; if (coin.high != null && p > coin.high) coin.high = p; if (coin.low != null && p < coin.low) coin.low = p; }
      emit('tick', { sym, p, chg, t });
    }
  };
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); setTimeout(() => { if (document.hidden) Live.close(); }, 30000); }
    else { if (!Live.ws) Live.connect(); if (Date.now() - hiddenAt > 55000) loadMarket(); }
  });

  // ---------------- DOM helpers for live values ----------------
  function setText(el, text, flashDir) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (flashDir) { el.classList.remove('flash-up', 'flash-down'); void el.offsetWidth; el.classList.add(flashDir > 0 ? 'flash-up' : 'flash-down'); }
  }
  function setChg(el, v, base = 'chg') {
    if (!el) return;
    el.textContent = fmt.pct(v);
    el.className = (base + ' ' + fmt.cls(v)).trim();
  }
  const avatar = c => c.img ? `<img src="${escapeHtml(c.img)}" width="26" height="26" alt="" loading="lazy" decoding="async">` : `<span class="coin-av" aria-hidden="true">${escapeHtml((c.sym || '?').slice(0, 4))}</span>`;
  function sparkSvg(arr) {
    if (!Array.isArray(arr) || arr.length < 2) return '';
    const min = Math.min(...arr), max = Math.max(...arr), span = max - min || 1;
    const pts = arr.map((v, i) => `${(i / (arr.length - 1) * 120).toFixed(1)},${(33 - (v - min) / span * 30).toFixed(1)}`).join(' ');
    const col = arr[arr.length - 1] >= arr[0] ? 'var(--up)' : 'var(--down)';
    return `<svg class="spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const coinHref = c => (ND.coinPages && ND.coinPages[c.id]) || `${ND.markets}#coin-${encodeURIComponent(c.id)}`;

  // ---------------- live rows (ticker, sidebars, hub cards) ----------------
  function paintLiveRows() {
    $$('[data-live-row], .tk[data-sym]').forEach(el => {
      const c = Data.bySym.get(el.dataset.sym);
      if (!c) return;
      const p = $('[data-p]', el), ch = $('[data-c]', el);
      setText(p, fmt.price(c.price));
      if (ch) { ch.textContent = fmt.pct(c.ch24h); ch.className = fmt.cls(c.ch24h); }
    });
  }
  on('market', paintLiveRows);
  on('tick', ({ sym }) => {
    const c = Data.bySym.get(sym);
    if (!c) return;
    $$(`[data-live-row][data-sym="${sym}"], .tk[data-sym="${sym}"]`).forEach(el => {
      const p = $('[data-p]', el), ch = $('[data-c]', el);
      const prev = p ? p.dataset.v : null;
      const dir = prev ? Math.sign(c.price - Number(prev)) : 0;
      if (p) { p.dataset.v = c.price; setText(p, fmt.price(c.price), el.classList.contains('tk') ? 0 : dir); }
      if (ch) { ch.textContent = fmt.pct(c.ch24h); ch.className = fmt.cls(c.ch24h); }
    });
  });
  function initTicker() {
    const track = $('[data-ticker]');
    if (!track || track.dataset.dup) return;
    track.dataset.dup = '1';
    track.insertAdjacentHTML('beforeend', track.innerHTML.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" '));
  }

  // ---------------- global stats ----------------
  function paintGlobal() {
    const g = Data.global && Data.global.global, f = Data.global && Data.global.fng;
    $$('[data-global]').forEach(box => {
      const set = (k, v) => { const el = $(`[data-g="${k}"]`, box); if (el) el.textContent = v; };
      if (g) {
        set('mcap', fmt.compact(g.mcap)); set('vol', fmt.compact(g.vol));
        set('btcd', fmt.plainPct(g.btcDom)); set('ethd', fmt.plainPct(g.ethDom));
        const ch = $('[data-g="mcapch"]', box); if (ch) { ch.textContent = fmt.pct(g.mcapChange24h) + ' 24h'; ch.className = fmt.cls(g.mcapChange24h); }
      }
      if (f) { set('fng', String(f.value)); const l = $('[data-g="fngl"]', box); if (l) l.textContent = (T.fng && T.fng[f.label]) || f.label; }
    });
    const tr = $('[data-trending]');
    if (tr && Data.global && Data.global.trending && Data.global.trending.length) {
      tr.innerHTML = Data.global.trending.slice(0, 6).map(c => `<li><a href="${coinHref(c)}">${c.img ? `<img src="${escapeHtml(c.img)}" width="24" height="24" alt="" loading="lazy">` : '<span></span>'}<span>${escapeHtml(c.name)} <small>${escapeHtml(c.sym)}</small></span><span class="num">${c.rank ? '#' + c.rank : ''}</span><span class="chg ${fmt.cls(c.ch24h)}">${fmt.pct(c.ch24h)}</span></a></li>`).join('');
    }
  }
  on('global', paintGlobal);
  on('market', paintGlobal);

  // ---------------- market tables ----------------
  const tables = [];
  function initTables() {
    $$('[data-market-table]').forEach(table => {
      const state = { table, tbody: $('tbody', table), limit: Number(table.dataset.limit) || 100, sort: 'rank', dir: 1, view: 'all', q: '', rows: new Map() };
      tables.push(state);
      const status = table.closest('.table-wrap').nextElementSibling;
      state.status = status && status.matches('[data-market-status]') ? status : null;
      if (table.hasAttribute('data-sortable')) {
        $$('th[data-sort]', table).forEach(th => {
          th.tabIndex = 0;
          const go = () => { const k = th.dataset.sort; if (state.sort === k) state.dir *= -1; else { state.sort = k; state.dir = ['rank', 'name'].includes(k) ? 1 : -1; } renderTable(state); };
          th.addEventListener('click', go);
          th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });
      }
      const card = table.closest('.card');
      const filter = card && $('[data-market-filter]', card);
      if (filter) filter.addEventListener('input', () => { state.q = filter.value.trim().toLowerCase(); renderTable(state); });
      card && $$('[data-view]', card).forEach(b => b.addEventListener('click', () => {
        $$('[data-view]', card).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        state.view = b.dataset.view; renderTable(state);
      }));
      state.tbody.addEventListener('click', e => {
        const a = e.target.closest('a');
        const tr = e.target.closest('tr[data-id]');
        if (!tr) return;
        const id = tr.dataset.id;
        if (ND.coinPages && ND.coinPages[id]) { if (!a) location.href = ND.coinPages[id]; return; }
        e.preventDefault();
        openQuickView(id);
      });
    });
    on('market', () => tables.forEach(renderTable));
    on('market-error', () => tables.forEach(s => { if (!Data.loaded) { s.tbody.innerHTML = `<tr><td colspan="9" class="muted">${escapeHtml(T.unavailable)}</td></tr>`; } }));
    on('tick', ({ sym }) => tables.forEach(s => {
      const tr = s.rows.get(sym); const c = Data.bySym.get(sym);
      if (!tr || !c) return;
      const p = $('[data-p]', tr), ch = $('[data-c] .chg', tr);
      const prev = Number(p.dataset.v);
      p.dataset.v = c.price;
      setText(p, fmt.price(c.price), prev ? Math.sign(c.price - prev) : 0);
      if (ch) setChg(ch, c.ch24h);
    }));
  }
  function sortedCoins(state) {
    let list = Data.coins.slice();
    if (state.q) list = list.filter(c => c.name.toLowerCase().includes(state.q) || c.sym.toLowerCase().includes(state.q));
    if (state.view === 'gainers') list = list.filter(c => c.ch24h != null).sort((a, b) => b.ch24h - a.ch24h).slice(0, 25);
    else if (state.view === 'losers') list = list.filter(c => c.ch24h != null).sort((a, b) => a.ch24h - b.ch24h).slice(0, 25);
    else {
      const k = state.sort, d = state.dir;
      list.sort((a, b) => {
        if (k === 'name') return a.name.localeCompare(b.name) * d;
        const empty = d > 0 ? Infinity : -Infinity;
        const av = a[k] ?? empty, bv = b[k] ?? empty;
        return ((av - bv) * d) || 0;
      });
    }
    return list.slice(0, state.limit);
  }
  function renderTable(state) {
    if (!Data.loaded) return;
    const list = sortedCoins(state);
    state.rows.clear();
    $$('th[data-sort]', state.table).forEach(th => th.removeAttribute('aria-sort'));
    if (state.view === 'all' && state.table.hasAttribute('data-sortable')) { const th = $(`th[data-sort="${state.sort}"]`, state.table); if (th) th.setAttribute('aria-sort', state.dir > 0 ? 'ascending' : 'descending'); }
    state.tbody.innerHTML = list.length ? list.map(c => `<tr data-id="${escapeHtml(c.id)}" data-sym="${escapeHtml(c.sym)}">
<td class="c-rank">${c.rank ?? '—'}</td>
<td><a class="coin-cell" href="${coinHref(c)}">${avatar(c)}<strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.sym)}</small></a></td>
<td class="num" data-p data-v="${c.price}">${fmt.price(c.price)}</td>
<td class="num c-1h"><span class="chg ${fmt.cls(c.ch1h)}">${fmt.pct(c.ch1h)}</span></td>
<td class="num" data-c><span class="chg ${fmt.cls(c.ch24h)}">${fmt.pct(c.ch24h)}</span></td>
<td class="num c-7d"><span class="chg ${fmt.cls(c.ch7d)}">${fmt.pct(c.ch7d)}</span></td>
<td class="num c-mcap">${fmt.compact(c.mcap)}</td>
<td class="num c-vol">${fmt.compact(c.vol)}</td>
<td class="c-spark">${sparkSvg(c.spark)}</td></tr>`).join('') : `<tr><td colspan="9" class="muted">${escapeHtml(T.no_results)}</td></tr>`;
    $$('tr[data-sym]', state.tbody).forEach(tr => { if (!state.rows.has(tr.dataset.sym)) state.rows.set(tr.dataset.sym, tr); });
    if (state.status) state.status.innerHTML = sourceLine();
  }
  function sourceLine() {
    const when = Data.updatedAt ? fmt.time(Data.updatedAt) : '';
    const live = Live.provider && Live.firstMsg ? ` · ${T.live}: ${Live.provider === 'binance' ? 'Binance' : 'Coinbase'}` : '';
    return `${escapeHtml(T.updated)} ${when} · <a href="${escapeHtml(Data.sourceUrl || 'https://www.coingecko.com/')}" target="_blank" rel="noopener noreferrer">${escapeHtml(Data.source || '')}</a>${live}`;
  }
  on('live-status', () => tables.forEach(s => { if (s.status && Data.loaded) s.status.innerHTML = sourceLine(); }));

  function paintMovers() {
    const box = $$('[data-movers]');
    if (!box.length || !Data.loaded) return;
    const valid = Data.coins.filter(c => c.ch24h != null && c.vol > 1e6);
    const lists = { gainers: valid.slice().sort((a, b) => b.ch24h - a.ch24h).slice(0, 5), losers: valid.slice().sort((a, b) => a.ch24h - b.ch24h).slice(0, 5) };
    box.forEach(ol => { ol.innerHTML = lists[ol.dataset.movers].map(c => `<li><a href="${coinHref(c)}">${c.img ? `<img src="${escapeHtml(c.img)}" width="24" height="24" alt="" loading="lazy">` : '<span></span>'}<span>${escapeHtml(c.name)} <small>${escapeHtml(c.sym)}</small></span><span class="num">${fmt.price(c.price)}</span><span class="chg ${fmt.cls(c.ch24h)}">${fmt.pct(c.ch24h)}</span></a></li>`).join(''); });
    $$('[data-movers] a').forEach(a => {
      const m = a.getAttribute('href').match(/#coin-(.+)$/);
      if (m && $('[data-quickview]')) a.addEventListener('click', e => { e.preventDefault(); openQuickView(decodeURIComponent(m[1])); });
    });
  }
  on('market', paintMovers);

  // ---------------- coin page ----------------
  function paintCoinPage() {
    const box = $('[data-coin-page]');
    if (!box) return;
    const c = Data.byId.get(box.dataset.cg) || Data.bySym.get(box.dataset.sym);
    if (!c) return;
    const f = k => $$(`[data-f="${k}"]`);
    const set = (k, v) => f(k).forEach(el => setText(el, v));
    const priceEl = f('price')[0];
    const prev = priceEl ? Number(priceEl.dataset.v) : 0;
    if (priceEl) { priceEl.dataset.v = c.price; setText(priceEl, fmt.price(c.price), prev ? Math.sign(c.price - prev) : 0); }
    f('ch24h').forEach(el => setChg(el, c.ch24h, 'chg chg-lg'));
    set('rank', c.rank ?? '—');
    set('low', fmt.price(c.low)); set('high', fmt.price(c.high));
    const pos = c.high > c.low ? Math.max(0, Math.min(100, (c.price - c.low) / (c.high - c.low) * 100)) : 50;
    f('rangepos').forEach(el => { el.style.left = pos + '%'; });
    set('mcap', fmt.compact(c.mcap)); set('vol', fmt.compact(c.vol));
    set('circ', c.circ != null ? fmt.supply(c.circ) + ' ' + c.sym : '—');
    set('max', c.max ? fmt.supply(c.max) + ' ' + c.sym : T.no_limit);
    set('fdv', fmt.compact(c.fdv || (c.max ? c.max * c.price : null)));
    set('ath', fmt.price(c.ath));
    f('athchg').forEach(el => { el.textContent = c.athChg != null ? fmt.pct(c.athChg) + (c.athDate ? ' · ' + fmt.date(c.athDate + 'T00:00:00Z', { year: 'numeric', month: 'short' }) : '') : ''; el.className = fmt.cls(c.athChg); });
    f('ch1h').forEach(el => { el.textContent = fmt.pct(c.ch1h); el.className = fmt.cls(c.ch1h); });
    f('ch7d').forEach(el => { el.textContent = fmt.pct(c.ch7d); el.className = fmt.cls(c.ch7d); });
    if (c.price) document.title = document.title.replace(/^(\([^)]*\)\s)?/, `(${fmt.price(c.price)}) `);
  }
  on('market', paintCoinPage);
  on('tick', ({ sym }) => { const box = $('[data-coin-page]'); if (box && box.dataset.sym === sym) paintCoinPage(); });

  // ---------------- quick view (coins without their own page) ----------------
  function openQuickView(id) {
    const dlg = $('[data-quickview]');
    const c = Data.byId.get(id);
    if (!dlg || !c) { if (c) location.href = coinHref(c); return; }
    const body = $('[data-qv-body]', dlg);
    const ranges = ['1D', '7D', '1M', '3M', '1Y', '5Y'];
    const s = (label, v, cls = '') => `<div class="stat"><span>${escapeHtml(label)}</span><strong class="${cls}">${v}</strong></div>`;
    body.innerHTML = `<div class="qv-body"><div class="qv-head">${avatar(c).replace(/width="26" height="26"/, 'width="40" height="40"')}<h2>${escapeHtml(c.name)} <small class="muted">${escapeHtml(c.sym)}</small></h2><span class="coin-price">${fmt.price(c.price)}</span><span class="chg chg-lg ${fmt.cls(c.ch24h)}">${fmt.pct(c.ch24h)}</span></div>
<div class="card chart-card" data-chart-card data-cg="${escapeHtml(c.id)}" data-sym="${escapeHtml(c.sym)}" data-name="${escapeHtml(c.name)}"><div class="chart-head"><div class="chart-quote"><span class="live-dot"></span><strong data-cc-name>${escapeHtml(c.name)}</strong><span class="num" data-cc-price>—</span><span class="chg" data-cc-chg></span></div><div class="chart-ctrls"><div class="seg">${ranges.map(r => `<button type="button" data-range="${r}" aria-pressed="${r === '7D'}">${r}</button>`).join('')}</div><div class="seg"><button type="button" data-type="area" aria-pressed="true">${escapeHtml(T.line)}</button><button type="button" data-type="candle" aria-pressed="false">${escapeHtml(T.candles)}</button></div></div></div><div class="chart-box" data-chart role="img" aria-label="${escapeHtml(c.name)}"><div class="chart-skeleton"></div></div><p class="chart-foot" data-chart-status>${escapeHtml(T.loading)}</p></div>
<div class="stat-grid">${s(T.rank, '#' + (c.rank ?? '—'))}${s(T.market_cap, fmt.compact(c.mcap))}${s(T.volume_24h, fmt.compact(c.vol))}${s(T.circulating, c.circ != null ? fmt.supply(c.circ) + ' ' + escapeHtml(c.sym) : '—')}</div></div>`;
    dlg.showModal();
    if (location.hash !== '#coin-' + id) history.replaceState(null, '', '#coin-' + encodeURIComponent(id));
    Live.want([c.sym]);
    if (window.NDCharts) window.NDCharts.mount($('[data-chart-card]', body), { range: '7D' });
  }
  function initQuickView() {
    const dlg = $('[data-quickview]');
    if (!dlg) return;
    const close = () => { dlg.close(); };
    $('[data-close]', dlg).addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => { if (location.hash.startsWith('#coin-')) history.replaceState(null, '', location.pathname + location.search); if (window.NDCharts) window.NDCharts.unmountIn(dlg); });
    const fromHash = () => { const m = location.hash.match(/^#coin-(.+)$/); if (m) { const id = decodeURIComponent(m[1]); const go = () => openQuickView(id); Data.loaded ? go() : on('market', function once() { go(); bus.get('market').delete(once); }); } };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // ---------------- search ----------------
  function initSearch() {
    const wrap = $('[data-search]');
    if (!wrap) return;
    const input = $('input', wrap), box = $('.search-results', wrap);
    let pages = null, active = -1, items = [];
    const load = async () => { if (pages) return; try { pages = await getJSON(`/search-${LANG}.json`); } catch (_) { pages = []; } if (!Data.loaded) loadMarket(); };
    const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const render = () => {
      const q = norm(input.value.trim());
      if (!q) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
      const coins = Data.coins.filter(c => norm(c.name).includes(q) || norm(c.sym).startsWith(q)).sort((a, b) => (norm(b.sym) === q) - (norm(a.sym) === q) || (a.rank || 999) - (b.rank || 999)).slice(0, 6);
      const pg = (pages || []).filter(p => norm(p.t).includes(q)).slice(0, 6);
      items = [...coins.map(c => ({ href: coinHref(c), html: `${avatar(c)}<span>${escapeHtml(c.name)}</span><small>${escapeHtml(c.sym)} · ${fmt.price(c.price)}</small>` })), ...pg.map(p => ({ href: p.u, html: `<span>${escapeHtml(p.t)}</span>` }))];
      active = -1;
      box.innerHTML = items.length ? (coins.length ? `<h4>${escapeHtml(T.coins)}</h4>` : '') + items.slice(0, coins.length).map((it, i) => `<a role="option" id="q-opt-${i}" href="${it.href}">${it.html}</a>`).join('') + (pg.length ? `<h4>${escapeHtml(T.pages)}</h4>` : '') + items.slice(coins.length).map((it, i) => `<a role="option" id="q-opt-${i + coins.length}" href="${it.href}">${it.html}</a>`).join('') : `<div class="empty">${escapeHtml(T.no_results)}</div>`;
      box.hidden = false; input.setAttribute('aria-expanded', 'true');
    };
    input.addEventListener('focus', () => { load().then(render); if (window.matchMedia('(max-width: 900px)').matches) wrap.classList.add('expanded'); });
    input.addEventListener('input', () => { load().then(render); });
    on('market', () => { if (document.activeElement === input) render(); });
    input.addEventListener('keydown', e => {
      const opts = $$('a[role="option"]', box);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
        if (opts[active]) input.setAttribute('aria-activedescendant', opts[active].id);
      } else if (e.key === 'Enter') {
        const target = opts[active >= 0 ? active : 0];
        if (target) { e.preventDefault(); target.click(); }
      } else if (e.key === 'Escape') { input.value = ''; render(); input.blur(); }
    });
    box.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      const m = a.getAttribute('href').match(/#coin-(.+)$/);
      if (m && $('[data-quickview]') && location.pathname === ND.markets) { e.preventDefault(); openQuickView(decodeURIComponent(m[1])); }
      box.hidden = true; wrap.classList.remove('expanded'); input.value = '';
    });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) { box.hidden = true; wrap.classList.remove('expanded'); input.setAttribute('aria-expanded', 'false'); } });
  }

  // ---------------- chrome: theme, menu, currency, privacy, language banner, TOC ----------------
  function initChrome() {
    const root = document.documentElement;
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => { const next = isDark() ? 'light' : 'dark'; root.dataset.theme = next; store('nd-theme', next); emit('theme', next); }));
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (!root.dataset.theme) emit('theme'); });

    const nav = $('#main-nav'), menu = $('[data-menu]');
    if (nav && menu) {
      menu.addEventListener('click', () => { const open = !nav.classList.contains('open'); nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); } });
    }

    $$('[data-currency]').forEach(sel => {
      sel.value = currency;
      sel.addEventListener('change', () => { currency = sel.value; store('nd-cur', currency); $$('[data-currency]').forEach(s => { s.value = currency; }); emit('currency', currency); emit('market', Data); });
    });
    const paintCodes = () => $$('[data-cur-code]').forEach(el => { el.textContent = effCurrency(); });
    on('currency', paintCodes); on('market', paintCodes); paintCodes();

    $$('[data-privacy-settings]').forEach(b => b.addEventListener('click', () => {
      if (window.googlefc && window.googlefc.callbackQueue && window.googlefc.showRevocationMessage) window.googlefc.callbackQueue.push(window.googlefc.showRevocationMessage);
      else location.href = (LANG === 'es' ? '/es/cookies' : '/cookie-policy') + '#manage';
    }));

    // Suggest the other language once, only if the reader's browser prefers it.
    const prefersOther = (navigator.languages || [navigator.language || '']).slice(0, 2).some(l => String(l).toLowerCase().startsWith(LANG === 'en' ? 'es' : 'en'));
    const prefersThis = String((navigator.languages || [navigator.language || ''])[0]).toLowerCase().startsWith(LANG);
    if (ND.alt && prefersOther && !prefersThis && !store('nd-lang-hint')) {
      const bar = document.createElement('div');
      bar.className = 'lang-banner';
      bar.setAttribute('role', 'region');
      bar.innerHTML = `<span>${escapeHtml(T.lang_suggest)}</span><a class="btn btn-sm btn-primary" href="${escapeHtml(ND.alt)}" hreflang="${LANG === 'en' ? 'es' : 'en'}">${escapeHtml(T.lang_cta)}</a><button class="icon-btn" type="button" aria-label="×">×</button>`;
      document.body.appendChild(bar);
      const dismiss = () => { store('nd-lang-hint', '1'); bar.remove(); };
      $('button', bar).addEventListener('click', dismiss);
      $('a', bar).addEventListener('click', () => store('nd-lang-hint', '1'));
    }

    const toc = $$('.toc a');
    if (toc.length && 'IntersectionObserver' in window) {
      const map = new Map(toc.map(a => [decodeURIComponent(a.getAttribute('href').slice(1)), a]));
      const obs = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { toc.forEach(a => a.classList.remove('active')); const a = map.get(en.target.id); if (a) a.classList.add('active'); } }), { rootMargin: '-20% 0px -70% 0px' });
      map.forEach((a, id) => { const h = document.getElementById(id); if (h) obs.observe(h); });
    }

    if (ND.ads) $$('ins.adsbygoogle').forEach(() => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) { } });
  }

  // ---------------- boot ----------------
  window.NDApp = { Data, Live, fmt, on, emit, getJSON, loadMarket, escapeHtml, toFiat, effCurrency, get currency() { return effCurrency(); }, T, LANG, LOC, $, $$ };
  function boot() {
    initChrome();
    initTicker();
    initTables();
    initSearch();
    initQuickView();
    const needsMarket = $('[data-ticker]') || $('[data-market-table]') || $('[data-live-row]') || $('[data-coin-page]') || $('[data-tool]');
    if (needsMarket) loadMarket();
    if ($('[data-global]') || $('[data-trending]')) loadGlobal();
    const syms = new Set($$('[data-sym]').map(el => el.dataset.sym).filter(Boolean));
    Live.want([...syms]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
