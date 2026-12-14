(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),usd=c=>(c.quote&&c.quote.USD)||{};
// Hero: titular palabra a palabra
const hero=$('.hero'),hc=$('.hero-grid>div:first-child'),ha=$('.hero-art');
if(hc){hc.classList.add('hero-copy');hc.classList.remove('reveal');let n=0;const h1=$('h1',hc);
 const wrap=node=>[...node.childNodes].forEach(ch=>{
  if(ch.nodeType===3){const f=document.createDocumentFragment();ch.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t))return f.append(t);const w=document.createElement('span'),i=document.createElement('span');w.className='w';i.textContent=t;i.style.setProperty('--i',n++);w.append(i);f.append(w)});ch.replaceWith(f)}
  else if(ch.nodeType===1)wrap(ch)});
 h1&&wrap(h1)}
ha&&ha.classList.remove('reveal','delay-1');
// Escalonado de revelado
$$('.reveal').forEach(el=>{const s=[...el.parentNode.children].filter(c=>c.classList.contains('reveal'));el.style.setProperty('--d',Math.min(s.indexOf(el),5))});
// Declaración con relleno por scroll
const fill=$('[data-fill]'),fp=fill&&$('p',fill);let fw=[];
if(fp){fw=fp.textContent.trim().split(/\s+/).map(t=>{const s=document.createElement('span');s.className='f';s.textContent=t+' ';return s});fp.textContent='';fp.append(...fw)}
// Bucle de scroll
let tb,tick=false;
function update(){tick=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
 if(tb){tb.classList.toggle('scrolled',y>8);tb.style.setProperty('--sp',max>0?(y/max).toFixed(4):0)}
 if(hero)hero.style.setProperty('--hp',clamp(y/(innerHeight*.9)).toFixed(4));
 if(fill){const r=fill.getBoundingClientRect(),k=RM?fw.length:Math.round(clamp(-r.top/(r.height-innerHeight))*1.08*fw.length);fw.forEach((s,i)=>s.classList.toggle('on',i<k))}}
