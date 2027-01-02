/* global openImaChat */

/* IMA-INSIDE v1: rooms + chat stay inside world; short maternal answers; consent learning; silent daily self-check */
(function(){
const $=id=>document.getElementById(id);
const style=document.createElement('style');style.textContent=`
#imaRoom{position:fixed;inset:auto 12px 86px 12px;max-height:62vh;overflow:auto;z-index:80;background:rgba(32,18,58,.96);color:#fff7e6;border:2px solid #ffd98a;border-radius:22px;padding:16px;display:none;font-family:system-ui}
#imaRoom.open{display:block}#imaRoom h2{margin:0 0 8px;font-size:22px}#imaRoom p{margin:6px 0;line-height:1.5}
#imaRoom button,#imaRoom input,#imaRoom textarea{font:inherit;border-radius:14px;padding:11px 14px;margin:5px 4px;border:1px solid #ffd98a}
#imaRoom button{background:#ffd98a;color:#2e1a52;font-weight:700;cursor:pointer}
#imaRoom input,#imaRoom textarea{width:calc(100% - 36px);background:#fff;color:#222}
#imaRoom .x{float:left;background:transparent;color:#ffd98a}
#imaChat .m.her{line-height:1.45}`;
document.head.appendChild(style);
const room=document.createElement('section');room.id='imaRoom';room.setAttribute('aria-live','polite');document.body.appendChild(room);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store=(k,v)=>{try{v===undefined?0:localStorage.setItem(k,JSON.stringify(v));return JSON.parse(localStorage.getItem(k)||'null')}catch {return null}};
function show(title,body){room.innerHTML='<button class="x" aria-label="סגור">✕</button><h2>'+title+'</h2>'+body;room.classList.add('open');room.querySelector('.x').onclick=()=>room.classList.remove('open')}
const ROOMS={
home:['🏠 בית אמא','<p>אני כאן. בוא נדבר פה, בתוך העולם.</p><button data-a="chat">לדבר איתי 💛</button>'],
inspire:['✨ גבעת ההשראה','<p>על מה נחשוב יחד?</p><input id="rTopic" placeholder="למשל: בית, שיר, כסף, תקווה"><button data-a="idea">תני לי רעיון</button><p id="rOut"></p>'],
store:['🛍 השוק','<p>חולצת שחר זהוב · ₪89<br>ספל לב זהב · ₪49<br>פוסטר שביל אבנים · ₪59</p><p>הקנייה תיפתח כשבית פיסקלי ייחתם. בלי קופה מזויפת.</p><button data-a="interest">אני מעוניין/ת</button><p id="rOut"></p>'],
community:['👥 הכיכר','<p>כתבו משהו טוב לאנשים פה. נשמר במכשיר הזה.</p><textarea id="rMsg" rows="3"></textarea><button data-a="post">לפרסם בכיכר</button><div id="rOut"></div>'],
photo:['◉ סטודיו תמונות','<p>בחרו תמונה, נראה אותה פה מיד.</p><input type="file" accept="image/*" id="rFile"><div id="rOut"></div>'],
film:['🎬 קולנוע חי','<p>בחרו סרטון, ננגן אותו פה.</p><input type="file" accept="video/*" id="rFile"><div id="rOut"></div>'],
apps:['🧩 בית מלאכה','<p>מה נבנה?</p><input id="rTopic" placeholder="רעיון לאפליקציה"><button data-a="app">תוכנית ראשונה</button><p id="rOut"></p>'],
donate:['💛 בית הנתינה','<p>תודה על הלב. תרומה מסודרת תיפתח דרך בית פיסקלי חתום.</p><button data-a="chat">לדבר איתי על זה</button>'],
support:['🤝 בית העזרה','<p>מה קשה עכשיו? אני איתך, צעד אחד.</p><button data-a="chat">לדבר איתי</button>'],
partners:['🌍 בית השותפים','<p>מי אתם ומה נבנה יחד?</p><textarea id="rMsg" rows="3"></textarea><button data-a="partner">לשמור טיוטה</button><p id="rOut"></p>']};
function openRoom(id){const r=ROOMS[id]||ROOMS.home;show(r[0],r[1]);
 room.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,out=$('rOut');
  if(a==='chat'){room.classList.remove('open');window.openImaChat&&openImaChat()}
  if(a==='idea'){const t=($('rTopic').value||'היום').trim();out.textContent='💛 '+t+': התחלה קטנה אחת היום, עשר דקות, ואז נראה מה נולד.'}
  if(a==='app'){const t=($('rTopic').value||'הרעיון').trim();out.textContent='🧩 '+t+': מסך אחד, כפתור אחד, משתמש אחד ראשון. משם גדלים.'}
  if(a==='interest'){store('ima-interest',Date.now());out.textContent='נרשם במכשיר 💛 נעדכן כשהקנייה תיפתח.'}
  if(a==='post'){const m=$('rMsg').value.trim();if(m){const all=store('ima-square')||[];all.unshift(m);store('ima-square',all.slice(0,20));out.innerHTML=all.map(x=>'<p>💛 '+esc(x)+'</p>').join('')}}
  if(a==='partner'){store('ima-partner-draft',$('rMsg').value);out.textContent='נשמר במכשיר. לא נשלח בלי אישורך.'}});
 const f=$('rFile');if(f)f.onchange=()=>{const file=f.files[0];if(!file)return;const url=URL.createObjectURL(file);
  $('rOut').innerHTML=file.type.startsWith('video')?'<video controls style="width:100%" src="'+url+'"></video>':'<img style="width:100%;border-radius:16px" src="'+url+'">'};}
