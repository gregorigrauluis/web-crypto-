// Server-rendered markup for the interactive tools. /js/tools.js hydrates it with live data.
import { COINS, FIATS, icon } from './data.mjs';

const W = {
  en: {
    amount: 'Amount', from: 'From', to: 'To', swap: 'Swap currencies', fiat: 'Fiat currencies', crypto: 'Cryptocurrencies',
    coin: 'Coin', custom: 'Custom price', investment: 'Investment', buy_price: 'Buy price (per coin)', sell_price: 'Sell price (per coin)',
    buy_fee: 'Buy fee (%)', sell_fee: 'Sell fee (%)', use_live: 'Use live price', units: 'Coins bought', gross: 'Sale value', fees: 'Total fees',
    profit: 'Net profit / loss', roi: 'Return (ROI)', breakeven: 'Break-even sell price',
    per_period: 'Amount per purchase', frequency: 'Frequency', daily: 'Every day', weekly: 'Every week', monthly: 'Every month',
    start: 'Start date', end: 'End date', calculate: 'Calculate', invested: 'Total invested', accumulated: 'Coins accumulated',
    value_now: 'Value at end date', avg_cost: 'Average cost per coin', purchases: 'Purchases',
    fng_now: 'Now', fng_yesterday: 'Yesterday', fng_week: 'Last week', fng_month: 'Last month', fng_history: 'Last 30 days',
    halving_eta: 'Estimated date of the next halving', height: 'Current block height', remaining: 'Blocks remaining', next_halving_block: 'Halving block',
    reward_now: 'Current block reward', reward_next: 'Reward after halving', avg_block: 'Average block time (last 2,016 blocks)', progress: 'Progress through this halving cycle',
    days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
    fastest: 'Next block', half_hour: '~30 minutes', hour: '~1 hour', economy: 'Economy', satvb: 'sat/vB',
    typical_tx: 'Estimated cost for a typical transaction (1 input, 2 outputs, ~141 vB)', mempool_txs: 'Unconfirmed transactions', mempool_size: 'Mempool size',
    diff_change: 'Next difficulty adjustment (estimate)', diff_eta: 'Estimated retarget', hashrate: 'Network hashrate (3-day avg.)',
    base_fee: 'Base fee', slow: 'Low', standard: 'Average', fast: 'High', gwei: 'gwei', block: 'Latest block',
    action: 'Action', gas_units: 'Gas units', cost_low: 'Low', cost_avg: 'Average', cost_high: 'High',
    eth_transfer: 'Send ETH', erc20: 'Send a token (ERC-20)', swap_tx: 'Token swap (DEX)', nft: 'Buy an NFT', bridge: 'Bridge to an L2',
    auto_refresh: 'Refreshes automatically'
  },
  es: {
    amount: 'Cantidad', from: 'De', to: 'A', swap: 'Intercambiar monedas', fiat: 'Monedas fiat', crypto: 'Criptomonedas',
    coin: 'Moneda', custom: 'Precio manual', investment: 'Inversión', buy_price: 'Precio de compra (por unidad)', sell_price: 'Precio de venta (por unidad)',
    buy_fee: 'Comisión de compra (%)', sell_fee: 'Comisión de venta (%)', use_live: 'Usar precio en vivo', units: 'Unidades compradas', gross: 'Valor de venta', fees: 'Comisiones totales',
    profit: 'Ganancia / pérdida neta', roi: 'Rentabilidad (ROI)', breakeven: 'Precio de venta de equilibrio',
    per_period: 'Importe por compra', frequency: 'Frecuencia', daily: 'Cada día', weekly: 'Cada semana', monthly: 'Cada mes',
    start: 'Fecha de inicio', end: 'Fecha final', calculate: 'Calcular', invested: 'Total invertido', accumulated: 'Unidades acumuladas',
    value_now: 'Valor en la fecha final', avg_cost: 'Coste medio por unidad', purchases: 'Compras',
    fng_now: 'Ahora', fng_yesterday: 'Ayer', fng_week: 'Hace una semana', fng_month: 'Hace un mes', fng_history: 'Últimos 30 días',
    halving_eta: 'Fecha estimada del próximo halving', height: 'Altura de bloque actual', remaining: 'Bloques restantes', next_halving_block: 'Bloque del halving',
    reward_now: 'Recompensa actual por bloque', reward_next: 'Recompensa tras el halving', avg_block: 'Tiempo medio por bloque (últimos 2.016)', progress: 'Progreso del ciclo actual',
    days: 'Días', hours: 'Horas', minutes: 'Minutos', seconds: 'Segundos',
    fastest: 'Próximo bloque', half_hour: '~30 minutos', hour: '~1 hora', economy: 'Económica', satvb: 'sat/vB',
    typical_tx: 'Coste estimado de una transacción típica (1 entrada, 2 salidas, ~141 vB)', mempool_txs: 'Transacciones sin confirmar', mempool_size: 'Tamaño del mempool',
    diff_change: 'Próximo ajuste de dificultad (estimación)', diff_eta: 'Fecha estimada del ajuste', hashrate: 'Hashrate de la red (media 3 días)',
    base_fee: 'Tarifa base', slow: 'Baja', standard: 'Media', fast: 'Alta', gwei: 'gwei', block: 'Último bloque',
    action: 'Operación', gas_units: 'Unidades de gas', cost_low: 'Baja', cost_avg: 'Media', cost_high: 'Alta',
    eth_transfer: 'Enviar ETH', erc20: 'Enviar un token (ERC-20)', swap_tx: 'Intercambio en un DEX', nft: 'Comprar un NFT', bridge: 'Puente a una L2',
    auto_refresh: 'Se actualiza automáticamente'
  }
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const coinOptions = (selected) => COINS.map(c => `<option value="${c.cg}"${c.cg === selected ? ' selected' : ''}>${esc(c.name)} (${c.sym})</option>`).join('');
const fiatOptions = (selected) => FIATS.map(f => `<option value="fiat:${f}"${f === selected ? ' selected' : ''}>${f}</option>`).join('');

function converter(lang) {
  const w = W[lang];
  return `<div class="tool-panel" data-tool="converter">
  <div class="conv-grid">
    <div class="field"><label for="cv-amount">${w.amount}</label><input id="cv-amount" type="number" inputmode="decimal" min="0" step="any" value="1"></div>
    <div class="field"><label for="cv-from">${w.from}</label><select id="cv-from" data-pair-select><optgroup label="${w.crypto}" data-coins>${coinOptions('bitcoin')}</optgroup><optgroup label="${w.fiat}">${fiatOptions('')}</optgroup></select></div>
    <button class="icon-btn swap-btn" type="button" id="cv-swap" aria-label="${w.swap}" title="${w.swap}">${icon('swap')}</button>
    <div class="field"><label for="cv-to">${w.to}</label><select id="cv-to" data-pair-select><optgroup label="${w.fiat}">${fiatOptions('USD')}</optgroup><optgroup label="${w.crypto}" data-coins>${coinOptions('')}</optgroup></select></div>
  </div>
  <div class="conv-out"><output id="cv-result" class="big-num" aria-live="polite">—</output><p id="cv-rate" class="muted small"></p></div>
</div>`;
}

function profit(lang) {
  const w = W[lang];
  return `<div class="tool-panel" data-tool="profit">
  <div class="form-grid">
    <div class="field"><label for="pf-coin">${w.coin}</label><select id="pf-coin"><option value="">${w.custom}</option><optgroup label="${w.crypto}" data-coins>${coinOptions('bitcoin')}</optgroup></select></div>
    <div class="field"><label for="pf-inv">${w.investment} <span class="cur-code" data-cur-code>USD</span></label><input id="pf-inv" type="number" inputmode="decimal" min="0" step="any" value="1000"></div>
    <div class="field"><label for="pf-buy">${w.buy_price}</label><input id="pf-buy" type="number" inputmode="decimal" min="0" step="any"></div>
    <div class="field"><label for="pf-sell">${w.sell_price}</label><div class="input-row"><input id="pf-sell" type="number" inputmode="decimal" min="0" step="any"><button type="button" class="btn btn-sm" id="pf-live">${w.use_live}</button></div></div>
    <div class="field"><label for="pf-bfee">${w.buy_fee}</label><input id="pf-bfee" type="number" inputmode="decimal" min="0" max="100" step="any" value="0.1"></div>
    <div class="field"><label for="pf-sfee">${w.sell_fee}</label><input id="pf-sfee" type="number" inputmode="decimal" min="0" max="100" step="any" value="0.1"></div>
  </div>
  <div class="result-grid" aria-live="polite">
    <div class="result"><span>${w.units}</span><strong id="pf-units">—</strong></div>
    <div class="result"><span>${w.gross}</span><strong id="pf-gross">—</strong></div>
    <div class="result"><span>${w.fees}</span><strong id="pf-fees">—</strong></div>
    <div class="result"><span>${w.breakeven}</span><strong id="pf-be">—</strong></div>
    <div class="result result-hl"><span>${w.profit}</span><strong id="pf-profit">—</strong></div>
    <div class="result result-hl"><span>${w.roi}</span><strong id="pf-roi">—</strong></div>
  </div>
</div>`;
}

function dca(lang) {
  const w = W[lang];
  const extra = [['litecoin', 'Litecoin (LTC)'], ['polkadot', 'Polkadot (DOT)'], ['avalanche-2', 'Avalanche (AVAX)'], ['tron', 'TRON (TRX)']];
  return `<div class="tool-panel" data-tool="dca">
  <form class="form-grid" id="dca-form">
    <div class="field"><label for="dca-coin">${w.coin}</label><select id="dca-coin">${coinOptions('bitcoin')}${extra.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
    <div class="field"><label for="dca-amt">${w.per_period} <span class="cur-code" data-cur-code>USD</span></label><input id="dca-amt" type="number" inputmode="decimal" min="1" step="any" value="100" required></div>
    <div class="field"><label for="dca-freq">${w.frequency}</label><select id="dca-freq"><option value="daily">${w.daily}</option><option value="weekly">${w.weekly}</option><option value="monthly" selected>${w.monthly}</option></select></div>
    <div class="field"><label for="dca-start">${w.start}</label><input id="dca-start" type="date" required></div>
    <div class="field"><label for="dca-end">${w.end}</label><input id="dca-end" type="date" required></div>
    <div class="field field-btn"><button class="btn btn-primary" type="submit">${w.calculate}</button></div>
  </form>
  <p class="muted small" id="dca-status" aria-live="polite"></p>
  <div class="result-grid" aria-live="polite">
    <div class="result"><span>${w.invested}</span><strong id="dca-inv">—</strong></div>
    <div class="result"><span>${w.accumulated}</span><strong id="dca-units">—</strong></div>
    <div class="result"><span>${w.avg_cost}</span><strong id="dca-avg">—</strong></div>
    <div class="result"><span>${w.purchases}</span><strong id="dca-n">—</strong></div>
    <div class="result result-hl"><span>${w.value_now}</span><strong id="dca-val">—</strong></div>
    <div class="result result-hl"><span>${w.roi}</span><strong id="dca-roi">—</strong></div>
  </div>
  <div class="chart-box chart-box-sm" id="dca-chart" role="img" aria-label="DCA"></div>
</div>`;
}

function fng(lang) {
  const w = W[lang];
  return `<div class="tool-panel" data-tool="fng">
  <div class="fng-layout">
    <div class="fng-gauge-wrap">
      <svg class="fng-gauge" viewBox="0 0 220 130" aria-hidden="true">
        <defs><linearGradient id="fngGrad" x1="0" x2="1"><stop offset="0" stop-color="#EF4444"/><stop offset=".25" stop-color="#F97316"/><stop offset=".5" stop-color="#EAB308"/><stop offset=".75" stop-color="#84CC16"/><stop offset="1" stop-color="#16A34A"/></linearGradient></defs>
        <path d="M20 115a90 90 0 0 1 180 0" fill="none" stroke="url(#fngGrad)" stroke-width="16" stroke-linecap="round"/>
        <g id="fng-needle" style="transform-origin:110px 115px;transform:rotate(-90deg)"><path d="M110 115 L110 38" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="115" r="8" fill="currentColor"/></g>
      </svg>
      <div class="fng-value"><strong id="fng-val">—</strong><span id="fng-label">—</span></div>
    </div>
    <div class="fng-hist">
      <div class="result"><span>${w.fng_yesterday}</span><strong id="fng-y">—</strong></div>
      <div class="result"><span>${w.fng_week}</span><strong id="fng-w">—</strong></div>
      <div class="result"><span>${w.fng_month}</span><strong id="fng-m">—</strong></div>
    </div>
  </div>
  <h3 class="panel-h">${w.fng_history}</h3>
  <div class="chart-box chart-box-sm" id="fng-chart" role="img" aria-label="${w.fng_history}"></div>
  <p class="muted small" id="fng-status" aria-live="polite"></p>
</div>`;
}

function halving(lang) {
  const w = W[lang];
  return `<div class="tool-panel" data-tool="halving">
  <p class="eyebrow">${w.halving_eta}</p>
  <p class="big-date" id="hv-date">—</p>
  <div class="countdown" aria-live="off">
    <div><strong id="hv-d">—</strong><span>${w.days}</span></div>
    <div><strong id="hv-h">—</strong><span>${w.hours}</span></div>
    <div><strong id="hv-m">—</strong><span>${w.minutes}</span></div>
    <div><strong id="hv-s">—</strong><span>${w.seconds}</span></div>
  </div>
  <div class="progress-wrap"><div class="progress-label"><span>${w.progress}</span><strong id="hv-pct">—</strong></div><div class="progress"><i id="hv-bar" style="width:0%"></i></div></div>
  <div class="result-grid">
    <div class="result"><span>${w.height}</span><strong id="hv-height">—</strong></div>
    <div class="result"><span>${w.next_halving_block}</span><strong id="hv-target">—</strong></div>
    <div class="result"><span>${w.remaining}</span><strong id="hv-left">—</strong></div>
    <div class="result"><span>${w.avg_block}</span><strong id="hv-avg">—</strong></div>
    <div class="result"><span>${w.reward_now}</span><strong id="hv-rnow">—</strong></div>
    <div class="result"><span>${w.reward_next}</span><strong id="hv-rnext">—</strong></div>
  </div>
  <p class="muted small" id="hv-status" aria-live="polite"></p>
</div>`;
}

function btcfees(lang) {
  const w = W[lang];
  const card = (id, label) => `<div class="fee-card" id="${id}"><span>${label}</span><strong data-v>—</strong><em data-u>${w.satvb}</em><small data-usd>—</small></div>`;
  return `<div class="tool-panel" data-tool="btcfees">
  <div class="fee-grid">${card('bf-fast', w.fastest)}${card('bf-half', w.half_hour)}${card('bf-hour', w.hour)}${card('bf-eco', w.economy)}</div>
  <p class="muted small">${w.typical_tx}. ${w.auto_refresh}.</p>
  <div class="result-grid">
    <div class="result"><span>${w.mempool_txs}</span><strong id="bf-count">—</strong></div>
    <div class="result"><span>${w.mempool_size}</span><strong id="bf-vsize">—</strong></div>
    <div class="result"><span>${w.height}</span><strong id="bf-height">—</strong></div>
    <div class="result"><span>${w.hashrate}</span><strong id="bf-hash">—</strong></div>
    <div class="result"><span>${w.diff_change}</span><strong id="bf-diff">—</strong></div>
    <div class="result"><span>${w.diff_eta}</span><strong id="bf-diffeta">—</strong></div>
  </div>
  <p class="muted small" id="bf-status" aria-live="polite"></p>
</div>`;
}

function gas(lang) {
  const w = W[lang];
  const card = (id, label) => `<div class="fee-card" id="${id}"><span>${label}</span><strong data-v>—</strong><em>${w.gwei}</em><small data-usd>—</small></div>`;
  const rows = [['eth_transfer', 21000], ['erc20', 65000], ['swap_tx', 180000], ['nft', 200000], ['bridge', 120000]];
  return `<div class="tool-panel" data-tool="gas">
  <div class="fee-grid">${card('gs-low', w.slow)}${card('gs-avg', w.standard)}${card('gs-high', w.fast)}<div class="fee-card fee-card-alt"><span>${w.base_fee}</span><strong id="gs-base">—</strong><em>${w.gwei}</em><small id="gs-block">—</small></div></div>
  <div class="table-wrap"><table class="data-table gas-table"><thead><tr><th scope="col">${w.action}</th><th scope="col" class="num">${w.gas_units}</th><th scope="col" class="num">${w.cost_low}</th><th scope="col" class="num">${w.cost_avg}</th><th scope="col" class="num">${w.cost_high}</th></tr></thead>
  <tbody>${rows.map(([k, g]) => `<tr data-gas="${g}"><th scope="row">${w[k]}</th><td class="num">${g.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US')}</td><td class="num" data-c="0">—</td><td class="num" data-c="1">—</td><td class="num" data-c="2">—</td></tr>`).join('')}</tbody></table></div>
  <p class="muted small" id="gs-status" aria-live="polite">${w.auto_refresh}.</p>
</div>`;
}

export const WIDGETS = { converter, profit, dca, fng, halving, btcfees, gas };
export const widgetStrings = W;
