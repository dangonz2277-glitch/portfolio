const tabs=[...document.querySelectorAll('nav button.tab')],secs=[...document.querySelectorAll('main > section')];
const SLUG=['sobre-mi','diseno','web','redes'];
const sel=document.querySelector('nav .sel'),prog=document.getElementById('prog'),secno=document.getElementById('secno');
let cur=0,lang='es',W=innerWidth,H=innerHeight;
addEventListener('resize',()=>{W=innerWidth;H=innerHeight});
const ripple=(x,y,a,d)=>BG.ripple(x,y,a,d);

/* textos de la interfaz (paleta y avisos). Se pueden sobrescribir en lang/xx.js con claves ui_* */
const UI={
  es:{menu:'menú',open:'Abrir menú de comandos',palette:'Menú de comandos',ph:'Escribe un comando o busca…',goto:'Ir a',actions:'Acciones',projects:'Proyectos',links:'Enlaces',none:'Sin resultados',copy:'Copiar correo',copied:'Correo copiado',toEn:'Cambiar a English',toEs:'Cambiar a Español',hint:'↑↓ elegir · ↵ abrir · esc cerrar',lang:'Cambiar idioma'},
  en:{menu:'menu',open:'Open command menu',palette:'Command menu',ph:'Type a command or search…',goto:'Go to',actions:'Actions',projects:'Projects',links:'Links',none:'No results',copy:'Copy email',copied:'Email copied',toEn:'Switch to English',toEs:'Switch to Español',hint:'↑↓ select · ↵ open · esc close',lang:'Change language'}
};
const u=k=>(window.LANG&&LANG[lang]&&LANG[lang]['ui_'+k])||(UI[lang]||UI.es)[k]||UI.es[k];

/* ---------- navegación ---------- */
function placeSel(){
  const t=tabs[cur];if(!t||!sel)return;
  sel.style.transform=`translate(${t.offsetLeft}px,${t.offsetTop}px) scale(${t.offsetWidth},${t.offsetHeight})`;
}
let tk=0;
function progress(){
  const s=secs[cur],m=s.scrollHeight-s.clientHeight;
  prog.style.transform=`scaleX(${m>8?Math.min(1,s.scrollTop/m):0})`;
}
function go(i,o={}){
  if(i===cur||i<0||i>3)return;
  BG.travel(i>cur?1:-1);
  cur=i;
  tabs.forEach((tb,k)=>{tb.classList.toggle('on',k===i);if(k===i)tb.setAttribute('aria-current','page');else tb.removeAttribute('aria-current')});
  secs.forEach((s,k)=>{s.classList.toggle('on',k===i);if(k===i){s.scrollTop=0;s.classList.remove('scrolled')}});
  placeSel();progress();secno.textContent=(i+1)+'/4';
  if(o.push!==false&&location.hash!=='#'+SLUG[i])history.pushState(null,'','#'+SLUG[i]);
  const r=o.from?o.from.getBoundingClientRect():null;
  ripple(r?r.left+r.width/2:W/2,r?r.top+r.height/2:H/2,1);
  ripple(W/2,H/2,1.6,.12);
}
tabs.forEach((tb,i)=>tb.onclick=()=>go(i,{from:tb}));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go,{from:b}));
secs.forEach(sc=>sc.addEventListener('scroll',()=>{
  sc.classList.toggle('scrolled',sc.scrollTop>4);
  if(sc===secs[cur]&&!tk){tk=1;requestAnimationFrame(()=>{tk=0;progress()})}
},{passive:true}));

/* teclado: ← → · 1–4 · Ctrl/⌘+K o / abre la paleta */
addEventListener('keydown',e=>{
  if(isOpen)return;
  const tg=e.target;
  if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();openPal();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'){e.preventDefault();openPal()}
  else if(e.key==='ArrowRight')go(cur+1);
  else if(e.key==='ArrowLeft')go(cur-1);
  else if(e.key>='1'&&e.key<='4')go(+e.key-1);
});

/* deslizar horizontalmente en pantallas táctiles */
let tx=0,ty=0,tt=0;
addEventListener('touchstart',e=>{const p=e.touches[0];tx=p.clientX;ty=p.clientY;tt=Date.now()},{passive:true});
addEventListener('touchend',e=>{
  if(isOpen)return;
  const p=e.changedTouches[0],dx=p.clientX-tx,dy=p.clientY-ty;
  if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6&&Date.now()-tt<600)go(cur+(dx<0?1:-1));
},{passive:true});

