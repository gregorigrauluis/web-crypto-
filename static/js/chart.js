/* Nodari charts: dependency-free canvas charts (area, candlesticks, multi-line) with live updates. */
(() => {
  'use strict';
  const A = window.NDApp;
  if (!A) return;
  const { fmt, on, Data, Live, T, LOC, getJSON } = A;
  const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const DAY = 86400000;

  function niceStep(span, count) {
    const raw = span / Math.max(1, count);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    const step = norm < 1.5 ? 1 : norm < 2.25 ? 2 : norm < 3.5 ? 2.5 : norm < 7.5 ? 5 : 10;
    return step * mag;
  }
  function alpha(color, a) {
    if (color.startsWith('#')) {
      let h = color.slice(1);
      if (h.length === 3) h = h.split('').map(x => x + x).join('');
      const n = parseInt(h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }
    const m = color.match(/rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(',').slice(0, 3).join(','); return `rgba(${p},${a})`; }
    return color;
  }

  class NChart {
    constructor(box, opts = {}) {
      this.box = box;
      this.opts = Object.assign({ type: 'area', volume: true, convert: true, yFormat: null, tipFormat: null, minRight: 64 }, opts);
      this.type = this.opts.type;
      box.innerHTML = '';
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d');
      this.tip = document.createElement('div');
      this.tip.className = 'chart-tip';
      this.tip.hidden = true;
      box.append(this.canvas, this.tip);
      this.data = []; this.series = null; this.times = null; this.hover = -1; this.frame = 0; this.msg = null;
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(box);
      const move = e => {
        const r = this.canvas.getBoundingClientRect();
        this.pointer(e.clientX - r.left, e.clientY - r.top);
      };
      this.canvas.addEventListener('pointermove', move);
      this.canvas.addEventListener('pointerdown', move);
      this.canvas.addEventListener('pointerleave', () => { this.hover = -1; this.tip.hidden = true; this.draw(); });
      this.offs = [on('theme', () => this.draw()), on('currency', () => this.draw())];
      this.resize();
    }
    destroy() { this.ro.disconnect(); this.offs.forEach(f => f()); cancelAnimationFrame(this.frame); this.box.innerHTML = ''; }
    factor() { return this.opts.convert ? A.toFiat(1) : 1; }
    yFmt(v) { return this.opts.yFormat ? this.opts.yFormat(v) : fmt.price(v, { raw: true }); }
    tickFmt(v, step) { return this.opts.yFormat ? this.opts.yFormat(v) : fmt.axis(v, step); }
    setData(rows, interval) { this.series = null; this.data = rows; this.interval = interval; this.msg = null; this.hover = -1; this.draw(); }
    setSeries(times, series) { this.data = []; this.times = times; this.series = series; this.msg = null; this.hover = -1; this.draw(); }
    setType(t) { this.type = t; this.draw(); }
    message(text) { this.msg = text; this.data = []; this.series = null; this.draw(); }
    update(price, t) {
      const d = this.data;
      if (!d.length || !Number.isFinite(price)) return;
      const last = d[d.length - 1];
      if (this.interval && t >= last.t + this.interval) {
        const nt = last.t + this.interval * Math.floor((t - last.t) / this.interval);
        d.push({ t: nt, o: last.c, h: Math.max(last.c, price), l: Math.min(last.c, price), c: price, v: 0 });
        d.shift();
      } else {
        last.c = price; last.h = Math.max(last.h, price); last.l = Math.min(last.l, price);
      }
      this.draw();
    }
    resize() {
      const r = this.box.getBoundingClientRect();
      this.w = Math.max(10, r.width); this.h = Math.max(10, r.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px';
      this.canvas.style.height = this.h + 'px';
      this.draw(true);
    }
    draw(now) {
      if (now) { cancelAnimationFrame(this.frame); this.render(); return; }
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.render());
    }
    count() { return this.series ? this.times.length : this.data.length; }
    layout() {
      const ctx = this.ctx;
      ctx.font = `11px ${cssVar('--font') || 'system-ui'}`;
      const vols = !this.series && this.opts.volume && this.data.some(d => d.v > 0);
      const n = this.count();
      const k = this.factor();
      let lo = Infinity, hi = -Infinity;
      if (this.series) this.series.forEach(s => s.values.forEach(v => { if (Number.isFinite(v)) { lo = Math.min(lo, v * k); hi = Math.max(hi, v * k); } }));
      else this.data.forEach(d => { const a = this.type === 'candle' ? d.l : d.c, b = this.type === 'candle' ? d.h : d.c; lo = Math.min(lo, a * k); hi = Math.max(hi, b * k); });
      if (this.opts.yMin != null) lo = this.opts.yMin;
      if (this.opts.yMax != null) hi = this.opts.yMax;
      if (!(hi > lo)) { const pad = Math.abs(hi || 1) * 0.01; lo -= pad; hi += pad; }
      const padY = this.opts.yMin != null ? 0 : (hi - lo) * 0.08;
      const yLo = this.opts.yMin != null ? lo : lo - padY, yHi = this.opts.yMax != null ? hi : hi + padY;
      const step = niceStep(yHi - yLo, this.h < 240 ? 4 : 5);
      const ticks = [];
      for (let v = Math.ceil(yLo / step) * step; v <= yHi + 1e-12; v += step) ticks.push(v);
      const labelW = Math.max(this.opts.minRight, ...ticks.map(v => ctx.measureText(this.tickFmt(v, step)).width + 16), ctx.measureText(this.yFmt(hi)).width + 20);
      const pad = { l: 4, r: Math.min(labelW, this.w * 0.32), t: 12, b: 24 };
      const plotW = this.w - pad.l - pad.r;
      const totalH = this.h - pad.t - pad.b;
      const volH = vols ? Math.round(totalH * 0.16) : 0;
      const priceH = totalH - volH - (vols ? 6 : 0);
      const step2 = plotW / Math.max(1, n);
      const x = i => pad.l + step2 * (i + 0.5);
      const y = v => pad.t + (1 - (v - yLo) / (yHi - yLo)) * priceH;
      return { n, k, pad, plotW, priceH, volH, vols, step: step2, x, y, yLo, yHi, ticks, tickStep: step };
    }
    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      const C = { muted: cssVar('--muted'), grid: cssVar('--border'), up: cssVar('--up'), down: cssVar('--down'), text: cssVar('--text'), card: cssVar('--card'), brand: cssVar('--brand') };
      ctx.font = `11px ${cssVar('--font') || 'system-ui'}`;
      ctx.textBaseline = 'middle';
      if (this.msg || this.count() < 2) {
        if (this.msg) { ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.font = `13px ${cssVar('--font') || 'system-ui'}`; this.wrapText(this.msg, this.w / 2, this.h / 2, this.w - 40, 18); }
        return;
      }
      const L = this.L = this.layout();
      const { n, k, pad, x, y, ticks, step } = L;
      // Grid + price axis
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.fillStyle = C.muted; ctx.textAlign = 'left';
      ticks.forEach(v => {
        const yy = Math.round(y(v)) + 0.5;
        if (yy < pad.t - 2 || yy > pad.t + L.priceH + 2) return;
        ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(pad.l + L.plotW, yy); ctx.stroke();
        ctx.fillText(this.tickFmt(v, L.tickStep), pad.l + L.plotW + 8, yy);
      });
      ctx.setLineDash([]);
      // Time axis
      const times = this.series ? this.times : this.data.map(d => d.t);
      const span = times[times.length - 1] - times[0];
      const tf = span <= 2.2 * DAY ? { hour: '2-digit', minute: '2-digit' } : span <= 200 * DAY ? { day: 'numeric', month: 'short' } : { month: 'short', year: '2-digit' };
      const labels = Math.max(2, Math.min(7, Math.floor(L.plotW / 95)));
      ctx.textAlign = 'center';
      for (let j = 0; j < labels; j++) {
        const i = Math.round((j + 0.5) * (n - 1) / labels);
        ctx.fillText(new Date(times[i]).toLocaleString(LOC, tf), x(i), this.h - pad.b / 2);
      }
      if (this.series) this.renderSeries(C);
      else {
        const first = this.data[0], last = this.data[n - 1];
        const col = last.c >= (this.type === 'candle' ? first.o : first.c) ? C.up : C.down;
        // Volume
        if (L.vols) {
          const maxV = Math.max(...this.data.map(d => d.v || 0)) || 1;
          const base = pad.t + L.priceH + 6 + L.volH;
          const bw = Math.max(1, step * 0.7);
          this.data.forEach((d, i) => {
            const hgt = (d.v || 0) / maxV * L.volH;
            ctx.fillStyle = alpha(d.c >= d.o ? C.up : C.down, 0.28);
            ctx.fillRect(x(i) - bw / 2, base - hgt, bw, hgt);
          });
        }
        if (this.type === 'candle') {
          const bw = Math.max(1, Math.min(14, step * 0.68));
          this.data.forEach((d, i) => {
            const c = d.c >= d.o ? C.up : C.down;
            const xx = Math.round(x(i)) + 0.5;
            ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(xx, y(d.h * k)); ctx.lineTo(xx, y(d.l * k)); ctx.stroke();
            const top = y(Math.max(d.o, d.c) * k), bot = y(Math.min(d.o, d.c) * k);
            ctx.fillRect(xx - bw / 2, top, bw, Math.max(1, bot - top));
          });
        } else {
          ctx.beginPath();
          this.data.forEach((d, i) => { const xx = x(i), yy = y(d.c * k); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); });
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
          ctx.lineTo(x(n - 1), pad.t + L.priceH); ctx.lineTo(x(0), pad.t + L.priceH); ctx.closePath();
          const g = ctx.createLinearGradient(0, pad.t, 0, pad.t + L.priceH);
          g.addColorStop(0, alpha(col, 0.22)); g.addColorStop(1, alpha(col, 0));
          ctx.fillStyle = g; ctx.fill();
        }
        // Last price marker
        const ly = Math.round(y(last.c * k)) + 0.5;
        ctx.setLineDash([2, 3]); ctx.strokeStyle = alpha(col, 0.8); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pad.l, ly); ctx.lineTo(pad.l + L.plotW, ly); ctx.stroke(); ctx.setLineDash([]);
        this.axisTag(this.yFmt(last.c * k), ly, col, '#fff');
        if (this.type !== 'candle') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x(n - 1), ly, 3.2, 0, Math.PI * 2); ctx.fill(); }
      }
      // Crosshair
      if (this.hover >= 0 && this.hover < n) {
        const i = this.hover, xx = Math.round(x(i)) + 0.5;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(xx, pad.t); ctx.lineTo(xx, pad.t + L.priceH + (L.vols ? L.volH + 6 : 0)); ctx.stroke();
        if (!this.series) {
          const yy = Math.round(y(this.data[i].c * k)) + 0.5;
          ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(pad.l + L.plotW, yy); ctx.stroke();
          ctx.setLineDash([]);
          this.axisTag(this.yFmt(this.data[i].c * k), yy, C.text, C.card);
          ctx.fillStyle = C.card; ctx.strokeStyle = C.text; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(xx, yy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.setLineDash([]);
          this.series.forEach(s => { const v = s.values[i]; if (!Number.isFinite(v)) return; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(xx, y(v * k), 3.5, 0, Math.PI * 2); ctx.fill(); });
        }
      }
    }
    renderSeries(C) {
      const { ctx } = this; const { x, y, k, pad, priceH } = this.L;
      this.series.forEach((s, si) => {
        ctx.beginPath();
        let started = false;
        s.values.forEach((v, i) => { if (!Number.isFinite(v)) return; const xx = x(i), yy = y(v * k); started ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); started = true; });
        ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 2; ctx.lineJoin = 'round';
        if (s.dash) ctx.setLineDash(s.dash);
        ctx.stroke(); ctx.setLineDash([]);
        if (s.fill) {
          const lastI = s.values.length - 1;
          ctx.lineTo(x(lastI), pad.t + priceH); ctx.lineTo(x(0), pad.t + priceH); ctx.closePath();
          const g = ctx.createLinearGradient(0, pad.t, 0, pad.t + priceH);
          g.addColorStop(0, alpha(s.color, 0.2)); g.addColorStop(1, alpha(s.color, 0));
          ctx.fillStyle = g; ctx.fill();
        }
        void si;
      });
    }
    axisTag(text, yy, bg, fg) {
      const ctx = this.ctx, { pad, plotW } = this.L;
      const w = ctx.measureText(text).width + 12, hgt = 19;
      const x0 = pad.l + plotW + 2;
      ctx.fillStyle = bg;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x0, yy - hgt / 2, w, hgt, 5); ctx.fill(); } else ctx.fillRect(x0, yy - hgt / 2, w, hgt);
      ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.fillText(text, x0 + 6, yy + 0.5);
    }
    wrapText(text, cx, cy, maxW, lh) {
      const words = String(text).split(' '); const lines = []; let line = '';
      words.forEach(w => { const t = line ? line + ' ' + w : w; if (this.ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
      if (line) lines.push(line);
      lines.forEach((l, i) => this.ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh));
    }
    pointer(px, py) {
      const L = this.L;
      if (!L || this.count() < 2) return;
      const i = Math.max(0, Math.min(L.n - 1, Math.round((px - L.pad.l) / L.step - 0.5)));
      this.hover = i;
      this.draw();
      const k = L.k;
      let html;
      const time = this.series ? this.times[i] : this.data[i].t;
      const span = (this.series ? this.times[this.times.length - 1] - this.times[0] : this.data[this.data.length - 1].t - this.data[0].t);
      const when = new Date(time).toLocaleString(LOC, span <= 95 * DAY ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
      if (this.opts.tipFormat) html = this.opts.tipFormat(i, when);
      else if (this.series) html = `<span>${when}</span>` + this.series.map(s => `<div><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.color};margin-right:6px"></i>${A.escapeHtml(s.name)}: <strong>${this.yFmt(s.values[i] * k)}</strong></div>`).join('');
      else {
        const d = this.data[i];
        html = `<span>${when}</span><b>${this.yFmt(d.c * k)}</b>` + (this.type === 'candle' ? `<div>${T.open} ${this.yFmt(d.o * k)} · ${T.high} ${this.yFmt(d.h * k)}</div><div>${T.low} ${this.yFmt(d.l * k)} · ${T.close} ${this.yFmt(d.c * k)}</div>` : '') + (d.v ? `<div><span>${T.volume}</span> ${fmt.compact(d.v)}</div>` : '');
      }
      this.tip.innerHTML = html;
      this.tip.hidden = false;
      const tw = this.tip.offsetWidth, th = this.tip.offsetHeight;
      let left = L.x(i) + 14;
      if (left + tw > this.w - 4) left = L.x(i) - tw - 14;
      const top = Math.max(4, Math.min(this.h - th - 4, py - th - 12));
      this.tip.style.left = Math.max(4, left) + 'px';
      this.tip.style.top = top + 'px';
    }
  }

  // ---------------- chart cards (price charts with range/type controls) ----------------
  const mounted = new Set();
  function mount(card, opts = {}) {
    if (!card || card._nd) return card && card._nd;
    const box = card.querySelector('[data-chart]');
    const status = card.querySelector('[data-chart-status]');
    const dot = card.querySelector('.live-dot');
    const st = { cg: card.dataset.cg, sym: card.dataset.sym, name: card.dataset.name, range: opts.range || (card.querySelector('[data-range][aria-pressed="true"]') || {}).dataset?.range || '1D', seq: 0, source: '', loadedAt: 0, retry: null, refresh: null };
    const chart = new NChart(box, { type: 'area' });
    const press = (sel, val, attr) => card.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === val)));
    function paintQuote() {
      const c = Data.bySym.get(st.sym) || Data.byId.get(st.cg);
      const d = chart.data;
      const price = c ? c.price : d.length ? d[d.length - 1].c : null;
      const pe = card.querySelector('[data-cc-price]');
      if (pe) pe.textContent = fmt.price(price);
      const ce = card.querySelector('[data-cc-chg]');
      if (ce && d.length > 1) { const ch = (d[d.length - 1].c - d[0].o) / d[0].o * 100; ce.textContent = `${fmt.pct(ch)} · ${st.range}`; ce.className = 'chg ' + fmt.cls(ch); }
      const ne = card.querySelector('[data-cc-name]');
      if (ne) ne.textContent = st.name;
      box.setAttribute('aria-label', `${st.name} ${T.price} ${st.range}: ${pe ? pe.textContent : ''}`);
    }
    function paintStatus() {
      if (!status) return;
      const live = Live.firstMsg && Live.provider;
      if (dot) dot.classList.toggle('on', Boolean(live));
      status.textContent = st.source ? `${st.source} · ${T.updated} ${fmt.time(st.loadedAt)}${live ? ` · ${T.live}` : ''}` : status.textContent;
    }
    async function load() {
      const id = ++st.seq;
      clearTimeout(st.retry);
      if (status) status.textContent = T.loading;
      try {
        const p = await getJSON(`/api/candles?sym=${encodeURIComponent(st.sym)}&cg=${encodeURIComponent(st.cg || '')}&range=${st.range}`);
        if (id !== st.seq) return;
        const rows = (p.candles || []).map(r => ({ t: r[0], o: r[1], h: r[2], l: r[3], c: r[4], v: r[5] }));
        if (rows.length < 2) throw new Error('empty');
        // Align the last candle with the live price, when we have one.
        const live = Live.prices.get(st.sym);
        if (live && Math.abs(live.p / rows[rows.length - 1].c - 1) < 0.2) { const last = rows[rows.length - 1]; last.c = live.p; last.h = Math.max(last.h, live.p); last.l = Math.min(last.l, live.p); }
        chart.setData(rows, p.interval);
        st.source = p.source; st.loadedAt = Date.now();
        paintQuote(); paintStatus();
      } catch (_) {
        if (id !== st.seq) return;
        chart.message(T.unavailable);
        if (status) status.textContent = T.unavailable;
        st.retry = setTimeout(load, 20000);
      }
    }
    card.querySelectorAll('[data-range]').forEach(b => b.addEventListener('click', () => { st.range = b.dataset.range; press('[data-range]', st.range, 'range'); load(); }));
    card.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => { press('[data-type]', b.dataset.type, 'type'); chart.setType(b.dataset.type); }));
    card.querySelectorAll('[data-switch-cg]').forEach(b => b.addEventListener('click', () => {
      card.querySelectorAll('[data-switch-cg]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      st.cg = b.dataset.switchCg; st.sym = b.dataset.switchSym; st.name = b.dataset.switchName;
      card.dataset.cg = st.cg; card.dataset.sym = st.sym;
      Live.want([st.sym]); load();
    }));
    const offs = [
      on('tick', ({ sym, p, t }) => { if (sym === st.sym) { chart.update(p, t); paintQuote(); } }),
      on('market', paintQuote),
      on('currency', paintQuote),
      on('live-status', paintStatus)
    ];
    st.refresh = setInterval(() => { if (!document.hidden) load(); }, 5 * 60000);
    Live.want([st.sym]);
    load();
    const api = { chart, load, destroy() { offs.forEach(f => f()); clearInterval(st.refresh); clearTimeout(st.retry); chart.destroy(); card._nd = null; mounted.delete(api); } };
    card._nd = api;
    mounted.add(api);
    return api;
  }
  function unmountIn(container) { container.querySelectorAll('[data-chart-card]').forEach(c => c._nd && c._nd.destroy()); }

  window.NDCharts = { NChart, mount, unmountIn };

  function boot() {
    const cards = Array.from(document.querySelectorAll('[data-chart-card]')).filter(c => !c.closest('dialog'));
    if (!('IntersectionObserver' in window)) return cards.forEach(c => mount(c));
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } }), { rootMargin: '200px' });
    cards.forEach(c => io.observe(c));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