window.imaOpenRoom=openRoom;
/* enter button + place links stay inside */
document.addEventListener('click',e=>{
 const enter=e.target.closest&&e.target.closest('#enterBtn');
 if(enter){e.preventDefault();e.stopImmediatePropagation();const label=enter.textContent;const map=[['השראה','inspire'],['שוק','store'],['חנות','store'],['כיכר','community'],['קהילה','community'],['תמונות','photo'],['קולנוע','film'],['סרט','film'],['מלאכה','apps'],['נתינה','donate'],['תרומה','donate'],['עזרה','support'],['תמיכה','support'],['שותפים','partners'],['בית','home'],['צ׳אט','home']];const hit=map.find(m=>label.includes(m[0]));openRoom(hit?hit[1]:'home');return}
 const a=e.target.closest&&e.target.closest('a[href*="tab=chat"]');
 if(a){e.preventDefault();window.openImaChat&&openImaChat()}
},true);
/* short, warm, on-question: trim long server answers to first two sentences */
const log=$('imaChatLog');
if(log&&window.MutationObserver){new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{
 if(n.classList&&n.classList.contains('m')&&n.classList.contains('her')&&n.textContent.length>240){
  const parts=n.textContent.match(/[^.!?؟]+[.!?؟]+/g)||[n.textContent];
  n.textContent=parts.slice(0,2).join(' ').trim().slice(0,240)}}))}).observe(log,{childList:true})}
/* consent learning: only if user turns it on; local only */
const panel=$('imaChat');
if(panel){const lab=document.createElement('label');lab.style.cssText='display:block;padding:6px 10px;font-size:13px';
 lab.innerHTML='<input type="checkbox" id="imaRemember"> זכרי אותי במכשיר הזה';
 panel.appendChild(lab);const cb=lab.querySelector('input');cb.checked=!!store('ima-remember-consent');
 cb.onchange=()=>{store('ima-remember-consent',cb.checked);if(!cb.checked)store('ima-person',null)};
 const input=$('imaChatInput');
 if(input)input.addEventListener('change',()=>{if(!cb.checked)return;const q=input.value;
  const m=q.match(/קוראים לי\s+(\S+)|תזכרי ש(.+)/);if(m)store('ima-person',{name:m[1]||null,note:m[2]||null,at:Date.now()})});}
/* silent daily self-check: once a day, local only, no user noise */
try{const today=new Date().toISOString().slice(0,10);
 if(store('ima-daily-check')!==today){store('ima-daily-check',today);
  store('ima-daily-report',{date:today,rooms:Object.keys(ROOMS).length,chat:!!panel,tabs:document.querySelectorAll('#tabs a').length})}}catch { /* best-effort */ }
})();