/* ---------- aviso ---------- */
const toastEl=document.getElementById('toast');let toastT;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),1800)}

/* ---------- paleta de comandos ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pal=document.createElement('div');pal.id='pal';pal.hidden=true;
pal.innerHTML='<div class="pal-box" role="dialog" aria-modal="true"><label class="pal-in"><span aria-hidden="true">&gt;</span><input id="pal-q" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list"></label><ul id="pal-list" role="listbox"></ul><div class="pal-ft"></div></div>';
document.body.appendChild(pal);
const palBox=pal.firstChild,palQ=pal.querySelector('#pal-q'),palL=pal.querySelector('#pal-list'),palF=pal.querySelector('.pal-ft');
let items=[],shown=[],idx=0,isOpen=false,prevFocus=null,palTimer;

function fallbackCopy(t){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();return Promise.resolve()}
function copyText(t){return navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).catch(()=>fallbackCopy(t)):fallbackCopy(t)}

function buildItems(){
  const out=[],add=(g,l,h,run,k)=>out.push({g,l,h,run,k:(g+' '+l+' '+h+' '+(k||'')).toLowerCase()});
  tabs.forEach((tb,i)=>add(u('goto'),tb.textContent.trim(),String(i+1),()=>go(i)));
  add(u('actions'),lang==='es'?u('toEn'):u('toEs'),'',()=>langBtn.click(),'language idioma english español');
  const mail=document.querySelector('a[href^="mailto:"]');
  if(mail){const a=mail.getAttribute('href').slice(7);add(u('actions'),u('copy'),a,()=>copyText(a).then(()=>toast(u('copied'))),'email correo mail')}
  [[2,u('projects')],[3,u('links')]].forEach(([s,g])=>secs[s].querySelectorAll('a.card').forEach(a=>{
    const cap=a.querySelector('.cap'),sm=cap.querySelector('small'),href=a.getAttribute('href');
    const name=[...cap.childNodes].filter(n=>n.nodeType===3||n.nodeName==='SPAN').map(n=>n.textContent).join('').trim();
    add(g,name,sm?sm.textContent.trim():'',()=>/^(mailto:|#)/.test(href)?(location.href=href):window.open(href,'_blank','noopener'));
  }));
  return out;
}
function render(){
  const q=palQ.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  shown=items.filter(it=>q.every(w=>it.k.includes(w)));
  idx=Math.min(idx,Math.max(shown.length-1,0));
  let html='',g='';
  shown.forEach((it,i)=>{
    if(it.g!==g){g=it.g;html+=`<li class="pal-g" role="presentation">${esc(g)}</li>`}
    html+=`<li class="pal-i" role="option" id="po${i}" data-i="${i}" aria-selected="${i===idx}"><span>${esc(it.l)}</span><small>${esc(it.h)}</small></li>`;
  });
  palL.innerHTML=html||`<li class="pal-empty">${esc(u('none'))}</li>`;
  palQ.setAttribute('aria-activedescendant',shown.length?'po'+idx:'');
}
function mark(n){
  if(!shown.length)return;
  idx=(n+shown.length)%shown.length;
  palL.querySelectorAll('.pal-i').forEach((el,i)=>el.setAttribute('aria-selected',i===idx));
  const el=palL.querySelector('[aria-selected="true"]');
  if(el)el.scrollIntoView({block:'nearest'});
  palQ.setAttribute('aria-activedescendant','po'+idx);
}
function runItem(i){const it=shown[i];if(!it)return;it.run();closePal()}
function openPal(){
  if(isOpen)return;
  isOpen=true;prevFocus=document.activeElement;
  items=buildItems();palQ.value='';idx=0;
  palBox.setAttribute('aria-label',u('palette'));palQ.setAttribute('aria-label',u('palette'));palQ.placeholder=u('ph');
  palF.textContent=u('hint');
  render();clearTimeout(palTimer);pal.hidden=false;
  requestAnimationFrame(()=>{pal.classList.add('on');palQ.focus()});
}
function closePal(){
  if(!isOpen)return;
  isOpen=false;pal.classList.remove('on');
  clearTimeout(palTimer);palTimer=setTimeout(()=>{pal.hidden=true},180);
  if(prevFocus&&prevFocus.focus)prevFocus.focus({preventScroll:true});
}
pal.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closePal()}
  else if(e.key==='ArrowDown'){e.preventDefault();mark(idx+1)}
  else if(e.key==='ArrowUp'){e.preventDefault();mark(idx-1)}
  else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();runItem(idx)}
  else if(e.key==='Tab'){e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closePal()}
});
palQ.addEventListener('input',()=>{idx=0;render()});
pal.addEventListener('mousedown',e=>{if(e.target===pal)closePal()});
palL.addEventListener('mousemove',e=>{const li=e.target.closest('.pal-i');if(li&&+li.dataset.i!==idx)mark(+li.dataset.i)});
palL.addEventListener('click',e=>{const li=e.target.closest('.pal-i');if(li)runItem(+li.dataset.i)});
const palBtn=document.getElementById('palbtn');
palBtn.onclick=openPal;

/* ---------- barra de estado ---------- */
const clock=document.getElementById('clock');let fmt=null;
try{fmt=new Intl.DateTimeFormat('es',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'America/La_Paz'})}catch(e){}
function tick(){if(clock&&fmt)clock.textContent=fmt.format(new Date())}
function statusLabels(){
  const touch=matchMedia('(hover:none)').matches,mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
  palBtn.textContent=touch?u('menu'):(mac?'⌘K':'Ctrl K');
  palBtn.setAttribute('aria-label',u('open'));
  langBtn.setAttribute('aria-label',u('lang'));
}

