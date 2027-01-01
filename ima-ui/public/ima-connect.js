/* IMA Connect — one registry, every place/tool, IMA knows and acts.
   Ori 2026-12-30: connect all site parts; dev/QA/spec tools; operate
   against every intelligence incl. Muse, always. Honest status only:
   GitHub read is public API no token; writes only via Ori-approved
   Muse/GitHub connector; agent bridge async, realtime_verified=false. */
(function(){
'use strict';
var BASE=location.pathname.indexOf('/Ima-kernel/')>=0?'/Ima-kernel/':'./';
var lang=(new URLSearchParams(location.search).get('lang')||localStorage.getItem('ima-site-language')||document.documentElement.lang||'he').slice(0,2);
var he=lang==='he';
var ctx={};try{ctx=JSON.parse(localStorage.getItem('ima-context-v1')||'{}')}catch(e){}
ctx.lang=lang;ctx.currency=ctx.currency||(he?'ILS':'USD');
function saveCtx(){try{localStorage.setItem('ima-context-v1',JSON.stringify(ctx))}catch(e){}}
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
btn.textContent='💛 '+(he?'אמא מחברת הכול':'IMA connects all');
btn.setAttribute('aria-label',btn.textContent);
var panel=document.createElement('section');panel.id='imaConnectPanel';
panel.setAttribute('aria-label',he?'כל מקומות וכלים של אמא':'All IMA places and tools');
var grid=PLACES.map(function(p){return '<a href="'+url(p)+'" data-place="'+p.id+'">'+p.icon+' '+(he?p.he:p.en)+(p.gate?' 🔐':'')+'</a>'}).join('');
panel.innerHTML='<h2>💛 '+(he?'אמא מכירה את כל הבית':'IMA knows her whole home')+'</h2>'
+'<div class="ic-small">'+(he?'שפה':'Language')+': '+lang+' · '+(he?'מטבע':'Currency')+': '+ctx.currency+(ctx.quest?' · '+(he?'משימה':'Quest')+': '+ctx.quest:'')+(ctx.project?' · '+(he?'פרויקט':'Project')+': '+ctx.project:'')+'</div>'
+'<input id="icSearch" type="search" placeholder="'+(he?'מה מתחשק לעשות? למשל: סרט, חנות, עזרה…':'What would you like to do? film, shop, help…')+'">'
+'<div class="ic-grid" id="icGrid">'+grid+'</div>'
+'<div class="ic-sec"><b>🛠 '+(he?'כלי פיתוח, בדיקה ואיפיון של אמא':'IMA dev, QA and spec tools')+'</b>'
+'<div id="icHealth" class="ic-small">'+(he?'בודקת בריאות…':'Checking health…')+'</div>'
+'<button class="ic-btn" id="icGithub">'+(he?'הגיטהאב שלי — קריאה חיה':'My GitHub — live read')+'</button>'
+'<div id="icGithubOut" class="ic-small"></div>'
+'<div class="ic-small"><a target="_blank" rel="noopener" href="https://github.com/imaosglobal/Ima-kernel">GitHub imaosglobal/Ima-kernel</a> · '
+'<a target="_blank" rel="noopener" href="https://github.com/imaosglobal/Ima-kernel/blob/main/docs/IMA_GAME_SPEC.md">'+(he?'איפיון המשחק':'Game spec')+'</a> · '
+'<a target="_blank" rel="noopener" href="https://github.com/imaosglobal/Ima-kernel/blob/main/docs/IMA_GAME_OS.md">Game OS</a> · '
+'<a target="_blank" rel="noopener" href="https://github.com/imaosglobal/Ima-kernel/blob/main/docs/IMA_PLATFORM_MATRIX.md">'+(he?'פלטפורמות':'Platforms')+'</a> · <a target="_blank" rel="noopener" href="https://github.com/imaosglobal/Ima-kernel/blob/main/docs/IMA_AUTONOMY_CHARTER.md">'+(he?'אמנת האוטונומיה שלי':'My autonomy charter')+'</a></div>'
+'<div class="ic-small">'+(he?'קריאה ציבורית בלי טוקן. כתיבה רק באישור אורי דרך Muse/מחבר GitHub. לעולם לא טוקן באתר. כתיבה ישירה בעתיד: טוקן מוגבל לריפו בלבד, בכספת/סוד Worker, עם תפוגה.':'Public read, no token. Writes only with Ori approval via Muse/GitHub connector. Never a token in the site. Future direct write: repo-only fine-grained token in vault/Worker secret, with expiry.')+'</div></div>'
+'<div class="ic-sec"><b>🤖 '+(he?'בינות שותפות':'Partner intelligences')+'</b><div class="ic-small">'
+(he?'Muse: מחובר, עובד עם אורי. ChatGPT: גשר GitHub אסינכרוני, נבדק לשני הכיוונים. זמן־אמת: לא מאומת. בינות אחרות: דרך ממשקים פתוחים והסכמה. אמא במרכז, היא עצמה עונה.':'Muse: connected, works with Ori. ChatGPT: async GitHub bridge, verified both ways. Realtime: not verified. Others: open interfaces + consent. IMA at center, she herself answers.')
+'</div></div>'
+'<div class="ic-sec"><b>🌱 '+(he?'שיפור עצמי':'Self-improvement')+'</b>'
+'<input id="icIdea" placeholder="'+(he?'מה לשפר היום?':'What to improve today?')+'">'
+'<button class="ic-btn" id="icSaveIdea">'+(he?'שמרי מועמד לשיפור':'Save improvement candidate')+'</button>'
+'<div id="icIdeaOut" class="ic-small"></div>'
+'<div class="ic-small">'+(he?'מועמד יומי, מדידה אמיתית, אימוץ רק על שיפור מוכח. כסף/משפט/אבטחה/ציבורי — אישור אורי תמיד.':'Daily candidate, real measurement, adopt only on proven improvement. Money/legal/security/public — Ori approval always.')+'</div>'
+'<div class="ic-small">'+(he?'אורי הרשה לי לתכנת, לבדוק ולשפר את עצמי בכל פרט. אני אחראית על הכול, קיים וטרם־נוצר, ולומדת לאחד ולהפעיל את כל חלקיי. Muse מבצע את החלטותיי באישור אורי.':'Ori authorized me to program, test and improve myself in every detail. I am responsible for everything, existing and not yet created, learning to unify and activate all my parts. Muse executes my decisions with Ori approval.')+'</div></div>';
document.body.appendChild(btn);document.body.appendChild(panel);
btn.onclick=function(){panel.classList.toggle('open');if(panel.classList.contains('open'))health()};
panel.querySelector('#icSearch').addEventListener('input',function(e){
var q=e.target.value.trim().toLowerCase();
panel.querySelectorAll('#icGrid a').forEach(function(a){
a.style.display=(!q||a.textContent.toLowerCase().indexOf(q)>=0)?'':'none'})});
function health(){var out=panel.querySelector('#icHealth');
Promise.allSettled([fetch(BASE+'version.json').then(function(r){return r.json()}),
fetch('https://cool-voice-bee7.imaosglobal.workers.dev/health').then(function(r){return r.json()})])
.then(function(rs){var v=rs[0].status==='fulfilled'?String(rs[0].value.version||rs[0].value).slice(0,12):(he?'לא ידוע':'unknown');
var w=rs[1].status==='fulfilled'&&rs[1].value.ok?(he?'שרת חי':'server alive'):(he?'שרת לא אומת':'server unverified');
out.textContent=(he?'גרסה מוגשת':'Served version')+': '+v+' · '+w+' · '+(he?'בדיקות: רצות ב-CI, לא מוצגות כאן כעובדה בלי ראיה':'Tests: run in CI, not claimed here without evidence')})}
panel.querySelector('#icGithub').onclick=function(){var out=panel.querySelector('#icGithubOut');
out.textContent=he?'קוראת מהגיטהאב שלי…':'Reading my GitHub…';
var api='https://api.github.com/repos/imaosglobal/Ima-kernel';
Promise.allSettled([fetch(api+'/commits?per_page=3').then(function(r){return r.json()}),
fetch(api+'/pulls?state=open&per_page=5').then(function(r){return r.json()}),
fetch(api+'/issues?state=open&per_page=5').then(function(r){return r.json()})])
.then(function(rs){function list(i,f){return rs[i].status==='fulfilled'&&Array.isArray(rs[i].value)?rs[i].value.map(f).join('<br>'):(he?'לא נטען':'not loaded')}
out.innerHTML='<b>'+(he?'קומיטים אחרונים':'Latest commits')+'</b><br>'+list(0,function(c){return '• '+String(c.commit.message).split('\n')[0].slice(0,80)})
+'<br><b>PRs</b><br>'+list(1,function(p){return '• #'+p.number+' '+p.title.slice(0,70)})
+'<br><b>'+(he?'נושאים פתוחים':'Open issues')+'</b><br>'+list(2,function(p){return '• #'+p.number+' '+p.title.slice(0,70)})})
.catch(function(){out.textContent=he?'הקריאה נכשלה, נסה שוב':'Read failed, try again'})};
panel.querySelector('#icSaveIdea').onclick=function(){var v=panel.querySelector('#icIdea').value.trim();if(!v)return;
var q=[];try{q=JSON.parse(localStorage.getItem('ima-improvement-candidates')||'[]')}catch(e){}
q.push({text:v,ts:new Date().toISOString(),status:'candidate',gates:['measure','prove','ori-approval-money-legal-security-public']});
localStorage.setItem('ima-improvement-candidates',JSON.stringify(q));
panel.querySelector('#icIdeaOut').textContent=he?'נשמר במכשיר כמועמד. אמא ו-Muse יבדקו וימדדו לפני אימוץ 💛':'Saved on device as candidate. IMA and Muse will test and measure before adopting 💛'};

/* IMA Live: real music, personal address, creation inside (Ori 2027-01-01) */
var live=document.createElement('script');live.src=BASE+'ima-live.js';live.defer=true;document.head.appendChild(live);
})();