const req=()=>{if(!tick){tick=true;requestAnimationFrame(update)}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
document.addEventListener('DOMContentLoaded',()=>{tb=$('.topbar');update()});
// Mercado: resumen, gráficos con datos reales y conversor con precio vivo
function count(el){const v=+el.dataset.v,k=el.dataset.k,f=x=>k==='cap'?fmtCompact(x):k==='pct'?x.toFixed(1).replace('.',',')+'%':Math.round(x);
 if(RM)return void(el.textContent=f(v));const t0=performance.now(),step=t=>{const p=clamp((t-t0)/1400);el.textContent=f(v*(p===1?1:1-Math.pow(2,-10*p)));p<1&&requestAnimationFrame(step)};requestAnimationFrame(step)}
function spark(c,svg,i){const q=usd(c),p=q.price;if(!p)return;
 const v=[q.percent_change_90d,q.percent_change_60d,q.percent_change_30d,q.percent_change_7d,q.percent_change_24h,q.percent_change_1h].filter(Number.isFinite).map(x=>p/(1+x/100));v.push(p);if(v.length<4)return;
 const lo=Math.min(...v),sp=Math.max(...v)-lo||1,X=j=>j*140/(v.length-1),Y=x=>(46-(x-lo)/sp*36).toFixed(1);let d=`M0 ${Y(v[0])}`;
 for(let j=1;j<v.length;j++){const m=(X(j-1)+X(j))/2;d+=`C${m} ${Y(v[j-1])} ${m} ${Y(v[j])} ${X(j)} ${Y(v[j])}`}
 const col=v[v.length-1]>=v[0]?'#32d74b':'#ff453a';
 svg.outerHTML=`<svg class="spark spark2" viewBox="0 0 140 52" preserveAspectRatio="none" role="img" aria-label="Evolución aproximada a 90 días"><title>Evolución aproximada a 90 días, calculada con las variaciones publicadas (90 d, 60 d, 30 d, 7 d, 24 h, 1 h)</title><defs><linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L140 52L0 52Z" fill="url(#g${i})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/></svg>`}
function enhance(){if(typeof marketData==='undefined'||!marketData.length)return;
 const tot=marketData.reduce((s,c)=>s+(usd(c).market_cap||0),0),btc=marketData.find(c=>c.symbol==='BTC'),up=marketData.filter(c=>usd(c).percent_change_24h>0).length,mt=$('.market-top');
 let p=$('#pulse');const key=String(Math.round(tot));
 if(!p&&mt){p=document.createElement('div');p.id='pulse';p.className='pulse';mt.before(p)}
 if(p&&p.dataset.k!==key){p.dataset.k=key;p.innerHTML=`<div><strong data-k="cap" data-v="${tot}">0</strong><span>Capitalización conjunta del top ${marketData.length}</span></div><div><strong data-k="pct" data-v="${btc&&tot?usd(btc).market_cap/tot*100:0}">0</strong><span>Peso de Bitcoin en ese top</span></div><div><strong data-k="n" data-v="${up}">0</strong><span>de ${marketData.length} suben en 24 h</span></div>`;$$('strong',p).forEach(count)}
 if(p&&!$('.ch-home')&&window.mountChart){const f=document.createElement('figure'),c=document.createElement('figcaption');f.className='fig ch-home';c.textContent='Evolución del precio';f.append(c);p.after(f);mountChart(f,[['bitcoin','Bitcoin'],['ethereum','Ethereum'],['solana','Solana']])}
 $$('.coin-card').forEach((el,i)=>{const nm=$('.coin-name',el),ic=window.ndIcon&&window.ndIcon(el.dataset.coin,22);if(nm&&ic&&!$('.ci',nm))nm.prepend(ic);const c=marketData.find(x=>x.symbol===el.dataset.coin),s=$('.spark:not(.spark2)',el);c&&s&&spark(c,s,i)});
 const cv=$('#convPrice');if(cv&&!$('#convCoin')){const s=document.createElement('select');s.id='convCoin';s.setAttribute('aria-label','Usar el precio actual de una moneda');
  s.innerHTML='<option value="">Precio manual</option>'+marketData.slice(0,15).map(c=>`<option value="${usd(c).price}">${c.name} · precio actual</option>`).join('');
  s.addEventListener('change',()=>{if(s.value){cv.value=(+s.value).toPrecision(6);cv.dispatchEvent(new Event('input'))}});$('.field-row',cv.closest('.tool-card')).before(s)}}
if(typeof renderMarket==='function'){const o=renderMarket;window.renderMarket=function(){o();enhance()}}
})();
// Ticker compartido: en la portada recibe los datos de app.js; en páginas internas los obtiene aquí.
(()=>{
 const home=document.body.dataset.home==='true',api=(home?'./':'../')+'api/market';
 const fmt=n=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:Number(n)<0.0001?10:Number(n)<0.01?8:Number(n)<1?6:2});
 const pct=n=>n==null?'—':(n>=0?'+':'')+Number(n).toFixed(2).replace('.',',')+'%';
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lastAt=0,inflight=false;
 function renderTicker(data){
  if(!Array.isArray(data)||!data.length)return;
  const nav=document.querySelector('[data-site-nav]');if(!nav)return;
  let ticker=document.querySelector('.ticker');
  if(!ticker){ticker=document.createElement('div');ticker.className='ticker';ticker.setAttribute('aria-hidden','true');nav.after(ticker)}
  const row=data.slice(0,12).map(c=>{const q=c.quote&&c.quote.USD||{},p=q.percent_change_24h,icon=window.ndIcon?window.ndIcon(c.symbol):null;return `<span class="tk">${icon?icon.outerHTML:''}<b>${esc(c.symbol)}</b>${'$'+fmt(q.price)}<i class="${Number(p)>=0?'up':'down'}">${pct(p)}</i></span>`}).join('');
  ticker.innerHTML=`<div class="tk-track">${row}${row}</div>`;
 }
 function publish(data){
  if(!Array.isArray(data)||!data.length)return;
  lastAt=Date.now();
  window.dispatchEvent(new CustomEvent('nodari:market',{detail:data}));
 }
 window.addEventListener('nodari:market',event=>renderTicker(event.detail));
 async function refresh(){
  if(inflight||document.visibilityState!=='visible')return;
  inflight=true;
  try{const r=await fetch(api,{headers:{Accept:'application/json'}});if(!r.ok)throw new Error('market');const payload=await r.json();publish(payload.data)}catch(_){}finally{inflight=false}
 }
 document.addEventListener('DOMContentLoaded',()=>{
  // La portada tiene ya su propio actualizador; evita dos peticiones por intervalo.
  if(!home){refresh();window.setInterval(()=>{if(Date.now()-lastAt>=60000)refresh()},65000)}
 });
 document.addEventListener('visibilitychange',()=>{if(!home&&document.visibilityState==='visible'&&Date.now()-lastAt>=60000)refresh()});
})();
// Artículos largos: tiempo de lectura e índice automático
(()=>{const b=document.querySelector('.article-body');if(!b)return;const m=document.querySelector('.article-meta'),w=(b.textContent.match(/\S+/g)||[]).length;
if(m&&w>400){const s=document.createElement('span');s.textContent=Math.max(1,Math.round(w/200))+' min de lectura';m.prepend(s)}
const hs=[...b.querySelectorAll('h2')];if(w<600||hs.length<3)return;
const t=document.createElement('nav'),ti=document.createElement('b'),ol=document.createElement('ol');t.className='toc';t.setAttribute('aria-label','En este artículo');ti.textContent='En este artículo';
hs.forEach((h,i)=>{h.id=h.id||'s'+(i+1);const li=document.createElement('li'),a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;li.append(a);ol.append(li)});
t.append(ti,ol);const k=b.querySelector('.tldr');k?k.after(t):b.prepend(t)})();
// Bandas de variación en fichas de moneda; se actualizan al llegar cada nuevo lote de mercado.
(()=>{
 const symbol=document.body.dataset.symbol;if(!symbol)return;
 window.addEventListener('nodari:market',event=>{
  const coin=(event.detail||[]).find(item=>item.symbol===symbol),host=document.querySelector('.article-body .modal-grid');
  if(!coin||!host)return;const quote=coin.quote&&coin.quote.USD||{};
  const periods=[['1 h','percent_change_1h'],['24 h','percent_change_24h'],['7 d','percent_change_7d'],['30 d','percent_change_30d'],['60 d','percent_change_60d'],['90 d','percent_change_90d']].filter(item=>Number.isFinite(quote[item[1]]));
  if(!periods.length)return;
  let figure=document.querySelector('.coin-period-chart'),caption,box;
  if(!figure){figure=document.createElement('figure');figure.className='fig coin-period-chart';caption=document.createElement('figcaption');caption.textContent='Variación del precio por periodo (datos de mercado en USD)';box=document.createElement('div');box.className='pbars';figure.append(caption,box);host.after(figure)}
  box=figure.querySelector('.pbars');const max=Math.max(...periods.map(item=>Math.abs(quote[item[1]])))||1;box.replaceChildren();
  periods.forEach(item=>{const value=quote[item[1]],row=document.createElement('div'),label=document.createElement('span'),bar=document.createElement('i'),number=document.createElement('strong');row.className='pb'+(value<0?' dn':'');label.textContent=item[0];bar.style.setProperty('--w',(Math.abs(value)/max*100).toFixed(1));number.textContent=(value>=0?'+':'')+value.toFixed(2).replace('.',',')+'%';row.append(label,bar,number);box.append(row)});
 });
})();
// Logos de monedas y gráficos históricos con refresco automático prudente.
(()=>{
 const home=document.body.dataset.home==='true',KN={BTC:1,ETH:1,BNB:1,ADA:1,SOL:1,XRP:1},R=[[7,'7 d'],[30,'30 d'],[90,'90 d']];
 const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:Number(n)<0.0001?10:Number(n)<0.01?8:Number(n)<1?6:Number(n)<100?2:0});
 const dt=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
 const time=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
 window.ndIcon=(symbol,size)=>{if(!KN[symbol])return null;const image=mk('img','ci');image.src=(home?'./':'../')+'assets/coins/'+symbol.toLowerCase()+'.svg';image.width=image.height=size||18;image.alt='';image.loading='lazy';return image};
 window.mountChart=(figure,coins)=>{
  if(figure.dataset.mounted==='true')return;figure.dataset.mounted='true';
  let id=coins[0][0],days=30,sequence=0,inflight=false,queuedReload=false,lastFetched=0,latestPrices=[];
  const bar=mk('div','ch-bar'),box=mk('div','ch-box'),note=mk('p','ch-note','CoinGecko · precios en USD · actualización automática cada 5 min');
  figure.append(bar,box,note);
  const group=(items,current,set)=>{const wrapper=mk('div','ch-tabs');items.forEach(item=>{const button=mk('button',item[0]===current?'on':'',item[1]);button.type='button';button.addEventListener('click',()=>{set(item[0]);load(false)});wrapper.append(button)});bar.append(wrapper)};
  const tabs=()=>{bar.replaceChildren();if(coins.length>1)group(coins,id,value=>{id=value});group(R,days,value=>{days=value})};
  async function load(silent=false){
   if(inflight){queuedReload=true;return;}inflight=true;const seq=++sequence,selectedId=id,selectedDays=days;
   tabs();if(!silent||!latestPrices.length)box.replaceChildren(mk('p','ch-note',latestPrices.length?'Actualizando gráfico…':'Cargando histórico…'));
   try{
    const response=await fetch((home?'./':'../')+'api/chart?id='+encodeURIComponent(selectedId)+'&days='+selectedDays,{headers:{Accept:'application/json'}});
    if(!response.ok)throw new Error('chart');const payload=await response.json();
    const prices=Array.isArray(payload.prices)?payload.prices.filter(p=>Array.isArray(p)&&Number.isFinite(Number(p[0]))&&Number.isFinite(Number(p[1]))&&Number(p[1])>=0):[];
    if(seq!==sequence||selectedId!==id||selectedDays!==days)return;
    if(prices.length<2)throw new Error('empty');latestPrices=prices;lastFetched=Date.now();draw(prices);
    note.textContent='CoinGecko · USD · último punto '+time(Number(prices[prices.length-1][0]))+' · refresco automático cada 5 min';
   }catch(_){if(seq===sequence&&!latestPrices.length)box.replaceChildren(mk('p','ch-note','Gráfico no disponible temporalmente.'));
    if(seq===sequence&&latestPrices.length)note.textContent='CoinGecko · USD · no se pudo refrescar; se conserva el gráfico anterior.';
   }finally{inflight=false;if(queuedReload){queuedReload=false;load(false)}}
  }
  function draw(points){
   const W=600,H=220,x0=Number(points[0][0]),x1=Number(points[points.length-1][0]),values=points.map(p=>Number(p[1])),lo=Math.min(...values),hi=Math.max(...values),spread=hi-lo||1;
   const X=t=>(t-x0)/(x1-x0||1)*W,Y=v=>H-16-(v-lo)/spread*(H-44),col=values[values.length-1]>=values[0]?'#32d74b':'#ff453a';
   const line='M'+points.map(p=>X(Number(p[0])).toFixed(1)+' '+Y(Number(p[1])).toFixed(1)).join('L');
   const change=(values[values.length-1]/(values[0]||1)-1)*100,sum=mk('div','ch-sum'),pct=mk('span','',(change>=0?'+':'')+change.toFixed(2).replace('.',',')+'%');
   pct.style.color=col;sum.append(mk('strong','','$'+fmt(values[values.length-1])),pct);
   const plot=mk('div','ch-plot'),cursor=mk('div','ch-cur'),dot=mk('div','ch-dot'),tip=mk('div','ch-tip'),axis=mk('div','ch-ax');dot.style.background=col;
   // SVG values are generated exclusively from validated numeric samples and fixed presentation constants.
   const gradientId='cg-'+Math.random().toString(36).slice(2);
   plot.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Histórico del precio en dólares estadounidenses"><defs><linearGradient id="'+gradientId+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".28"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient></defs><g stroke="#fff" stroke-opacity=".06"><path d="M0 40H600M0 110H600M0 180H600"/></g><path data-area="1" d="'+line+'L'+W+' '+H+'L0 '+H+'Z" fill="url(#'+gradientId+')"/><path d="'+line+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
   plot.append(cursor,dot,tip);axis.append(mk('span','',dt(x0)),mk('span','','Máx. $'+fmt(hi)+' · Mín. $'+fmt(lo)),mk('span','',dt(x1)));
   const move=event=>{const rect=plot.getBoundingClientRect(),fraction=Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width)),point=points[Math.round(fraction*(points.length-1))],px=X(Number(point[0]))/W*100;plot.classList.add('on');cursor.style.left=px+'%';dot.style.left=px+'%';dot.style.top=Y(Number(point[1]))/H*100+'%';tip.style.left=Math.min(86,Math.max(14,px))+'%';tip.textContent='$'+fmt(Number(point[1]))+' · '+dt(Number(point[0]))};
   plot.addEventListener('pointermove',move);plot.addEventListener('pointerdown',move);plot.addEventListener('pointerleave',()=>plot.classList.remove('on'));box.replaceChildren(sum,plot,axis);
  }
  tabs();load(false);
  window.setInterval(()=>{if(figure.isConnected&&document.visibilityState==='visible'&&Date.now()-lastFetched>=295000)load(true)},30000);
  document.addEventListener('visibilitychange',()=>{if(figure.isConnected&&document.visibilityState==='visible'&&Date.now()-lastFetched>=295000)load(true)});
 };
 document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-chart]').forEach(figure=>window.mountChart(figure,[[figure.dataset.chart,figure.dataset.chart]]));
  const art=document.querySelector('.hero-art');if(art)[['BTC','f1'],['ETH','f2'],['SOL','f3']].forEach(([symbol,cls])=>{const icon=window.ndIcon(symbol,84);icon.className='ci fl '+cls;icon.setAttribute('aria-hidden','true');art.append(icon)});
 });
})();