/* grain: una sola textura; el movimiento lo hace CSS (transform) */
{
  const g=document.createElement('canvas');g.width=g.height=300;
  const gx=g.getContext('2d'),im=gx.createImageData(300,300),d=im.data;
  for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=v*.5;d[i+1]=v*.25;d[i+2]=v;d[i+3]=255}
  gx.putImageData(im,0,0);
  document.getElementById('grain').style.backgroundImage=`url(${g.toDataURL()})`;
}

/* idioma: lang/en.js se carga solo al pulsar el botón */
const langBtn=document.getElementById('lang'),i18n=[...document.querySelectorAll('[data-i18n]')],titleEs=document.title;
const typed=document.querySelector('main > section:first-child .tag');
const setN=()=>{if(typed)typed.style.setProperty('--n',typed.textContent.length)};
i18n.forEach(el=>el._es=el.innerHTML);
function applyLang(l){
  const d=l==='es'?null:window.LANG[l];
  i18n.forEach(el=>{const v=d?d[el.dataset.i18n]:undefined;el.innerHTML=v!==undefined?v:el._es});
  document.title=(d&&d.title)||titleEs;document.documentElement.lang=l;lang=l;
  langBtn.textContent=l==='es'?'ES':'EN';
  try{localStorage.setItem('lang',l)}catch(e){}
  setN();placeSel();statusLabels();
  ripple(W/2,H/2,1);
}
function setLang(l){
  if(l==='es'||(window.LANG&&LANG[l]))return applyLang(l);
  const sc=document.createElement('script');sc.src='lang/'+l+'.js';
  sc.onload=()=>window.LANG&&LANG[l]&&applyLang(l);
  sc.onerror=()=>console.warn('Falta lang/'+l+'.js');
  document.head.appendChild(sc);
}
langBtn.onclick=()=>setLang(lang==='es'?'en':'es');

/* ---------- arranque ---------- */
placeSel();setN();statusLabels();tick();setInterval(tick,15000);
const ready=()=>{placeSel();sel.classList.add('ready')};
(document.fonts?document.fonts.ready:Promise.resolve()).then(ready);setTimeout(()=>sel.classList.add('ready'),900);
addEventListener('resize',()=>{placeSel();progress()});
const fromHash=()=>SLUG.indexOf(location.hash.slice(1));
addEventListener('popstate',()=>go(Math.max(0,fromHash()),{push:false}));
if(fromHash()>0)go(fromHash(),{push:false});
/* idioma inicial: preferencia guardada > idioma del navegador > español */
let sv=null;try{sv=localStorage.getItem('lang')}catch(e){}
const ini=sv||((navigator.language||'es').toLowerCase().startsWith('en')?'en':'es');
if(ini!=='es')setLang(ini);
