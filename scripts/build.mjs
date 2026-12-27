// Nodari static site generator. Usage: node scripts/build.mjs
// Reads /content (one HTML fragment per page with a JSON front matter block),
// renders every page with the shared layout and writes the deployable site to /public.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOCALES, ROUTES, T, CLIENT_T } from '../src/i18n.mjs';
import { COINS, TICKER, FIATS, icon, SECTION_COLORS } from '../src/data.mjs';
import { WIDGETS } from '../src/widgets.mjs';
import { GLOSSARY } from '../src/glossary.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public');
const CONTENT = path.join(ROOT, 'content');
const STATIC = path.join(ROOT, 'static');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const SITE = String(process.env.SITE_URL || cfg.siteUrl).replace(/\/+$/, '');
const ADS = String(process.env.ADSENSE_CLIENT ?? cfg.adsense?.client ?? '').trim();
const ADS_OK = /^ca-pub-\d{10,20}$/.test(ADS);
const SLOTS = cfg.adsense?.slots || {};
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const warnings = [];
const errors = [];

// ---------- helpers ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = html => String(html).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const slugify = s => strip(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';
const abs = p => SITE + (p === '/' ? '/' : p);
const fmtDate = (iso, lang) => {
  const d = new Date(iso + 'T12:00:00Z');
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : iso;
};
const hash = file => crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}
function copyDir(src, dst) {
  for (const f of walk(src)) {
    const target = path.join(dst, path.relative(src, f));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(f, target);
  }
}
function writeOut(rel, data) {
  const target = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
}

