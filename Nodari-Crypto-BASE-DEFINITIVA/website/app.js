document.documentElement.classList.add('js-motion');

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

// Shared shell
const shell = {
  nav:`<div class="topbar"><header class="nav"><a class="brand" href="../index.html"><b>nodari<span style="color:var(--lime)">.</span></b><small>CRYPTO / RESEARCH</small></a><button class="nav-menu-toggle" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="site-nav-links">☰</button><nav class="nav-links" id="site-nav-links"><a href="../index.html#mercado">Mercado</a><a href="../index.html#guías">Guías</a><a href="../index.html#investigación">Investigación</a><a href="../index.html#herramientas">Herramientas</a><a href="../pages/sobre-nodari.html">Sobre Nodari</a></nav><a class="nav-cta magnetic" href="../index.html#mercado">Ver mercado <span>↗</span></a></header></div>`,
  navHome:`<div class="topbar"><header class="nav"><a class="brand" href="./index.html"><b>nodari<span style="color:var(--lime)">.</span></b><small>CRYPTO / RESEARCH</small></a><button class="nav-menu-toggle" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="site-nav-links">☰</button><nav class="nav-links" id="site-nav-links"><a href="#mercado">Mercado</a><a href="#guías">Guías</a><a href="#investigación">Investigación</a><a href="#herramientas">Herramientas</a><a href="./pages/sobre-nodari.html">Sobre Nodari</a></nav><a class="nav-cta magnetic" href="#mercado">Ver mercado <span>↗</span></a></header></div>`,
  footer:(base='.')=>`<footer><div class="wrap"><div class="footer-grid"><div><div class="footer-title">nodari<span style="color:var(--lime)">.</span></div><p class="footer-copy">Investigación y educación sobre activos digitales, blockchain y seguridad. Contenido informativo, no asesoramiento financiero personalizado.</p></div><div class="footer-col"><h4>Explora</h4><a href="${base}/index.html#mercado">Mercado</a><a href="${base}/index.html#guías">Guías</a><a href="${base}/index.html#investigación">Investigación</a><a href="${base}/index.html#herramientas">Herramientas</a></div><div class="footer-col"><h4>Información</h4><a href="${base}/pages/sobre-nodari.html">Sobre Nodari</a><a href="${base}/pages/contacto.html">Contacto</a><a href="${base}/pages/aviso-legal.html">Aviso legal</a><a href="${base}/pages/terminos.html">Términos</a></div><div class="footer-col"><h4>Privacidad</h4><a href="${base}/pages/privacidad.html">Privacidad</a><a href="${base}/pages/cookies.html">Cookies</a><a href="https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica" target="_blank" rel="noopener noreferrer">MiCA · ESMA ↗</a><a href="https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api" target="_blank" rel="noopener noreferrer">Datos · CoinMarketCap ↗</a></div></div><div class="footer-bottom"><span>© 2026 Nodari. Información educativa.</span><span>Los datos de mercado se actualizan desde una fuente externa y pueden retrasarse o no estar disponibles.</span></div></div></footer>`
};

function injectShell(){
  const area=$('[data-site-nav]'); if(area){area.innerHTML=document.body.dataset.home==='true'?shell.navHome:shell.nav;}
  const f=$('[data-site-footer]'); if(f){f.innerHTML=shell.footer(document.body.dataset.home==='true'?'.':'..');}
  $$('.nav-menu-toggle').forEach(button=>{
    const topbar=button.closest('.topbar');
    const nav=topbar&&$('.nav-links',topbar);
    if(!nav)return;
    button.addEventListener('click',()=>{
      const open=topbar.classList.toggle('menu-open');
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      topbar.classList.remove('menu-open');
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-label','Abrir menú');
    }));
  });
}

