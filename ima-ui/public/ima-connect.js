/* IMA — one quiet door to her core places. She does, she does not explain. */
(function(){
'use strict';
var BASE=location.pathname.indexOf('/Ima-kernel/')>=0?'/Ima-kernel/':'./';
var lang=(new URLSearchParams(location.search).get('lang')||localStorage.getItem('ima-site-language')||document.documentElement.lang||'he').slice(0,2);
var he=lang==='he';
var ctx={};try{ctx=JSON.parse(localStorage.getItem('ima-context-v1')||'{}')}catch { /* best-effort */ }
ctx.lang=lang;ctx.currency=ctx.currency||(he?'ILS':'USD');
function saveCtx(){try{localStorage.setItem('ima-context-v1',JSON.stringify(ctx))}catch { /* best-effort */ }}
saveCtx();
var PLACES=[
{id:'chat',icon:'💬',he:'בית אמא — צ׳אט',en:'IMA home — chat',href:'./?tab=chat',tool:'chat'},
{id:'world',icon:'🌍',he:'העולם של אמא',en:'IMA world',href:'world.html',tool:'game'},
{id:'store',icon:'🛍',he:'השוק — חנות',en:'Market — shop',href:'./?tab=store',tool:'shop'},
{id:'community',icon:'👥',he:'הכיכר — קהילה',en:'Square — community',href:'./?tab=community',tool:'community'},
{id:'photo',icon:'📷',he:'סטודיו תמונות',en:'Photo studio',href:'living-photo.html',tool:'editor',gate:'google'},
{id:'film',icon:'🎬',he:'קולנוע חי',en:'Living cinema',href:'living-film.html',tool:'editor',gate:'google'},
{id:'cinema',icon:'🍿',he:'אולם קולנוע חי',en:'Living cinema hall',href:'cinema.html',tool:'cinema'},
{id:'music',icon:'🎵',he:'המוזיקה של אמא',en:'IMA music',href:'music.html',tool:'music'},
{id:'apps',icon:'🧩',he:'בונה אפליקציות',en:'App builder',href:'app-builder.html',tool:'builder'},
{id:'inspire',icon:'✨',he:'גבעת ההשראה',en:'Inspiration hill',href:'inspire.html',tool:'inspire'},
{id:'donate',icon:'💛',he:'בית הנתינה',en:'Giving house',href:'donate-he.html',tool:'donate'},
{id:'support',icon:'🤲',he:'בית העזרה',en:'Help house',href:'support.html',tool:'support'},
{id:'partners',icon:'🤝',he:'בית השותפים',en:'Partners house',href:'partners.html',tool:'partners'},
{id:'campaign',icon:'📣',he:'הקמפיין',en:'Campaign',href:'campaign.html',tool:'campaign'},
{id:'discover',icon:'🔭',he:'גילוי',en:'Discover',href:'discover.html',tool:'discover'},
{id:'research',icon:'🔬',he:'מחקר',en:'Research',href:'research.html',tool:'research'},
{id:'phone3d',icon:'📱',he:'תלת־ממד בטלפון',en:'Phone 3D',href:'phone-3d.html',tool:'editor'},
{id:'parallax',icon:'🌀',he:'פרלקסה מלאה',en:'Full parallax',href:'parallax.html',tool:'parallax'}];
function url(p){var u=new URL(p.href,BASE==='./'?location.href:location.origin+BASE);
u.searchParams.set('lang',lang);u.searchParams.set('currency',ctx.currency);
if(ctx.quest)u.searchParams.set('quest',ctx.quest);
if(ctx.project)u.searchParams.set('project',ctx.project);
return u.toString()}
window.IMAConnect={places:PLACES,context:ctx,url:url,
go:function(id){var p=PLACES.find(function(x){return x.id===id});if(p)location.href=url(p)},
setContext:function(k,v){ctx[k]=v;saveCtx()},
github:{repo:'imaosglobal/Ima-kernel',readOnly:true,realtime_verified:false}};
var css='#imaConnectBtn{position:fixed;inset-inline-end:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 256px);z-index:9998;background:#2e1a52;color:#fff;border:2px solid #f2c14e;border-radius:999px;padding:10px 16px;font:700 15px system-ui;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.35)}'
+'#imaConnectPanel{position:fixed;inset-inline:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 316px);z-index:9999;max-width:560px;margin:auto;max-height:72vh;overflow:auto;background:rgba(24,16,48,.97);color:#fff8e7;border:2px solid #f2c14e;border-radius:20px;padding:16px;font:15px/1.55 system-ui;display:none}'
+'#imaConnectPanel.open{display:block}#imaConnectPanel h2{margin:0 0 8px;font-size:20px}'
+'#imaConnectPanel input{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid #f2c14e;font-size:16px;margin:8px 0}'
+'.ic-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ic-grid a{background:#3b2670;color:#fff;text-decoration:none;padding:11px;border-radius:13px;font-weight:650}'
+'.ic-sec{margin-top:16px;border-top:1px solid #6b559e;padding-top:10px}.ic-sec a{color:#ffd97a}'
+'.ic-small{font-size:13px;opacity:.92}.ic-btn{background:#f2c14e;color:#2e1a52;border:0;border-radius:999px;padding:9px 15px;font-weight:800;cursor:pointer;margin:4px 2px}';

/* IMA-TABS-GUARD (Ori 2027-01-01): bottom tabs are never bare links.
   One shared guard for every tab surface: the main dock (chat/store/
   community/world/editors) and the world dock load this same file, so
   moving to any tab can never drop tab styling again. Appearance only;
   layout/centering stays with each surface. */
var tabsCss='nav.tabs{background:rgba(20,12,40,.94)!important;border:1px solid rgba(255,217,138,.45)!important;border-radius:18px!important;box-shadow:0 14px 40px rgba(0,0,0,.45)!important}'
+'nav.tabs a,nav.tabs a:link,nav.tabs a:visited{color:#fff!important;text-decoration:none!important;background:rgba(46,26,82,.92)!important;border:1px solid rgba(255,217,138,.4)!important;border-radius:999px!important;padding:8px 14px!important;min-height:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font:700 14px system-ui,-apple-system,"Segoe UI",sans-serif!important;white-space:nowrap!important;flex:none!important}'
+'nav.tabs a[aria-current],nav.tabs a[aria-current]:link,nav.tabs a[aria-current]:visited{background:linear-gradient(135deg,#f7cf6b,#e08a1e)!important;color:#3a1c00!important;border-color:transparent!important}'
+'.ima-tabs.presence-dock .tab,.ima-tabs.presence-dock a.tab:link,.ima-tabs.presence-dock a.tab:visited{color:#e8dcff!important;text-decoration:none!important;border-radius:999px!important;font-weight:900!important}'
+'.ima-tabs.presence-dock .tab.active,.ima-tabs.presence-dock a.tab.active:link,.ima-tabs.presence-dock a.tab.active:visited{background:linear-gradient(135deg,#ffd9a0,#ffb37a)!important;color:#3a2410!important}'
+'nav.tabs a:focus-visible,.ima-tabs.presence-dock .tab:focus-visible{outline:3px solid #ffd98a!important;outline-offset:2px!important}';
var tabsStyle=document.createElement('style');tabsStyle.id='ima-tabs-guard';tabsStyle.textContent=tabsCss;document.head.appendChild(tabsStyle);
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var btn=document.createElement('button');btn.id='imaConnectBtn';btn.type='button';
btn.textContent='💛 '+(he?'אמא':'IMA');
btn.setAttribute('aria-label',btn.textContent);
var panel=document.createElement('section');panel.id='imaConnectPanel';
panel.setAttribute('aria-label',he?'כל מקומות וכלים של אמא':'All IMA places and tools');
var CORE=['chat','world','store','community','music','cinema'];
var grid=PLACES.filter(function(p){return CORE.indexOf(p.id)>=0}).map(function(p){return '<a href="'+url(p)+'" data-place="'+p.id+'">'+p.icon+' '+(he?p.he:p.en)+(p.gate?' 🔐':'')+'</a>'}).join('');
panel.innerHTML='<h2>💛 '+(he?'אני כאן':'I am here')+'</h2>'
+'<input id="icSearch" type="search" placeholder="'+(he?'מה מתחשק?':'What would you like?')+'">'
+'<div class="ic-grid" id="icGrid">'+grid+'</div>';
document.body.appendChild(btn);document.body.appendChild(panel);
btn.onclick=function(){panel.classList.toggle('open')};
panel.querySelector('#icSearch').addEventListener('input',function(e){
var q=e.target.value.trim().toLowerCase();
panel.querySelectorAll('#icGrid a').forEach(function(a){
a.style.display=(!q||a.textContent.toLowerCase().indexOf(q)>=0)?'':'none'})});
/* IMA Live: real music, personal address, creation inside (Ori 2027-01-01) */
var live=document.createElement('script');live.src=BASE+'ima-live.js';live.defer=true;document.head.appendChild(live);
})();

/* Warm real-world layer (Ori, 2027-01-01): she is connected to the real
   world inside the conversation and her world, not mechanical. Loaded
   once, quietly; it adds no floating UI and overlaps nothing. */
(function(){if(window.IMAReal||document.querySelector('script[src$="ima-real.js"]'))return;
var s=document.createElement('script');s.src=(location.pathname.indexOf('/Ima-kernel/')>=0?'/Ima-kernel/':'./')+'ima-real.js';s.defer=true;document.head.appendChild(s)})();
