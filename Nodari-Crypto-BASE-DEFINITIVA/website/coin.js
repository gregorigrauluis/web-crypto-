(() => {
  const symbol = document.body.dataset.symbol;
  if (!symbol) return;
  const fmtPrice = v => v == null || !Number.isFinite(Number(v)) ? '—' : ('$' + Number(v).toLocaleString('en-US', { maximumFractionDigits: Number(v) < 0.0001 ? 10 : Number(v) < 0.01 ? 8 : Number(v) < 1 ? 6 : 2 }));
  const fmtPct = v => v == null || !Number.isFinite(Number(v)) ? '—' : `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`;
  const fmtCompact = v => {
    if (v == null || !Number.isFinite(Number(v))) return '—';
    const n = Number(v);
    if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  };
  function update(data) {
    const coin = Array.isArray(data) ? data.find(c => c.symbol === symbol) : null;
    if (!coin) return;
    const q = coin.quote?.USD || {};
    const price = document.querySelector('#coinPrice');
    const day = document.querySelector('#coin24h');
    const week = document.querySelector('#coin7d');
    const cap = document.querySelector('#coinCap');
    const updated = document.querySelector('#coinUpdated');
    if (price) price.textContent = fmtPrice(q.price);
    if (day) day.textContent = fmtPct(q.percent_change_24h);
    if (week) week.textContent = fmtPct(q.percent_change_7d);
    if (cap) cap.textContent = fmtCompact(q.market_cap);
    if (updated) {
      const stamp = q.last_updated && Number.isFinite(Date.parse(q.last_updated)) ? new Date(q.last_updated) : null;
      updated.textContent = stamp ? 'Última actualización del proveedor · ' + stamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : 'Hora de actualización no facilitada por el proveedor';
    }
  }
  window.addEventListener('nodari:market', event => update(event.detail));
})();