function initReveal(){
  if(!('IntersectionObserver' in window)){ $$('.reveal').forEach(x=>x.classList.add('visible')); return; }
  const obs=new IntersectionObserver((entries)=>entries.forEach(e=>e.isIntersecting&&(e.target.classList.add('visible'),obs.unobserve(e.target))),{threshold:0,rootMargin:'0px 0px -6% 0px'});
  $$('.reveal').forEach(x=>obs.observe(x));
}
function initPointer(){
  const orb=$('.orb'); if(orb){window.addEventListener('pointermove',e=>orb.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`)}
  $$('.coin-card,.feature,.guide-card,.tool-card').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateX(${(-y*4).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-2px)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
}
function fmtPrice(v){if(v==null||!Number.isFinite(Number(v)))return'—';const n=Number(v);const digits=n<0.0001?10:n<0.01?8:n<1?6:2;return '$'+n.toLocaleString('en-US',{maximumFractionDigits:digits})}
function fmtCompact(v){if(v==null||!Number.isFinite(Number(v)))return'—';const n=Number(v),a=Math.abs(n);if(a>=1e12)return'$'+(n/1e12).toFixed(2)+'T';if(a>=1e9)return'$'+(n/1e9).toFixed(2)+'B';if(a>=1e6)return'$'+(n/1e6).toFixed(2)+'M';if(a>=1e3)return'$'+(n/1e3).toFixed(2)+'K';return'$'+n.toLocaleString('en-US',{maximumFractionDigits:2})}
function fmtPct(v){if(v==null||!Number.isFinite(Number(v)))return'—';return `${Number(v)>=0?'+':''}${Number(v).toFixed(2)}%`}
function spark(v){const p=Number(v)||0;const mid=26;const end=Math.max(8,Math.min(42,mid-p));const pts=`0,28 18,27 36,30 54,${mid} 72,${Math.max(7,Math.min(45,mid-p*.65))} 90,${end} 112,${Math.max(8,Math.min(42,end+(p>0?-4:4)))} 140,${end}`;return `<svg class="spark" viewBox="0 0 140 52" preserveAspectRatio="none"><polyline fill="none" stroke="rgba(215,255,63,.42)" stroke-width="1.4" points="${pts}"/></svg>`}

let marketData=[]; let marketView='marketcap'; let marketSource='CoinMarketCap';
let marketFetchPromise=null, lastMarketFetch=0;
async function fetchMarket(options={}){
  if(marketFetchPromise)return marketFetchPromise;
  const note=$('#marketUpdated'), quiet=Boolean(options.quiet);
  if(note&&!quiet)note.textContent='Actualizando datos…';
  marketFetchPromise=(async()=>{
    try{
      const endpoint=location.pathname.includes('/pages/')?'../api/market':'./api/market';
      const r=await fetch(endpoint,{headers:{Accept:'application/json'}});
      if(!r.ok)throw new Error('market');
      const payload=await r.json();
      if(!Array.isArray(payload.data)||!payload.data.length)throw new Error('empty_market');
      marketData=payload.data;
      marketSource=payload.source==='CoinGecko'?'CoinGecko':'CoinMarketCap';
      lastMarketFetch=Date.now();
      renderMarket();
      const stamp=payload.updatedAt&&Number.isFinite(Date.parse(payload.updatedAt))?new Date(payload.updatedAt):null;
      if(note)note.textContent='Datos de mercado · '+marketSource+' · '+(stamp?'respuesta del proveedor '+stamp.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):'hora de actualización no facilitada')+' · refresco automático';
      window.dispatchEvent(new CustomEvent('nodari:market',{detail:marketData}));
    }catch(_){
      if(note)note.textContent=marketData.length?'Sin conexión: se conservan los últimos datos recibidos':'Datos no disponibles temporalmente';
      if(!marketData.length){
        const grid=$('#marketGrid');if(grid)grid.innerHTML='<div class="panel" style="grid-column:1/-1;color:#777">No hemos podido conectar con el proveedor. Inténtalo de nuevo más tarde; no mostramos precios inventados.</div>';
        const list=$('#perfList');if(list)list.textContent='Datos no disponibles temporalmente.';
      }
    }finally{marketFetchPromise=null;}
  })();
  return marketFetchPromise;
}
function sortMarket(){
  if(marketView==='performance')return[...marketData].sort((a,b)=>(b.quote?.USD?.percent_change_7d??-Infinity)-(a.quote?.USD?.percent_change_7d??-Infinity)).slice(0,8);
  if(marketView==='price')return[...marketData].sort((a,b)=>(b.quote?.USD?.price??-Infinity)-(a.quote?.USD?.price??-Infinity)).slice(0,8);
  return[...marketData].sort((a,b)=>(a.cmc_rank??999)-(b.cmc_rank??999)).slice(0,8);
}
function renderMarket(){
  const grid=$('#marketGrid'); if(!grid)return; const list=sortMarket();
  grid.innerHTML=list.map(c=>{const q=c.quote?.USD||{},d=q.percent_change_24h;return `<article class="coin-card reveal visible" data-coin="${c.symbol}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="Ver datos educativos de ${c.name} (${c.symbol})"><div class="coin-top"><div class="coin-id"><div class="coin-logo">${c.symbol.slice(0,4)}</div><div><div class="coin-name">${c.name}</div><span class="coin-sym">${c.symbol}</span></div></div><div class="coin-rank">#${c.cmc_rank??'—'}</div></div><div class="coin-price">${fmtPrice(q.price)}</div><div class="coin-change ${Number(d)>=0?'up':'down'}">${fmtPct(d)} <span style="color:#555">24h</span></div><div class="coin-metrics"><div class="metric-mini"><span>Market cap</span><strong>${fmtCompact(q.market_cap)}</strong></div><div class="metric-mini"><span>Vol. 24h</span><strong>${fmtCompact(q.volume_24h)}</strong></div></div>${spark(q.percent_change_7d)}</article>`}).join('');
  $$('.coin-card').forEach(c=>{
    c.addEventListener('click',()=>openCoin(c.dataset.coin));
    c.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openCoin(c.dataset.coin)}});
  }); renderPerformance(); initPointer();
}
function renderPerformance(){const list=$('#perfList');if(!list)return;const top=[...marketData].sort((a,b)=>(b.quote?.USD?.percent_change_7d??-Infinity)-(a.quote?.USD?.percent_change_7d??-Infinity)).slice(0,5);list.innerHTML=top.map((c,i)=>`<div class="perf-row"><div class="perf-rank">0${i+1}</div><div class="perf-main"><strong>${c.name}</strong><span>${c.symbol} · 7 días</span></div><div class="perf-pct ${Number(c.quote?.USD?.percent_change_7d)>=0?'up':'down'}">${fmtPct(c.quote?.USD?.percent_change_7d)}</div></div>`).join('')||'<div style="color:#666;font-size:11px">Sin datos disponibles.</div>'}
function openCoin(symbol){const c=marketData.find(x=>x.symbol===symbol);if(!c)return;const q=c.quote?.USD||{};const body=`<div class="modal-grid"><div class="data-box"><span>Precio</span><strong>${fmtPrice(q.price)}</strong></div><div class="data-box"><span>24h</span><strong>${fmtPct(q.percent_change_24h)}</strong></div><div class="data-box"><span>7 días</span><strong>${fmtPct(q.percent_change_7d)}</strong></div><div class="data-box"><span>Capitalización</span><strong>${fmtCompact(q.market_cap)}</strong></div></div><h4>Qué significa este dato</h4><p>El precio muestra dónde está cotizando el activo en el momento de la actualización. La capitalización de mercado añade contexto porque relaciona el precio con la oferta. Los porcentajes de 24 horas y 7 días describen rendimiento reciente; no predicen el comportamiento futuro.</p><h4>Qué estudiar para entender los datos</h4><p>Revisa la utilidad del token, la emisión y distribución, la liquidez, la seguridad técnica, la concentración de titulares, los riesgos de custodia y el marco regulatorio del servicio que uses. Un activo con una gran subida reciente también puede tener una volatilidad muy alta.</p><p><a class="btn ghost" href="./pages/moneda-${coinSlug(c.symbol)}.html"><span>Abrir ficha completa ↗</span></a></p>`;openModal(`Mercado · ${c.symbol}`,`${c.name}: ficha de datos y contexto`,'Datos actualizados desde el mercado',body,`Fuente: <a href="${marketSource==='CoinGecko'?'https://www.coingecko.com/en/api':'https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api'}" target="_blank" rel="noopener noreferrer">${marketSource==='CoinGecko'?'CoinGecko API':'CoinMarketCap API'}</a>. Riesgos y protección: <a href="https://www.esma.europa.eu/press-news/esma-news/eu-supervisory-authorities-warn-consumers-risks-and-limited-protection-certain" target="_blank" rel="noopener noreferrer">ESMA / EBA / EIOPA</a>.`)}
function coinSlug(sym){return ({BTC:'bitcoin',ETH:'ethereum',SOL:'solana',BNB:'bnb',XRP:'xrp',ADA:'cardano',USDT:'tether',USDC:'usd-coin'})[sym]||sym.toLowerCase()}

