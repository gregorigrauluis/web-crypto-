/* Nodari tools: converter, profit, DCA, Fear & Greed, halving countdown, Bitcoin fees, Ethereum gas, coin mini-converter, contact form. */
(() => {
  'use strict';
  const A = window.NDApp;
  if (!A) return;
  const { fmt, on, Data, T, LOC, getJSON, $, $$, escapeHtml } = A;
  const DAY = 86400000;
  const val = el => { const v = parseFloat(String(el && el.value || '').replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
  const money = v => fmt.price(v, { raw: true });
  const setOut = (id, text, cls) => { const el = document.getElementById(id); if (el) { el.textContent = text; if (cls !== undefined) el.className = cls; } };

  // Fill <optgroup data-coins> with the top 100 coins once market data arrives (keeps the current selection).
  function fillCoinGroups(root) {
    $$('optgroup[data-coins]', root).forEach(g => {
      if (g.dataset.filled) return;
      const select = g.closest('select');
      const current = select.value;
      const known = new Set($$('option', g).map(o => o.value));
      const extra = Data.coins.filter(c => !known.has(c.id)).map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.sym)})</option>`).join('');
      g.insertAdjacentHTML('beforeend', extra);
      g.dataset.filled = '1';
      select.value = current;
    });
  }

  // ---------------- converter ----------------
  function converter(root) {
    const amount = $('#cv-amount'), from = $('#cv-from'), to = $('#cv-to');
    let touchedTo = false;
    const usdPer = v => {
      if (!v) return NaN;
      if (v.startsWith('fiat:')) { const f = v.slice(5); const r = f === 'USD' ? 1 : Data.fx[f]; return r ? 1 / r : NaN; }
      const c = Data.byId.get(v); return c ? c.price : NaN;
    };
    const label = v => v.startsWith('fiat:') ? v.slice(5) : (Data.byId.get(v) || {}).sym || v;
    const show = (v, x) => {
      if (!Number.isFinite(x)) return '—';
      if (v.startsWith('fiat:')) return fmt.price(x, { raw: true, currency: v.slice(5) });
      return fmt.num(x, x >= 1000 ? 2 : x >= 1 ? 6 : 10) + ' ' + label(v);
    };
    function calc() {
      const a = val(amount), uf = usdPer(from.value), ut = usdPer(to.value);
      const r = a * uf / ut;
      setOut('cv-result', Number.isFinite(r) ? show(to.value, r) : '—');
      const unit = uf / ut;
      setOut('cv-rate', Number.isFinite(unit) ? `1 ${label(from.value)} = ${show(to.value, unit)} · 1 ${label(to.value)} = ${show(from.value, 1 / unit)}` : (Data.loaded ? '' : T.loading));
    }
    $('#cv-swap').addEventListener('click', () => { const f = from.value, t = to.value; from.value = t; to.value = f; touchedTo = true; calc(); });
    [amount, from, to].forEach(el => el.addEventListener('input', calc));
    to.addEventListener('change', () => { touchedTo = true; });
    on('market', () => { fillCoinGroups(root); if (!touchedTo) to.value = 'fiat:' + A.effCurrency(); calc(); });
    on('currency', () => { if (!touchedTo) { to.value = 'fiat:' + A.effCurrency(); calc(); } });
    on('tick', calc);
    calc();
  }

  // ---------------- profit calculator ----------------
  function profit(root) {
    const coin = $('#pf-coin'), inv = $('#pf-inv'), buy = $('#pf-buy'), sell = $('#pf-sell'), bfee = $('#pf-bfee'), sfee = $('#pf-sfee');
    const live = () => { const c = Data.byId.get(coin.value); return c ? A.toFiat(c.price) : NaN; };
    const round = v => Number(v.toPrecision(v >= 1 ? 8 : 6));
    function prefill(force) {
      const p = live();
      if (!Number.isFinite(p)) return;
      if (force || !buy.value) buy.value = round(p);
      if (force || !sell.value) sell.value = round(p * 1.25);
    }
    function calc() {
      const I = val(inv), B = val(buy), S = val(sell), bf = (val(bfee) || 0) / 100, sf = (val(sfee) || 0) / 100;
      if (!(I > 0 && B > 0 && S >= 0) || bf >= 1 || sf >= 1) { ['pf-units', 'pf-gross', 'pf-fees', 'pf-be', 'pf-profit', 'pf-roi'].forEach(id => setOut(id, '—')); return; }
      const units = I * (1 - bf) / B;
      const gross = units * S;
      const sellFee = gross * sf;
      const pnl = gross - sellFee - I;
      const roi = pnl / I * 100;
      const sym = (Data.byId.get(coin.value) || {}).sym || '';
      setOut('pf-units', fmt.num(units, units >= 1 ? 6 : 10) + (sym ? ' ' + sym : ''));
      setOut('pf-gross', money(gross));
      setOut('pf-fees', money(I * bf + sellFee));
      setOut('pf-be', money(I / (units * (1 - sf))));
      setOut('pf-profit', (pnl > 0 ? '+' : '') + money(pnl), fmt.cls(pnl));
      setOut('pf-roi', fmt.pct(roi), fmt.cls(roi));
    }
    $('#pf-live').addEventListener('click', () => { const p = live(); if (Number.isFinite(p)) { sell.value = round(p); calc(); } });
    coin.addEventListener('change', () => { prefill(true); calc(); });
    [inv, buy, sell, bfee, sfee].forEach(el => el.addEventListener('input', calc));
    on('market', () => { fillCoinGroups(root); prefill(false); calc(); });
    on('currency', () => { prefill(true); calc(); });
    calc();
  }

  // ---------------- DCA calculator (real daily closes) ----------------
  const DCA_SYM = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', ripple: 'XRP', binancecoin: 'BNB', cardano: 'ADA', dogecoin: 'DOGE', chainlink: 'LINK', litecoin: 'LTC', polkadot: 'DOT', 'avalanche-2': 'AVAX', tron: 'TRX' };
  function dca(root) {
    const form = $('#dca-form'), coin = $('#dca-coin'), amt = $('#dca-amt'), freq = $('#dca-freq'), start = $('#dca-start'), end = $('#dca-end'), status = $('#dca-status');
    const iso = d => new Date(d).toISOString().slice(0, 10);
    const today = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    end.value = end.max = start.max = iso(today);
    start.value = iso(today - 3 * 365 * DAY);
    start.min = end.min = '2017-08-17';
    const cache = new Map();
    let chart = null;
    async function history(cg) {
      if (!cache.has(cg)) cache.set(cg, getJSON(`/api/history?sym=${DCA_SYM[cg]}&cg=${cg}`).catch(e => { cache.delete(cg); throw e; }));
      return cache.get(cg);
    }
    function schedule(t0, t1, f) {
      const out = [];
      const d = new Date(t0);
      const dom = d.getUTCDate();
      let i = 0;
      while (true) {
        let t;
        if (f === 'daily') t = t0 + i * DAY;
        else if (f === 'weekly') t = t0 + i * 7 * DAY;
        else { const y = d.getUTCFullYear(), m = d.getUTCMonth() + i; const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); t = Date.UTC(y, m, Math.min(dom, last)); }
        if (t > t1 || out.length > 4000) break;
        out.push(t); i++;
      }
      return out;
    }
    async function run(e) {
      if (e) e.preventDefault();
      const cg = coin.value, per = val(amt);
      const t0 = Date.parse(start.value + 'T00:00:00Z'), t1 = Date.parse(end.value + 'T00:00:00Z');
      if (!(per > 0) || !Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0) { status.textContent = LOC.startsWith('es') ? 'Revisa el importe y las fechas.' : 'Check the amount and the dates.'; return; }
      status.textContent = T.loading;
      try {
        const h = await history(cg);
        const days = h.days;
        const first = days[0][0], lastDay = days[days.length - 1][0];
        const priceMap = new Map(days);
        const priceAt = t => { for (let k = 0; k < 7; k++) { const p = priceMap.get(t + k * DAY); if (p) return p; } return null; };
        const fx = A.toFiat(1);
        const perUsd = per / fx;
        const buys = schedule(Math.max(t0, first), Math.min(t1, lastDay), freq.value);
        let units = 0, invested = 0, n = 0;
        const bought = new Map();
        buys.forEach(t => { const p = priceAt(t); if (!p) return; units += perUsd / p; invested += perUsd; n++; bought.set(t, [units, invested]); });
        if (!n) throw new Error('no_buys');
        const endT = Math.min(t1, lastDay);
        const endPrice = priceAt(endT) || days[days.length - 1][1];
        const value = units * endPrice;
        const pnl = value - invested;
        setOut('dca-inv', money(invested * fx));
        setOut('dca-units', fmt.num(units, units >= 1 ? 6 : 10) + ' ' + DCA_SYM[cg]);
        setOut('dca-avg', money(invested / units * fx));
        setOut('dca-n', fmt.num(n, 0));
        setOut('dca-val', money(value * fx), fmt.cls(pnl));
        setOut('dca-roi', fmt.pct(pnl / invested * 100), fmt.cls(pnl));
        const note = t0 < first ? (LOC.startsWith('es') ? ` Datos disponibles desde ${fmt.date(first)}; las compras anteriores no se incluyen.` : ` Price data starts on ${fmt.date(first)}; earlier purchases are not included.`) : '';
        status.textContent = `${h.source} · ${fmt.date(Math.max(t0, first))} → ${fmt.date(endT)}.${note}`;
        // Daily series for the chart.
        const times = [], inv = [], val2 = [];
        const entries = [...bought.entries()];
        let u = 0, iv = 0, bi = 0;
        for (const [t, p] of days) {
          if (t < Math.max(t0, first) || t > endT) continue;
          while (bi < entries.length && entries[bi][0] <= t) { [u, iv] = entries[bi][1]; bi++; }
          times.push(t); inv.push(iv); val2.push(u * p);
        }
        const step = Math.max(1, Math.ceil(times.length / 400));
        const pick = arr => arr.filter((_, i) => i % step === 0 || i === arr.length - 1);
        if (!chart) chart = new window.NDCharts.NChart($('#dca-chart'), { volume: false });
        chart.setSeries(pick(times), [
          { name: T.value, color: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#3461ff', values: pick(val2), fill: true },
          { name: T.invested, color: getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#888', values: pick(inv), dash: [5, 4], width: 1.6 }
        ]);
      } catch (_) {
        status.textContent = T.unavailable;
      }
    }
    form.addEventListener('submit', run);
    on('currency', () => run());
    if (Data.loaded) run(); else { const off = on('market', () => { off(); run(); }); }
  }

  // ---------------- Fear & Greed ----------------
  function fng() {
    let chart = null;
    async function load() {
      try {
        const g = await getJSON('/api/global');
        const f = g.fng;
        if (!f) throw new Error('no_fng');
        const tr = l => (T.fng && T.fng[l]) || l;
        setOut('fng-val', String(f.value));
        setOut('fng-label', tr(f.label));
        const needle = $('#fng-needle');
        if (needle) needle.style.transform = `rotate(${-90 + f.value * 1.8}deg)`;
        const h = f.history || [];
        const at = back => h[h.length - 1 - back];
        const show = r => r ? `${r.v} · ${tr(r.l)}` : '—';
        setOut('fng-y', show(at(1))); setOut('fng-w', show(at(7))); setOut('fng-m', show(h[0]));
        if (!chart) chart = new window.NDCharts.NChart($('#fng-chart'), { volume: false, convert: false, yMin: 0, yMax: 100, minRight: 36, yFormat: v => String(Math.round(v)) });
        chart.setSeries(h.map(r => r.t), [{ name: A.LANG === 'es' ? 'Índice' : 'Index', color: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#3461ff', values: h.map(r => r.v), fill: true }]);
        setOut('fng-status', `Alternative.me · ${T.updated} ${fmt.date(f.ts, { dateStyle: 'medium' })}`);
      } catch (_) {
        setOut('fng-status', T.unavailable);
        setTimeout(load, 30000);
      }
    }
    load();
    setInterval(() => { if (!document.hidden) load(); }, 15 * 60000);
  }

  // ---------------- Bitcoin halving countdown ----------------
  function halving() {
    let eta = null;
    const pad = n => String(n).padStart(2, '0');
    function tick() {
      if (!eta) return;
      const ms = Math.max(0, eta - Date.now());
      setOut('hv-d', fmt.num(Math.floor(ms / DAY), 0));
      setOut('hv-h', pad(Math.floor(ms / 3600000) % 24));
      setOut('hv-m', pad(Math.floor(ms / 60000) % 60));
      setOut('hv-s', pad(Math.floor(ms / 1000) % 60));
    }
    async function load() {
      try {
        const b = await getJSON('/api/bitcoin');
        const h = b.height;
        const epoch = Math.floor(h / 210000);
        const target = (epoch + 1) * 210000;
        const left = target - h;
        const avg = (b.difficulty && b.difficulty.avgBlockMs) || 600000;
        eta = Date.now() + left * avg;
        setOut('hv-date', '≈ ' + new Date(eta).toLocaleDateString(LOC, { year: 'numeric', month: 'long', day: 'numeric' }));
        setOut('hv-height', fmt.num(h, 0)); setOut('hv-target', fmt.num(target, 0)); setOut('hv-left', fmt.num(left, 0));
        setOut('hv-avg', `${fmt.num(avg / 60000, 2)} min`);
        setOut('hv-rnow', `${fmt.num(50 / Math.pow(2, epoch), 8)} BTC`); setOut('hv-rnext', `${fmt.num(50 / Math.pow(2, epoch + 1), 8)} BTC`);
        const pct = (h - epoch * 210000) / 210000 * 100;
        setOut('hv-pct', fmt.plainPct(pct, 2));
        const bar = $('#hv-bar'); if (bar) bar.style.width = pct.toFixed(2) + '%';
        setOut('hv-status', `${b.source} · ${T.updated} ${fmt.time(Date.now())}`);
        tick();
      } catch (_) { setOut('hv-status', T.unavailable); }
    }
    load();
    setInterval(tick, 1000);
    setInterval(() => { if (!document.hidden) load(); }, 60000);
  }

  // ---------------- Bitcoin fees ----------------
  function btcfees() {
    let last = null;
    function paint() {
      const b = last; if (!b) return;
      const btc = Data.bySym.get('BTC');
      const card = (id, v) => { const el = document.getElementById(id); if (!el) return; $('[data-v]', el).textContent = v == null ? '—' : fmt.num(v, v < 10 ? 2 : 0); $('[data-usd]', el).textContent = btc && v != null ? '≈ ' + fmt.price(v * 141 * 1e-8 * btc.price) : '—'; };
      card('bf-fast', b.fees.fastest); card('bf-half', b.fees.halfHour); card('bf-hour', b.fees.hour); card('bf-eco', b.fees.economy);
      setOut('bf-height', fmt.num(b.height, 0));
      setOut('bf-count', b.mempool ? fmt.num(b.mempool.count, 0) : '—');
      setOut('bf-vsize', b.mempool ? `${fmt.num(b.mempool.vsize / 1e6, 1)} vMB` : '—');
      setOut('bf-hash', b.hashrate ? `${fmt.num(b.hashrate / 1e18, 1)} EH/s` : '—');
      setOut('bf-diff', b.difficulty ? fmt.pct(b.difficulty.change) : '—', b.difficulty ? fmt.cls(b.difficulty.change) : '');
      setOut('bf-diffeta', b.difficulty && b.difficulty.retargetAt ? fmt.date(b.difficulty.retargetAt, { dateStyle: 'medium', timeStyle: 'short' }) : '—');
      setOut('bf-status', `${b.source} · ${T.updated} ${fmt.time(Date.now())}`);
    }
    async function load() { try { last = await getJSON('/api/bitcoin'); paint(); } catch (_) { setOut('bf-status', T.unavailable); } }
    on('market', paint); on('currency', paint);
    load();
    setInterval(() => { if (!document.hidden) load(); }, 30000);
  }

  // ---------------- Ethereum gas ----------------
  function gas() {
    let last = null;
    const g = v => v == null ? '—' : fmt.num(v, v < 1 ? 3 : v < 10 ? 2 : 1);
    function paint() {
      const d = last; if (!d) return;
      const eth = Data.bySym.get('ETH');
      const usd = (gwei, units) => eth ? fmt.price(gwei * 1e-9 * units * eth.price) : '—';
      [['gs-low', d.low], ['gs-avg', d.avg], ['gs-high', d.high]].forEach(([id, v]) => { const el = document.getElementById(id); if (!el) return; $('[data-v]', el).textContent = g(v); $('[data-usd]', el).textContent = '≈ ' + usd(v, 21000); });
      setOut('gs-base', g(d.baseFee));
      setOut('gs-block', `#${fmt.num(d.block, 0)}`);
      $$('tr[data-gas]').forEach(tr => { const units = Number(tr.dataset.gas); [d.low, d.avg, d.high].forEach((v, i) => { const td = $(`[data-c="${i}"]`, tr); if (td) td.textContent = usd(v, units); }); });
      setOut('gs-status', `${T.updated} ${fmt.time(Date.now())} · RPC: ${d.source}`);
    }
    async function load() { try { last = await getJSON('/api/gas'); paint(); } catch (_) { setOut('gs-status', T.unavailable); } }
    on('market', paint); on('currency', paint);
    load();
    setInterval(() => { if (!document.hidden) load(); }, 15000);
  }

  // ---------------- coin page mini-converter ----------------
  function miniConv(box) {
    const coinIn = $('[data-mc-coin]', box), fiatIn = $('[data-mc-fiat]', box);
    const price = () => { const c = Data.byId.get(box.dataset.cg) || Data.bySym.get(box.dataset.sym); return c ? A.toFiat(c.price) : NaN; };
    let lastEdited = 'coin';
    const fromCoin = () => { const p = price(), a = val(coinIn); fiatIn.value = Number.isFinite(p) && Number.isFinite(a) ? Number((a * p).toFixed(p * a >= 1 ? 2 : 8)) : ''; };
    const fromFiat = () => { const p = price(), f = val(fiatIn); coinIn.value = Number.isFinite(p) && Number.isFinite(f) && p > 0 ? Number((f / p).toPrecision(8)) : ''; };
    coinIn.addEventListener('input', () => { lastEdited = 'coin'; fromCoin(); });
    fiatIn.addEventListener('input', () => { lastEdited = 'fiat'; fromFiat(); });
    const refresh = () => (lastEdited === 'coin' ? fromCoin() : fromFiat());
    on('market', refresh); on('currency', refresh);
    on('tick', ({ sym }) => { if (sym === box.dataset.sym && document.activeElement !== fiatIn && document.activeElement !== coinIn) refresh(); });
  }

  // ---------------- contact form ----------------
  function contact(form) {
    const msg = $('.form-msg', form), btn = $('button[type="submit"]', form);
    const started = Date.now();
    const mail = `<a href="mailto:${escapeHtml(window.ND.email)}">${escapeHtml(window.ND.email)}</a>`;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      btn.disabled = true; msg.textContent = T.sending;
      const body = Object.fromEntries(new FormData(form));
      body.t = started; body.lang = A.LANG;
      try {
        const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (r.ok) { form.reset(); msg.textContent = T.sent; }
        else if (r.status === 503) msg.innerHTML = `${escapeHtml(T.not_configured)} ${mail}.`;
        else if (r.status === 429) msg.textContent = T.rate_limited;
        else msg.innerHTML = `${escapeHtml(T.send_failed)} ${mail}.`;
      } catch (_) { msg.textContent = T.offline; }
      btn.disabled = false;
    });
  }

  const TOOLS = { converter, profit, dca, fng, halving, btcfees, gas };
  function boot() {
    $$('[data-tool]').forEach(root => { const fn = TOOLS[root.dataset.tool]; if (fn) { try { fn(root); } catch (e) { console.error(e); } } });
    $$('[data-mini-conv]').forEach(miniConv);
    $$('[data-contact-form]').forEach(contact);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