// ---------- load content ----------
function loadPages() {
  const pages = [];
  for (const file of walk(CONTENT).filter(f => f.endsWith('.html'))) {
    const rel = path.relative(CONTENT, file).split(path.sep).join('/');
    const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    const m = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
    if (!m) { errors.push(`${rel}: missing front matter`); continue; }
    let meta;
    try { meta = JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: invalid front matter JSON (${e.message})`); continue; }
    const lang = rel.split('/')[0];
    if (!LOCALES[lang]) { errors.push(`${rel}: unknown language folder`); continue; }
    let urlPath = '/' + rel.slice(lang.length + 1).replace(/\.html$/, '').replace(/(^|\/)index$/, '');
    urlPath = urlPath.replace(/\/$/, '');
    if (lang !== 'en') urlPath = '/' + lang + (urlPath === '' ? '' : urlPath);
    if (urlPath === '') urlPath = '/';
    pages.push({ ...meta, lang, path: urlPath, file: rel, body: raw.slice(m[0].length) });
  }
  return pages;
}

const pages = loadPages();
const byPath = new Map(pages.map(p => [p.path, p]));

// Alternate-language pairs (declared on either side, applied to both).
for (const p of pages) {
  if (!p.alt) continue;
  const other = byPath.get(p.alt);
  if (!other) { errors.push(`${p.file}: alt "${p.alt}" does not exist`); delete p.alt; continue; }
  other.alt = other.alt || p.path;
  if (other.alt !== p.path) errors.push(`${p.file}: alt mismatch with ${other.file}`);
}

// ---------- body processing ----------
const OWNER = cfg.owner || {};
const HAS_OWNER = Boolean(String(OWNER.name || '').trim());
const HAS_ADDRESS = Boolean(String(OWNER.address || '').trim());
const HAS_TAXID = Boolean(String(OWNER.taxId || '').trim());
function fillTokens(body, lang = 'en') {
  return body
    .replace(/<!--owner-->([\s\S]*?)<!--\/owner-->/g, (_, x) => (HAS_OWNER ? x : ''))
    .replace(/<!--noowner-->([\s\S]*?)<!--\/noowner-->/g, (_, x) => (HAS_OWNER ? '' : x))
    .replace(/<!--taxid-->([\s\S]*?)<!--\/taxid-->/g, (_, x) => (HAS_TAXID ? x : ''))
    .replace(/\{\{email\}\}/g, esc(cfg.contactEmail))
    .replace(/\{\{owner\.name\}\}/g, esc(OWNER.name))
    .replace(/\{\{owner\.taxId\}\}/g, esc(OWNER.taxId))
    .replace(/\{\{owner\.address\}\}, /g, HAS_ADDRESS ? esc(OWNER.address) + ', ' : '')
    .replace(/\{\{owner\.address\}\}/g, esc(OWNER.address))
    .replace(/\{\{owner\.country\}\}/g, esc(lang === 'es' ? (OWNER.countryEs || 'España') : (OWNER.country || 'Spain')))
    .replace(/\{\{domain\}\}/g, esc(SITE.replace(/^https?:\/\//, '')))
    .replace(/\{\{site\}\}/g, esc(SITE));
}

function processBody(page) {
  let body = fillTokens(page.body, page.lang);
  const ids = new Set();
  const toc = [];
  body = body.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (all, lvl, attrs, inner) => {
    let id = (attrs.match(/\sid="([^"]+)"/) || [])[1];
    if (!id) {
      id = slugify(inner);
      let n = 2; const base = id;
      while (ids.has(id)) id = `${base}-${n++}`;
      attrs += ` id="${id}"`;
    }
    ids.add(id);
    if (lvl === '2') toc.push({ id, text: strip(inner) });
    return `<h${lvl}${attrs}>${inner}</h${lvl}>`;
  });
  // External links open in a new tab and never pass referrer data or authority.
  body = body.replace(/<a\s+([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (all, pre, href, post) => {
    const attrs = pre + post;
    if (href.startsWith(SITE)) return all;
    const add = [];
    if (!/target=/.test(attrs)) add.push('target="_blank"');
    if (!/rel=/.test(attrs)) add.push('rel="noopener noreferrer"');
    return `<a ${pre}href="${href}"${post}${add.length ? ' ' + add.join(' ') : ''}>`;
  });
  // Tables scroll horizontally on small screens.
  body = body.replace(/<table(?![^>]*data-table)([^>]*)>/g, '<div class="table-wrap"><table class="prose-table"$1>').replace(/<\/table>/g, '</table></div>');
  const words = strip(body).split(' ').filter(Boolean).length;
  return { body, toc, words, minutes: Math.max(2, Math.round(words / 225)) };
}

// ---------- ad units ----------
function adSlot(kind, page) {
  if (!ADS_OK || page.noAds) return '';
  const slot = String(SLOTS[kind] || '').trim();
  if (!/^\d{6,20}$/.test(slot)) return '';
  const inArticle = kind === 'inArticle';
  return `<div class="ad-slot ad-${kind}"><span class="ad-label">${T[page.lang].ad_label}</span><ins class="adsbygoogle" style="display:block${inArticle ? ';text-align:center' : ''}" data-ad-client="${ADS}" data-ad-slot="${slot}"${inArticle ? ' data-ad-layout="in-article" data-ad-format="fluid"' : ' data-ad-format="auto" data-full-width-responsive="true"'}></ins></div>`;
}
function withInArticleAd(body, page) {
  const ad = adSlot('inArticle', page);
  if (!ad) return body;
  let count = 0;
  return body.replace(/<h2[\s>]/g, m => (++count === 3 ? ad + m : m));
}

// ---------- covers (generated SVG artwork) ----------
function coverSvg(page) {
  const coin = page.coin && COINS.find(c => c.key === page.coin);
  const [c1, c2] = coin ? [coin.color, '#0B1020'] : (SECTION_COLORS[page.section] || SECTION_COLORS.learn);
  const seed = parseInt(crypto.createHash('md5').update(page.path).digest('hex').slice(0, 8), 16);
  let r = seed; const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  let y = 420; const pts = [];
  for (let i = 0; i <= 24; i++) { y = Math.max(140, Math.min(560, y + (rnd() - 0.48) * 70)); pts.push(`${i * 50},${y.toFixed(0)}`); }
  const ic = icon(page.icon || 'book', '').replace('<svg class=""', '<svg x="760" y="150" width="330" height="330"').replace('stroke="currentColor"', 'stroke="#fff"').replace('stroke-width="1.8"', 'stroke-width="1.2"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#fff" stroke-opacity=".08"/></pattern></defs><rect width="1200" height="630" fill="url(#b)"/><rect width="1200" height="630" fill="url(#g)"/><circle cx="925" cy="315" r="250" fill="#fff" fill-opacity=".07"/><circle cx="925" cy="315" r="190" fill="#fff" fill-opacity=".06"/><polygon points="0,630 ${pts.join(' ')} 1200,630" fill="url(#f)"/><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round"/>${ic}</svg>`;
}
const coverPath = page => `/img/covers/${page.lang}${page.path === '/' ? '/home' : page.path.replace(/^\/es/, '')}.svg`;

// ---------- shared chrome ----------
const LOGO = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3461FF"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg)"/><path d="M9.5 22.5V9.5l13 13V9.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="9.5" r="2.4" fill="#fff"/><circle cx="22.5" cy="22.5" r="2.4" fill="#fff"/></svg>`;

const coinUrl = (lang, cg) => { const c = COINS.find(x => x.cg === cg); return c ? (lang === 'es' ? c.es : c.en) : null; };

function langSwitch(page) {
  const other = page.lang === 'en' ? 'es' : 'en';
  const href = page.alt || LOCALES[other].home;
  return `<a class="lang-link" href="${href}" hreflang="${other}" lang="${other}" title="${LOCALES[other].name}">${LOCALES[other].short}</a>`;
}

function header(page) {
  const t = T[page.lang], r = ROUTES[page.lang];
  const nav = [['markets', t.nav_markets], ['coins', t.nav_coins], ['tools', t.nav_tools], ['learn', t.nav_learn], ['glossary', t.nav_glossary]];
  const current = key => (page.path === r[key] || (page.section === key && key !== 'markets')) ? ' aria-current="page"' : '';
  const ticker = TICKER.map(sym => {
    const c = COINS.find(x => x.sym === sym);
    const href = c ? coinUrl(page.lang, c.cg) || r.markets : r.markets;
    return `<a class="tk" href="${href}" data-sym="${sym}"><b>${sym}</b><span data-p>—</span><em data-c></em></a>`;
  }).join('');
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="site-header">
  <div class="container hdr">
    <a class="logo" href="${r.home}" aria-label="Nodari — ${esc(t.home)}">${LOGO}<span>Nodari</span></a>
    <nav class="main-nav" id="main-nav" aria-label="Main">${nav.map(([k, l]) => `<a href="${r[k]}"${current(k)}>${l}</a>`).join('')}</nav>
    <div class="hdr-tools">
      <div class="search" data-search>
        <label class="sr-only" for="q">${t.search_label}</label>
        <span class="search-ic">${icon('search')}</span>
        <input id="q" type="search" placeholder="${t.search_ph}" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="q-results" aria-autocomplete="list">
        <div class="search-results" id="q-results" role="listbox" hidden></div>
      </div>
      <label class="sr-only" for="cur">${t.currency}</label>
      <select id="cur" class="cur-select" data-currency>${FIATS.map(f => `<option value="${f}">${f}</option>`).join('')}</select>
      ${langSwitch(page)}
      <button class="icon-btn" type="button" data-theme-toggle aria-label="${t.theme}" title="${t.theme}"><span class="i-sun">${icon('sun')}</span><span class="i-moon">${icon('moon')}</span></button>
      <button class="icon-btn menu-btn" type="button" data-menu aria-expanded="false" aria-controls="main-nav" aria-label="${t.menu}">${icon('menu')}</button>
    </div>
  </div>
  <div class="ticker" aria-label="Live prices"><div class="ticker-track" data-ticker>${ticker}</div></div>
</header>`;
}

function footer(page) {
  const t = T[page.lang], r = ROUTES[page.lang], lang = page.lang;
  const toolLinks = pages.filter(p => p.lang === lang && p.layout === 'tool').sort((a, b) => (a.order || 99) - (b.order || 99)).slice(0, 7);
  const learnLinks = pages.filter(p => p.lang === lang && p.layout === 'article' && p.section === 'learn').sort((a, b) => (a.order || 99) - (b.order || 99)).slice(0, 7);
  const link = (href, label) => `<a href="${href}">${esc(label)}</a>`;
  return `<footer class="site-footer">
  <div class="container">
    <div class="ft-grid">
      <div class="ft-brand"><a class="logo" href="${r.home}">${LOGO}<span>Nodari</span></a><p>${t.footer_about}</p></div>
      <div><h2>${t.footer_markets}</h2>${link(r.markets, t.nav_markets)}${link(r.coins, t.all_coins)}${toolLinks.map(p => link(p.path, p.nav || p.h1 || p.title)).join('')}</div>
      <div><h2>${t.footer_learn}</h2>${learnLinks.map(p => link(p.path, p.nav || p.h1 || p.title)).join('')}${link(r.learn, t.all_guides)}${link(r.glossary, t.nav_glossary)}</div>
      <div><h2>${t.footer_company}</h2>${link(r.about, t.about)}${link(r.editorial, t.editorial)}${link(r.contact, t.contact)}<h2 class="ft-h2b">${t.footer_legal}</h2>${link(r.privacy, t.privacy)}${link(r.cookies, t.cookies)}${link(r.terms, t.terms)}${link(r.disclaimer, t.disclaimer)}${link(r.legal, t.legal)}<button type="button" class="link-btn" data-privacy-settings>${t.privacy_settings}</button></div>
    </div>
    <div class="ft-legal"><p>${t.risk_footer}</p><p>${t.data_sources} <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">Powered by CoinGecko</a>.</p><p>© ${new Date().getFullYear()} Nodari. ${t.rights}</p></div>
  </div>
</footer>`;
}

function breadcrumbs(page) {
  const t = T[page.lang], r = ROUTES[page.lang];
  const trail = [[r.home, t.home]];
  const hubKey = { learn: 'learn', coins: 'coins', tools: 'tools' }[page.section];
  if (hubKey && page.path !== r[hubKey]) { const hub = byPath.get(r[hubKey]); trail.push([r[hubKey], hub ? (hub.nav || hub.h1 || hub.title) : hubKey]); }
  trail.push([page.path, page.nav || page.h1 || page.title]);
  page._crumbs = trail;
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${trail.map(([href, label], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ol></nav>`;
}

function riskBox(lang) {
  const t = T[lang];
  return `<aside class="risk-box" role="note">${icon('alert')}<div><strong>${t.risk_box_title}</strong><p>${t.risk_box} <a href="${ROUTES[lang].disclaimer}">${t.disclaimer} →</a></p></div></aside>`;
}

function cardFor(p, cta) {
  return `<a class="card card-link" href="${p.path}"><img class="card-cover" src="${coverPath(p)}" width="1200" height="630" alt="" loading="lazy" decoding="async"><div class="card-body"><span class="card-kicker">${icon(p.icon || 'book')}${esc(p.kicker || '')}</span><h3>${esc(p.nav || p.h1 || p.title)}</h3><p>${esc(p.card || p.description)}</p><span class="card-cta">${cta} →</span></div></a>`;
}

function chartCard(lang, coin, opts = {}) {
  const t = T[lang];
  const ranges = ['1D', '7D', '1M', '3M', '1Y', '5Y'];
  const sw = opts.switcher ? `<div class="chips" role="group" aria-label="${t.coin}">${opts.switcher.map((c, i) => `<button type="button" class="chip" data-switch-cg="${c.cg}" data-switch-sym="${c.sym}" data-switch-name="${esc(c.name)}" aria-pressed="${i === 0}">${c.sym}</button>`).join('')}</div>` : '';
  return `<div class="card chart-card" data-chart-card data-cg="${coin.cg}" data-sym="${coin.sym}" data-name="${esc(coin.name)}">
  <div class="chart-head">
    <div class="chart-title">${opts.title ? `<h2 class="h-card">${esc(opts.title)}</h2>` : ''}<div class="chart-quote"><span class="live-dot" title="${t.live}"></span><strong data-cc-name>${esc(coin.name)}</strong><span class="num" data-cc-price>—</span><span class="chg" data-cc-chg></span></div></div>
    <div class="chart-ctrls"><div class="seg" role="group" aria-label="Range">${ranges.map(r => `<button type="button" data-range="${r}" aria-pressed="${r === (opts.range || '1D')}">${r}</button>`).join('')}</div><div class="seg" role="group" aria-label="Type"><button type="button" data-type="area" aria-pressed="true">${t.chart_line}</button><button type="button" data-type="candle" aria-pressed="false">${t.chart_candles}</button></div></div>
  </div>
  ${sw}
  <div class="chart-box" data-chart role="img" aria-label="${esc(coin.name)} ${t.price}"><div class="chart-skeleton"></div></div>
  <p class="chart-foot" data-chart-status>${t.loading}</p>
</div>`;
}

function marketTable(lang, limit, opts = {}) {
  const t = T[lang];
  const rows = Array.from({ length: Math.min(limit, 12) }, () => `<tr class="sk"><td colspan="9"><span class="sk-line"></span></td></tr>`).join('');
  return `<div class="table-wrap"><table class="data-table market-table" data-market-table data-limit="${limit}"${opts.sortable ? ' data-sortable' : ''}>
<thead><tr><th scope="col" class="c-rank" data-sort="rank">#</th><th scope="col" class="c-coin" data-sort="name">${t.coin}</th><th scope="col" class="num" data-sort="price">${t.price}</th><th scope="col" class="num c-1h" data-sort="ch1h">${t.change_1h}</th><th scope="col" class="num" data-sort="ch24h">${t.change_24h}</th><th scope="col" class="num c-7d" data-sort="ch7d">${t.change_7d}</th><th scope="col" class="num c-mcap" data-sort="mcap">${t.market_cap}</th><th scope="col" class="num c-vol" data-sort="vol">${t.volume_24h}</th><th scope="col" class="c-spark">${t.last_7d}</th></tr></thead>
<tbody>${rows}</tbody></table></div><p class="table-status muted small" data-market-status aria-live="polite"></p>`;
}

// ---------- layouts ----------
function mainHome(page, pb) {
  const t = T[page.lang], r = ROUTES[page.lang], lang = page.lang;
  const tools = pages.filter(p => p.lang === lang && p.layout === 'tool').sort((a, b) => (a.order || 99) - (b.order || 99));
  const guides = pages.filter(p => p.lang === lang && p.layout === 'article' && p.featured).sort((a, b) => (a.order || 99) - (b.order || 99)).slice(0, 6);
  const sw = COINS.slice(0, 4);
  return `<section class="hero"><div class="container">
  <h1>${esc(page.h1 || t.home_h1)}</h1>
  <p class="lead">${esc(page.lead || t.home_lead)}</p>
  <div class="global-stats" data-global>
    <div class="gs"><span>${t.total_mcap}</span><strong data-g="mcap">—</strong><em data-g="mcapch"></em></div>
    <div class="gs"><span>${t.total_vol}</span><strong data-g="vol">—</strong></div>
    <div class="gs"><span>${t.btc_dom}</span><strong data-g="btcd">—</strong></div>
    <div class="gs"><span>${t.eth_dom}</span><strong data-g="ethd">—</strong></div>
    <a class="gs gs-link" href="${tools.find(p => p.tool === 'fng')?.path || r.tools}"><span>${t.fear_greed}</span><strong data-g="fng">—</strong><em data-g="fngl"></em></a>
  </div>
</div></section>
<div class="container home-grid">
  <section class="card table-card" aria-labelledby="h-top">
    <div class="card-h"><h2 id="h-top" class="h-card">${t.top_coins}</h2><a class="more" href="${r.markets}">${t.view_all} →</a></div>
    ${marketTable(lang, 15)}
  </section>
  <div class="home-side">
    ${chartCard(lang, COINS[0], { switcher: sw, title: t.featured_chart })}
    <section class="card"><h2 class="h-card">${t.gainers}</h2><ol class="movers" data-movers="gainers"></ol><h2 class="h-card mt">${t.losers}</h2><ol class="movers" data-movers="losers"></ol></section>
    <section class="card"><h2 class="h-card">${t.trending}</h2><ol class="movers" data-trending></ol></section>
  </div>
</div>
${adSlot('afterContent', page) ? `<div class="container">${adSlot('afterContent', page)}</div>` : ''}
<section class="section"><div class="container">
  <div class="section-h"><h2>${t.home_tools_h}</h2><p>${t.home_tools_p}</p></div>
  <div class="tool-grid">${tools.map(p => `<a class="tool-card" href="${p.path}">${icon(p.icon || 'calculator')}<strong>${esc(p.nav || p.h1)}</strong><span>${esc(p.card || p.description)}</span></a>`).join('')}</div>
</div></section>
<section class="section section-alt"><div class="container">
  <div class="section-h"><h2>${t.home_learn_h}</h2><p>${t.home_learn_p}</p><a class="more" href="${r.learn}">${t.all_guides} →</a></div>
  <div class="card-grid">${guides.map(p => cardFor(p, t.read_guide)).join('')}</div>
</div></section>
<section class="section"><div class="container">
  <div class="section-h"><h2>${t.home_trust_h}</h2></div>
  <div class="trust-grid">
    <div class="trust">${icon('chart')}<h3>${t.home_trust_1t}</h3><p>${t.home_trust_1}</p></div>
    <div class="trust">${icon('shield')}<h3>${t.home_trust_2t}</h3><p>${t.home_trust_2} <a href="${r.editorial}">${t.editorial} →</a></p></div>
    <div class="trust">${icon('book')}<h3>${t.home_trust_3t}</h3><p>${t.home_trust_3} <a href="${r.about}">${t.about} →</a></p></div>
  </div>
  ${pb.body.trim() ? `<div class="prose home-prose">${pb.body}</div>` : ''}
</div></section>`;
}

function mainMarkets(page, pb) {
  const t = T[page.lang];
  return `<div class="container">${breadcrumbs(page)}
<header class="page-head"><h1>${esc(page.h1)}</h1><p class="lead">${esc(page.lead || page.description)}</p></header>
<div class="global-stats compact" data-global>
  <div class="gs"><span>${t.total_mcap}</span><strong data-g="mcap">—</strong><em data-g="mcapch"></em></div>
  <div class="gs"><span>${t.total_vol}</span><strong data-g="vol">—</strong></div>
  <div class="gs"><span>${t.btc_dom}</span><strong data-g="btcd">—</strong></div>
  <div class="gs"><span>${t.fear_greed}</span><strong data-g="fng">—</strong><em data-g="fngl"></em></div>
</div>
<section class="card table-card">
  <div class="table-tools"><div class="seg" role="group" aria-label="View"><button type="button" data-view="all" aria-pressed="true">Top 100</button><button type="button" data-view="gainers" aria-pressed="false">${t.gainers.replace(/ \(24 ?h\)/, '')}</button><button type="button" data-view="losers" aria-pressed="false">${t.losers.replace(/ \(24 ?h\)/, '')}</button></div>
  <label class="filter"><span class="sr-only">${t.filter_ph}</span>${icon('search')}<input type="search" data-market-filter placeholder="${t.filter_ph}" autocomplete="off"></label></div>
  ${marketTable(page.lang, 100, { sortable: true })}
</section>
${adSlot('afterContent', page)}
<div class="prose prose-wide">${pb.body}</div>
${riskBox(page.lang)}
</div>
<dialog class="modal" data-quickview><div class="modal-inner"><button type="button" class="icon-btn modal-x" data-close aria-label="${t.close}">${icon('x')}</button><div data-qv-body></div></div></dialog>`;
}

function statBlock(lang) {
  const t = T[lang];
  const s = (k, label) => `<div class="stat"><span>${label}</span><strong data-f="${k}">—</strong></div>`;
  return `<div class="stat-grid">${s('mcap', t.market_cap)}${s('vol', t.volume_24h)}${s('circ', t.circulating)}${s('max', t.max_supply)}${s('fdv', t.fdv)}<div class="stat"><span>${t.ath}</span><strong data-f="ath">—</strong><em data-f="athchg"></em></div>${s('ch1h', t.change_1h)}${s('ch7d', t.change_7d)}</div>`;
}

function mainCoin(page, pb) {
  const t = T[page.lang], lang = page.lang;
  const coin = COINS.find(c => c.key === page.coin);
  if (!coin) { errors.push(`${page.file}: unknown coin "${page.coin}"`); return ''; }
  const others = COINS.filter(c => c.key !== coin.key && (lang === 'en' ? c.en : c.es));
  const tools = pages.filter(p => p.lang === lang && p.layout === 'tool' && ['converter', 'profit', 'dca'].includes(p.tool)).sort((a, b) => (a.order || 99) - (b.order || 99));
  return `<div class="container">${breadcrumbs(page)}
<section class="coin-hero" data-coin-page data-cg="${coin.cg}" data-sym="${coin.sym}">
  <div class="coin-id"><img class="coin-logo" src="${coin.img}" width="48" height="48" alt="${esc(coin.name)} logo" decoding="async"><div><h1>${esc(page.h1)}</h1><p class="coin-sub"><span class="badge">${t.rank} #<b data-f="rank">—</b></span><span class="badge badge-soft">${coin.sym}</span></p></div></div>
  <div class="coin-quote"><strong class="coin-price" data-f="price">—</strong><span class="chg chg-lg" data-f="ch24h"></span>
    <div class="range24"><span class="muted small">${t.range_24h}</span><div class="range-bar"><i data-f="rangepos"></i></div><div class="range-vals small"><span>${t.low} <b data-f="low">—</b></span><span>${t.high} <b data-f="high">—</b></span></div></div>
  </div>
</section>
<div class="coin-layout">
  <div class="coin-main">
    ${chartCard(lang, coin, { range: '7D' })}
    ${statBlock(lang)}
    <div class="card mini-conv" data-mini-conv data-cg="${coin.cg}" data-sym="${coin.sym}"><h2 class="h-card">${t.convert_title}: ${coin.sym}</h2><div class="mini-conv-row"><label class="field"><span>${coin.sym}</span><input type="number" inputmode="decimal" min="0" step="any" value="1" data-mc-coin></label><span class="eq">=</span><label class="field"><span data-cur-code>USD</span><input type="number" inputmode="decimal" min="0" step="any" data-mc-fiat></label></div></div>
    ${adSlot('afterContent', page)}
    <article class="prose">${withInArticleAd(pb.body, page)}</article>
    ${riskBox(lang)}
  </div>
  <aside class="coin-side">
    ${pb.toc.length > 2 ? `<nav class="card toc" aria-label="${t.on_this_page}"><h2 class="h-card">${t.on_this_page}</h2><ol>${pb.toc.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>` : ''}
    <section class="card"><h2 class="h-card">${t.related_coins}</h2><ul class="coin-list">${others.map(c => `<li><a href="${lang === 'en' ? c.en : c.es}" data-live-row data-sym="${c.sym}" data-cg="${c.cg}"><img src="${c.img}" width="24" height="24" alt="" loading="lazy"><span>${esc(c.name)}</span><b data-p>—</b><em data-c></em></a></li>`).join('')}</ul></section>
    <section class="card"><h2 class="h-card">${t.related_tools}</h2><ul class="link-list">${tools.map(p => `<li><a href="${p.path}">${icon(p.icon || 'calculator')}${esc(p.nav || p.h1)}</a></li>`).join('')}</ul></section>
    ${adSlot('sidebar', page)}
  </aside>
</div></div>`;
}

function articleMeta(page, pb) {
  const t = T[page.lang];
  const author = page.lang === 'es' ? (cfg.author.nameEs || cfg.author.name) : cfg.author.name;
  return `<p class="meta"><span>${t.by} <a href="${ROUTES[page.lang].about}">${esc(author)}</a></span><span>${t.updated} <time datetime="${page.updated}">${fmtDate(page.updated, page.lang)}</time></span><span>${pb.minutes} ${t.min_read}</span></p>`;
}

function relatedFor(page) {
  const lang = page.lang;
  const explicit = (page.related || []).map(p => byPath.get(p)).filter(Boolean);
  const same = pages.filter(p => p.lang === lang && p.layout === page.layout && p.section === page.section && p.path !== page.path && !explicit.includes(p)).sort((a, b) => (a.order || 99) - (b.order || 99));
  return [...explicit, ...same].slice(0, 3);
}

function mainArticle(page, pb) {
  const t = T[page.lang];
  const rel = relatedFor(page);
  return `<div class="container">${breadcrumbs(page)}
<header class="article-head">
  ${page.kicker ? `<p class="eyebrow">${esc(page.kicker)}</p>` : ''}
  <h1>${esc(page.h1 || page.title)}</h1>
  <p class="lead">${esc(page.lead || page.description)}</p>
  ${articleMeta(page, pb)}
</header>
<div class="article-layout">
  <article class="prose">
    <img class="cover" src="${coverPath(page)}" width="1200" height="630" alt="" decoding="async" fetchpriority="high">
    ${withInArticleAd(pb.body, page)}
    ${riskBox(page.lang)}
  </article>
  <aside class="article-side">
    ${pb.toc.length > 2 ? `<nav class="card toc" aria-label="${t.on_this_page}"><h2 class="h-card">${t.on_this_page}</h2><ol>${pb.toc.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>` : ''}
    <section class="card live-mini"><h2 class="h-card">${t.nav_markets}</h2><ul class="coin-list">${COINS.slice(0, 5).map(c => `<li><a href="${(page.lang === 'en' ? c.en : c.es) || ROUTES[page.lang].markets}" data-live-row data-sym="${c.sym}" data-cg="${c.cg}"><img src="${c.img}" width="24" height="24" alt="" loading="lazy"><span>${esc(c.name)}</span><b data-p>—</b><em data-c></em></a></li>`).join('')}</ul></section>
    ${adSlot('sidebar', page)}
  </aside>
</div>
${adSlot('afterContent', page)}
${rel.length ? `<section class="related"><h2>${t.related}</h2><div class="card-grid">${rel.map(p => cardFor(p, p.layout === 'tool' ? t.open_tool : t.read_guide)).join('')}</div></section>` : ''}
</div>`;
}

function mainTool(page, pb) {
  const t = T[page.lang];
  const widget = WIDGETS[page.tool];
  if (!widget) errors.push(`${page.file}: unknown tool "${page.tool}"`);
  const others = pages.filter(p => p.lang === page.lang && p.layout === 'tool' && p.path !== page.path).sort((a, b) => (a.order || 99) - (b.order || 99));
  return `<div class="container">${breadcrumbs(page)}
<header class="page-head"><h1>${esc(page.h1)}</h1><p class="lead">${esc(page.lead || page.description)}</p></header>
<section class="card tool-card-main">${widget ? widget(page.lang) : ''}</section>
${adSlot('afterContent', page)}
<div class="article-layout">
  <article class="prose">${articleMeta(page, pb)}${withInArticleAd(pb.body, page)}${riskBox(page.lang)}</article>
  <aside class="article-side">
    <section class="card"><h2 class="h-card">${t.related_tools}</h2><ul class="link-list">${others.map(p => `<li><a href="${p.path}">${icon(p.icon || 'calculator')}${esc(p.nav || p.h1)}</a></li>`).join('')}</ul></section>
    ${adSlot('sidebar', page)}
  </aside>
</div></div>`;
}

function mainHub(page, pb) {
  const t = T[page.lang], lang = page.lang;
  let grid = '';
  if (page.hub === 'coins') {
    grid = `<div class="coin-cards">${COINS.filter(c => lang === 'en' ? c.en : c.es).map(c => `<a class="card coin-card" href="${lang === 'en' ? c.en : c.es}" data-live-row data-sym="${c.sym}" data-cg="${c.cg}"><div class="coin-card-top"><img src="${c.img}" width="36" height="36" alt="" loading="lazy"><div><strong>${esc(c.name)}</strong><span>${c.sym}</span></div></div><b class="num" data-p>—</b><em data-c></em><span class="card-cta">${t.see_price} →</span></a>`).join('')}</div><p class="center"><a class="btn" href="${ROUTES[lang].markets}">${t.view_all} →</a></p>`;
  } else {
    const kids = pages.filter(p => p.lang === lang && p.section === page.hub && p.path !== page.path && p.layout !== 'hub').sort((a, b) => (a.order || 99) - (b.order || 99));
    grid = `<div class="card-grid">${kids.map(p => cardFor(p, p.layout === 'tool' ? t.open_tool : t.read_guide)).join('')}</div>`;
  }
  return `<div class="container">${breadcrumbs(page)}
<header class="page-head"><h1>${esc(page.h1)}</h1><p class="lead">${esc(page.lead || page.description)}</p></header>
${grid}
${pb.body.trim() ? `<div class="prose prose-wide hub-prose">${pb.body}</div>` : ''}
</div>`;
}

function mainPage(page, pb) {
  return `<div class="container narrow">${breadcrumbs(page)}
<header class="page-head"><h1>${esc(page.h1 || page.title)}</h1>${page.lead ? `<p class="lead">${esc(page.lead)}</p>` : ''}<p class="meta"><span>${T[page.lang].updated} <time datetime="${page.updated}">${fmtDate(page.updated, page.lang)}</time></span></p></header>
<div class="prose">${pb.body}</div></div>`;
}

function mainGlossary(page, pb) {
  const t = T[page.lang], lang = page.lang;
  const terms = GLOSSARY.map(g => ({ term: g[lang].term, def: g[lang].def, id: slugify(g[lang].term), link: g.link?.[lang] })).sort((a, b) => a.term.localeCompare(b.term, lang));
  const letters = [...new Set(terms.map(x => x.term[0].toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')))];
  page._terms = terms;
  return `<div class="container narrow">${breadcrumbs(page)}
<header class="page-head"><h1>${esc(page.h1)}</h1><p class="lead">${esc(page.lead || page.description)}</p></header>
<nav class="letters" aria-label="${t.glossary_jump}">${letters.map(l => `<a href="#letter-${l}">${l}</a>`).join('')}</nav>
${pb.body.trim() ? `<div class="prose">${pb.body}</div>` : ''}
${adSlot('afterContent', page)}
<div class="glossary">${letters.map(l => `<section id="letter-${l}"><h2>${l}</h2><dl>${terms.filter(x => x.term[0].toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === l).map(x => `<div class="term" id="${x.id}"><dt>${esc(x.term)}</dt><dd>${x.def}${x.link && byPath.get(x.link) ? ` <a href="${x.link}">${esc(byPath.get(x.link).nav || byPath.get(x.link).h1)} →</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
${riskBox(lang)}
</div>`;
}

function mainNotFound(page) {
  const t = T[page.lang], r = ROUTES[page.lang];
  return `<div class="container narrow nf"><p class="nf-code">404</p><h1>${t.notfound_h}</h1><p class="lead">${t.notfound_p}</p><p class="nf-links"><a class="btn btn-primary" href="${r.home}">${t.home}</a><a class="btn" href="${r.markets}">${t.nav_markets}</a><a class="btn" href="${r.tools}">${t.nav_tools}</a><a class="btn" href="${r.learn}">${t.nav_learn}</a></p></div>`;
}

const LAYOUTS = { home: mainHome, markets: mainMarkets, coin: mainCoin, article: mainArticle, tool: mainTool, hub: mainHub, page: mainPage, glossary: mainGlossary, notfound: mainNotFound };

// ---------- structured data ----------
function jsonLd(page, pb) {
  const org = { '@type': 'Organization', '@id': SITE + '/#org', name: cfg.siteName, url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/img/icon-512.png', width: 512, height: 512 } };
  const site = { '@type': 'WebSite', '@id': SITE + '/#website', name: cfg.siteName, url: SITE + '/', inLanguage: ['en', 'es'], publisher: { '@id': SITE + '/#org' } };
  const graph = [org, site];
  if (page._crumbs && page._crumbs.length > 1) {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: page._crumbs.map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(href) })) });
  }
  const author = cfg.author?.name ? { '@type': cfg.author.name.includes('Team') || cfg.author.name.includes('Equipo') ? 'Organization' : 'Person', name: page.lang === 'es' ? (cfg.author.nameEs || cfg.author.name) : cfg.author.name, url: abs(ROUTES[page.lang].about) } : { '@id': SITE + '/#org' };
  if (['article', 'coin'].includes(page.layout)) {
    graph.push({ '@type': 'Article', headline: (page.h1 || page.title).slice(0, 110), description: page.description, inLanguage: page.lang, datePublished: page.published || page.updated, dateModified: page.updated, author, publisher: { '@id': SITE + '/#org' }, image: abs(`/img/og-${page.lang}.png`), mainEntityOfPage: abs(page.path), wordCount: pb.words });
  } else if (page.layout === 'tool') {
    graph.push({ '@type': 'WebApplication', name: page.h1, description: page.description, url: abs(page.path), applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: page.lang, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': SITE + '/#org' } });
  } else if (page.layout === 'glossary' && page._terms) {
    graph.push({ '@type': 'DefinedTermSet', name: page.h1, url: abs(page.path), inLanguage: page.lang, hasDefinedTerm: page._terms.map(x => ({ '@type': 'DefinedTerm', name: x.term, description: strip(x.def), url: abs(page.path) + '#' + x.id })) });
  } else if (page.layout !== 'notfound') {
    graph.push({ '@type': page.path.includes('about') || page.path.includes('sobre') ? 'AboutPage' : page.path.includes('contact') ? 'ContactPage' : 'WebPage', name: page.h1 || page.title, description: page.description, url: abs(page.path), inLanguage: page.lang, isPartOf: { '@id': SITE + '/#website' } });
  }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

// ---------- full document ----------
let ASSET_V = {};
function documentFor(page) {
  const lang = page.lang, t = T[lang];
  const pb = processBody(page);
  page._pb = pb;
  const main = (LAYOUTS[page.layout] || mainPage)(page, pb);
  const isIndexable = !page.noindex && page.layout !== 'notfound';
  const canonical = abs(page.path);
  const alternates = page.alt ? [[lang, page.path], [lang === 'en' ? 'es' : 'en', page.alt]] : [];
  const enPath = lang === 'en' ? page.path : page.alt;
  const fullTitle = page.layout === 'home' ? page.title : `${page.title} | Nodari`;
  // The AdSense tag also delivers Google's consent message (CMP), so it loads on every real page:
  // that keeps "Privacy settings" working everywhere. noAds only suppresses our manual ad units.
  const showAds = ADS_OK && page.layout !== 'notfound';
  const needsChart = ['home', 'markets', 'coin'].includes(page.layout) || ['dca', 'fng'].includes(page.tool);
  const needsTools = page.layout === 'tool' || page.layout === 'coin' || page.contactForm;
  const clientCfg = {
    lang, home: ROUTES[lang].home, markets: ROUTES[lang].markets, alt: page.alt || null,
    coinPages: Object.fromEntries(COINS.filter(c => lang === 'en' ? c.en : c.es).map(c => [c.cg, lang === 'en' ? c.en : c.es])),
    t: CLIENT_T[lang], email: cfg.contactEmail, ads: showAds && Object.values(SLOTS).some(Boolean)
  };
  return `<!doctype html>
<html lang="${lang}" data-layout="${page.layout}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(page.description)}">
${isIndexable ? `<link rel="canonical" href="${canonical}">` : ''}
<meta name="robots" content="${isIndexable ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'}">
${alternates.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${abs(p)}">`).join('\n')}
${alternates.length && enPath ? `<link rel="alternate" hreflang="x-default" href="${abs(enPath)}">` : ''}
<meta property="og:type" content="${['article', 'coin'].includes(page.layout) ? 'article' : 'website'}">
<meta property="og:site_name" content="Nodari">
<meta property="og:locale" content="${LOCALES[lang].ogLocale}">
<meta property="og:title" content="${esc(page.h1 || page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${abs(`/img/og-${lang}.png`)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.h1 || page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${abs(`/img/og-${lang}.png`)}">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0b0f19">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/img/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://coin-images.coingecko.com">
<script>(function(){try{var t=localStorage.getItem('nd-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}})();</script>
<link rel="stylesheet" href="/css/site.css?v=${ASSET_V.css}">
${ADS_OK ? `<meta name="google-adsense-account" content="${ADS}">` : ''}
${showAds ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>` : ''}
${jsonLd(page, pb)}
</head>
<body>
${header(page)}
<main id="main">
${main}
</main>
${footer(page)}
<script>window.ND=${JSON.stringify(clientCfg).replace(/</g, '\\u003c')};</script>
<script src="/js/app.js?v=${ASSET_V.app}" defer></script>
${needsChart ? `<script src="/js/chart.js?v=${ASSET_V.chart}" defer></script>` : ''}
${needsTools ? `<script src="/js/tools.js?v=${ASSET_V.tools}" defer></script>` : ''}
</body>
</html>
`;
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(STATIC, OUT);
ASSET_V = { css: hash(path.join(STATIC, 'css/site.css')), app: hash(path.join(STATIC, 'js/app.js')), chart: hash(path.join(STATIC, 'js/chart.js')), tools: hash(path.join(STATIC, 'js/tools.js')) };

const rendered = new Map();
for (const page of pages) {
  // Hubs are rendered last so that breadcrumbs of children can read their titles (already in byPath).
  const html = documentFor(page);
  rendered.set(page.path, html);
  const rel = page.layout === 'notfound' ? (page.lang === 'en' ? '404.html' : `${page.lang}/404.html`) : (page.path === '/' ? 'index.html' : page.path.slice(1) + '.html');
  writeOut(rel, html);
  if (page.layout !== 'notfound') writeOut(coverPath(page).slice(1), coverSvg(page)); // used by cards and related links
}

// ---------- quality checks ----------
const staticFiles = new Set(walk(OUT).map(f => '/' + path.relative(OUT, f).split(path.sep).join('/')));
// Files generated further down in this script.
['/site.webmanifest', '/sitemap.xml', '/robots.txt', '/ads.txt', ...Object.keys(LOCALES).map(l => `/search-${l}.json`)].forEach(f => staticFiles.add(f));
const exists = href => {
  const p = href.split('#')[0].split('?')[0];
  if (p === '' || p === '/') return true;
  return byPath.has(p.replace(/\/$/, '')) || staticFiles.has(p);
};
for (const [p, html] of rendered) {
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    if (m[1].startsWith('//')) continue;
    if (!exists(m[1])) errors.push(`Broken internal link on ${p}: ${m[1]}`);
  }
  for (const m of html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)) errors.push(`Image without alt on ${p}: ${m[0].slice(0, 80)}`);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) errors.push(`${p}: expected exactly one <h1>, found ${h1s}`);
}
const seen = {};
for (const p of pages.filter(x => x.layout !== 'notfound')) {
  for (const k of ['title', 'description']) {
    const key = `${p.lang}:${k}:${p[k]}`;
    if (!p[k]) errors.push(`${p.file}: missing ${k}`);
    else if (seen[key]) errors.push(`${p.file}: duplicate ${k} with ${seen[key]}`); else seen[key] = p.file;
  }
  const full = p.layout === 'home' ? p.title : `${p.title} | Nodari`;
  if (full.length > 70) warnings.push(`${p.file}: title is ${full.length} chars (aim ≤ 65)`);
  if (p.description && (p.description.length < 70 || p.description.length > 160)) warnings.push(`${p.file}: description is ${p.description.length} chars (aim 70–160)`);
  if (!p.updated) errors.push(`${p.file}: missing "updated" date`);
  // Tool pages carry an interactive widget on top of the explanatory text, so their text threshold is lower.
  const minWords = p.layout === 'tool' ? 400 : 600;
  if (['article', 'coin', 'tool'].includes(p.layout) && p._pb.words < minWords) warnings.push(`${p.file}: only ${p._pb.words} words`);
}
if (!ADS_OK) warnings.push('AdSense client id missing or invalid: no ad code was added (set adsense.client in site.config.json or ADSENSE_CLIENT).');
if (!cfg.owner?.name || !cfg.owner?.taxId || !cfg.owner?.address) warnings.push('Owner legal data (name, tax id, address) is empty in site.config.json: the legal notice will show a reduced version.');

// ---------- sitemap, robots, ads.txt, manifest, search index ----------
const indexable = pages.filter(p => !p.noindex && p.layout !== 'notfound');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${indexable.map(p => `  <url>
    <loc>${abs(p.path)}</loc>
    <lastmod>${p.updated}</lastmod>${p.alt ? `
    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${abs(p.path)}"/>
    <xhtml:link rel="alternate" hreflang="${p.lang === 'en' ? 'es' : 'en'}" href="${abs(p.alt)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(p.lang === 'en' ? p.path : p.alt)}"/>` : ''}
  </url>`).join('\n')}
</urlset>
`;
writeOut('sitemap.xml', sitemap);
writeOut('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeOut('ads.txt', ADS_OK ? `google.com, ${ADS.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n` : '# Add your AdSense publisher line here once the account is configured.\n');
writeOut('site.webmanifest', JSON.stringify({ name: 'Nodari — Crypto prices, charts & guides', short_name: 'Nodari', start_url: '/', display: 'standalone', background_color: '#0b0f19', theme_color: '#3461FF', icons: [{ src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/img/logo.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2));
for (const lang of Object.keys(LOCALES)) {
  const idx = indexable.filter(p => p.lang === lang && !['page'].includes(p.layout)).map(p => ({ t: p.nav || p.h1 || p.title, u: p.path, k: p.layout }));
  writeOut(`search-${lang}.json`, JSON.stringify(idx));
}

// ---------- report ----------
const count = l => pages.filter(p => p.lang === l).length;
console.log(`Built ${pages.length} pages (en: ${count('en')}, es: ${count('es')}) → ${path.relative(ROOT, OUT)}/`);
console.log(`AdSense: ${ADS_OK ? ADS : 'not configured'}`);
warnings.forEach(w => console.log('  warn  ' + w));
if (errors.length) {
  errors.forEach(e => console.error('  ERROR ' + e));
  console.error(`Build failed with ${errors.length} error(s).`);
  process.exit(1);
}