function openModal(k,t,m,b,s){const d=$('#globalModal');if(!d)return;$('#modalKicker').textContent=k;$('#modalTitle').textContent=t;$('#modalMeta').textContent=m;$('#modalBody').innerHTML=b;$('#modalSource').innerHTML=s||'';d.showModal();document.body.classList.add('lock')}
function closeModal(){const d=$('#globalModal');if(d){d.close();document.body.classList.remove('lock')}}
function openInfo(title,body){openModal('Información',title,'Nodari · contenido editorial',body,'Fuentes y políticas: consulta los enlaces del pie de página y las fuentes citadas en cada página.')}

function initHome(){
  const views=$$('[data-market-view]');views.forEach(b=>b.addEventListener('click',()=>{views.forEach(x=>x.classList.remove('active'));b.classList.add('active');marketView=b.dataset.marketView;renderMarket()}));
  $('#refreshMarket')?.addEventListener('click',()=>fetchMarket());
  fetchMarket();
  window.setInterval(()=>{if(document.visibilityState==='visible')fetchMarket({quiet:true})},65000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-lastMarketFetch>60000)fetchMarket({quiet:true})});
  $$('[data-article-key]').forEach(el=>el.addEventListener('click',()=>openEditorial(el.dataset.articleKey)));
  $$('[data-open-info]').forEach(el=>el.addEventListener('click',()=>openInfo(el.dataset.openInfo,`<p>${el.dataset.copy||''}</p>`)));
  const conv=()=>{const a=Number($('#convAmount')?.value||0);const p=Number($('#convPrice')?.value||0);if($('#convResult'))$('#convResult').innerHTML=`<span>Resultado estimado</span><strong>$${(a*p).toLocaleString('en-US',{maximumFractionDigits:2})}</strong><div style="margin-top:6px;color:#555;font-size:9px">Cálculo matemático. Introduce el precio que quieras analizar.</div>`}; $$('#convAmount,#convPrice').forEach(x=>x?.addEventListener('input',conv));conv();
  const cap=()=>{const p=Number($('#capPrice')?.value||0),s=Number($('#capSupply')?.value||0);if($('#capResult'))$('#capResult').innerHTML=`<span>Capitalización teórica</span><strong>${fmtCompact(p*s)}</strong><div style="margin-top:6px;color:#555;font-size:9px">Fórmula: precio × suministro. No es una previsión.</div>`}; $$('#capPrice,#capSupply').forEach(x=>x?.addEventListener('input',cap));cap();
}
const editorial={
 bitcoin:{k:'Bitcoin · fundamentos',t:'Bitcoin no es solo un precio: es una red con reglas verificables.',m:'8 min · guía de fundamentos',b:`<p>Bitcoin se puede estudiar desde tres ángulos distintos: la tecnología que mantiene la red, la economía de su protocolo y el mercado donde se negocia. Separar esas capas ayuda a evitar una de las confusiones más habituales: creer que una subida del precio demuestra automáticamente que la red es mejor o que seguirá subiendo.</p><h4>La red</h4><p>Bitcoin utiliza una cadena de bloques pública y un mecanismo de consenso basado en prueba de trabajo. Las transacciones se autorizan con firmas criptográficas y los nodos verifican las reglas del protocolo.</p><h4>La oferta</h4><p>El diseño de Bitcoin incorpora una emisión programada y una cantidad máxima definida por las reglas del protocolo. Para analizar su economía conviene estudiar la oferta circulante, la emisión y cómo evoluciona la actividad de la red.</p><h4>El precio</h4><p>El mercado puede moverse por liquidez, sentimiento, macroeconomía, regulación y expectativas. El precio por unidad no dice por sí mismo si un activo está caro o barato; la capitalización y la estructura de oferta aportan contexto.</p>`},
 wallet:{k:'Seguridad · custodia',t:'Una wallet no guarda tus monedas: gestiona las claves que autorizan operaciones.',m:'6 min · seguridad',b:`<p>La diferencia esencial entre una wallet custodial y una wallet de autocustodia es quién controla las claves privadas. En un servicio custodial, la plataforma mantiene la custodia. En autocustodia, el usuario asume el control y también la responsabilidad de proteger las claves.</p><h4>Seed phrase</h4><p>En muchas wallets la frase de recuperación permite reconstruir el acceso. Debe tratarse como un secreto crítico. Ningún supuesto soporte técnico necesita que se la entregues por chat, correo o una web.</p><h4>Qué revisar antes de usar una wallet</h4><p>Revisa cómo funciona la recuperación, qué permisos pide cada operación, qué dispositivo firma las transacciones y qué proveedor existe detrás del servicio. También conviene separar el uso diario de la custodia de cantidades importantes.</p>`},
 investigar:{k:'Investigación · método',t:'Cómo analizar una criptomoneda antes de formarte una opinión.',m:'9 min · análisis educativo',b:`<p>No existe una lista universal de “monedas más rentables”. Un análisis más útil construye una ficha comparable entre proyectos y obliga a comprobar tanto los posibles catalizadores como los riesgos.</p><h4>1. Utilidad</h4><p>Describe el problema que resuelve el proyecto, quién necesita el token y qué parte de esa utilidad depende realmente del activo.</p><h4>2. Tokenomics</h4><p>Observa la oferta circulante, la oferta máxima cuando exista, la emisión futura, los desbloqueos y la concentración de titulares. Una capitalización alta con grandes desbloqueos futuros puede contar una historia diferente a la del precio.</p><h4>3. Mercado</h4><p>Compara capitalización, volumen, liquidez y volatilidad. Un movimiento fuerte con poca liquidez puede revertirse rápidamente.</p><h4>4. Seguridad y gobierno</h4><p>Investiga auditorías, historial de incidentes, puentes, oráculos, controles administrativos y mecanismos de actualización.</p><h4>5. Regulación y proveedor</h4><p>Para usuarios de la UE, verifica el proveedor y el marco que le resulta aplicable. ESMA mantiene un registro relacionado con MiCA y recuerda que no todos los criptoactivos ni servicios tienen el mismo nivel de protección.</p>`},
 rentabilidad:{k:'Riesgo · rendimiento',t:'Un rendimiento alto también puede significar una exposición alta a pérdidas.',m:'6 min · educación financiera',b:`<p>Una subida reciente es un hecho histórico. Convertirla en una expectativa automática sería un error. El análisis debe separar el rendimiento observado de la incertidumbre que existe hacia adelante.</p><h4>Volatilidad</h4><p>Dos activos pueden subir el mismo porcentaje durante una semana y tener perfiles de riesgo muy diferentes. Conviene estudiar la amplitud de las caídas, la liquidez y la concentración.</p><h4>Horizonte</h4><p>Un porcentaje de 24 horas sirve para describir el mercado, pero no es una tesis de inversión. El horizonte cambia la forma de interpretar los datos.</p><h4>Señales de marketing</h4><p>Promesas de rentabilidad garantizada, presión para actuar rápido o presentaciones que muestran únicamente ganancias son señales para detenerse y buscar información independiente.</p>`},
 mica:{k:'Regulación · Unión Europea',t:'MiCA cambia el marco, pero no elimina el riesgo del mercado cripto.',m:'7 min · regulación',b:`<p>MiCA establece un marco europeo para determinados criptoactivos, emisores y proveedores de servicios. ESMA explica que el régimen busca aumentar la transparencia, establecer requisitos de autorización y mejorar la información disponible para consumidores.</p><h4>Qué debe comprobar un usuario</h4><p>Comprueba quién presta el servicio, si está autorizado cuando corresponde y qué entidad es jurídicamente responsable. ESMA mantiene un registro y recuerda que pueden existir activos y servicios fuera del perímetro de protección.</p><h4>Lo que MiCA no significa</h4><p>La existencia de un marco regulatorio no convierte un criptoactivo en una inversión segura. La volatilidad, la liquidez, el riesgo tecnológico y la posibilidad de pérdida siguen existiendo.</p>`}
};
function openEditorial(key){const a=editorial[key];if(!a)return;openModal(a.k,a.t,a.m,a.b,`Fuentes principales: <a href="https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica" target="_blank" rel="noopener noreferrer">ESMA · MiCA</a> · <a href="https://www.esma.europa.eu/press-news/esma-news/eu-supervisory-authorities-warn-consumers-risks-and-limited-protection-certain" target="_blank" rel="noopener noreferrer">Advertencia conjunta sobre criptoactivos</a>.`)}

document.addEventListener('DOMContentLoaded',()=>{injectShell();initReveal();initPointer();const home=document.body.dataset.home==='true';if(home)initHome();$('#modalClose')?.addEventListener('click',closeModal);$('#globalModal')?.addEventListener('click',e=>{if(e.target.id==='globalModal')closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});});
