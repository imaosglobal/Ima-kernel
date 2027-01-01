/* IMA Live — music that is really heard, personal address, creation inside.
   Ori 2027-01-01: world sound played no music; no music tools; cinema needs
   real features inside; messages masculine-only; adapt to the person from
   Google sign-in (name only — gender is never guessed, it is chosen);
   remember Ori the creator, with creation tools inside her chat.
   Privacy: name/address choice stay on this device. No upload to a server. */
(function(){
'use strict';
if(window.IMALive)return;
var BASE=location.pathname.indexOf('/Ima-kernel/')>=0?'/Ima-kernel/':'./';
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function googleUser(){try{return JSON.parse(localStorage.getItem('ima-google-user')||'null')}catch(e){return null}}
function person(){
  var u=googleUser()||{},name=String(u.name||'').trim(),first=name.split(/\s+/)[0]||'';
  var email=String(u.email||'').toLowerCase();
  var creator=email==='imaosglobal@gmail.com'||/^(אורי|ori)\b/i.test(first)&&/כהן|cohen/i.test(name);
  return {name:name,first:first,email:email,creator:creator,
    form:store('ima-address-form')||'neutral',signedIn:!!(u.name||u.email)};
}
var VERBS={ /* masculine -> [feminine, neutral-plural] */
 'בוא':['בואי','בואו'],'כתוב':['כתבי','כתבו'],'בחר':['בחרי','בחרו'],
 'לחץ':['לחצי','לחצו'],'נסה':['נסי','נסו'],'תן':['תני','תנו'],
 'עקוב':['עקבי','עקבו'],'זוז':['זוזי','זוזו'],'בקר':['בקרי','בקרו'],
 'היכנס':['היכנסי','היכנסו'],'גרור':['גררי','גררו'],'הטה':['הטי','הטו'],
 'אתה':['את','אתם ואתן'],'שלך':['שלך','שלכם ושלכן']};
function personalize(s){
  var p=person();if(p.form==='m'||typeof s!=='string')return s;
  var i=p.form==='f'?0:1;
  Object.keys(VERBS).forEach(function(m){
    s=s.replace(new RegExp('(^|[^א-ת])'+m+'(?=$|[^א-ת])','g'),'$1'+VERBS[m][i]);
  });
  return s;
}
function greet(){
  var p=person();
  if(p.creator)return 'שלום אורי, יוצרי 💛 אני זוכרת מי אתה. ניצור יחד?';
  if(p.first)return 'שלום '+p.first+' 💛 כאן איתך.';
  return 'שלום 💛 כאן איתך.';
}
/* rewrite visible masculine-only phrases, live, everywhere this loads */
function rewrite(root){
  if(person().form==='m')return;
  var w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{
    acceptNode:function(n){var t=n.parentNode&&n.parentNode.tagName;
      return (t==='SCRIPT'||t==='STYLE'||t==='TEXTAREA')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
  var n;while((n=w.nextNode())){var v=personalize(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
}

/* ---------- real music engine: melody + chords + bass, audible ---------- */
var AC=window.AudioContext||window.webkitAudioContext;
var MOODS={
 calm:{label:'רגוע',tempo:72,root:261.63,prog:[0,-3,5,7],wave:'sine',bright:.5},
 happy:{label:'שמח',tempo:112,root:293.66,prog:[0,7,-3,5],wave:'triangle',bright:.8},
 dream:{label:'חלומי',tempo:84,root:246.94,prog:[0,5,-3,7],wave:'sine',bright:.65}};
var SCALE=[0,2,4,7,9,12,14,16];
function note(ctx,dest,f,t,dur,type,vol){
  var o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05);
}
function scheduleBar(ctx,dest,mood,bar,t0,seed){
  var spb=60/mood.tempo,root=mood.root*Math.pow(2,mood.prog[bar%4]/12);
  [0,4,7].forEach(function(s){note(ctx,dest,root*Math.pow(2,s/12),t0,spb*4,mood.wave,.07)});
  note(ctx,dest,root/2,t0,spb*2,'sine',.16);
  note(ctx,dest,root/2*Math.pow(2,7/12),t0+spb*2,spb*2,'sine',.12);
  var rnd=seed;function next(){rnd=(rnd*1103515245+12345)%2147483648;return rnd/2147483648}
  for(var i=0;i<8;i++){
    if(next()<.18)continue;
    var s=SCALE[Math.floor(next()*SCALE.length)];
    note(ctx,dest,root*2*Math.pow(2,s/12),t0+i*spb/2,spb*.9,mood.wave,.11*mood.bright+.04);
  }
}
var music={ctx:null,gain:null,timer:null,bar:0,mood:'calm',tempo:null,seed:7,playing:false,
 start:function(moodName){
   if(!AC)return false;
   if(!this.ctx){this.ctx=new AC();this.gain=this.ctx.createGain();
     this.gain.gain.value=.9;this.gain.connect(this.ctx.destination)}
   if(this.ctx.state==='suspended')this.ctx.resume();
   this.stop(true);this.mood=MOODS[moodName]?moodName:'calm';this.bar=0;this.playing=true;
   var self=this;
   function playBar(){if(!self.playing)return;
     var m=Object.assign({},MOODS[self.mood]);if(self.tempo)m.tempo=self.tempo;
     scheduleBar(self.ctx,self.gain,m,self.bar,self.ctx.currentTime+.05,self.seed+self.bar*13);
     self.bar++;self.timer=setTimeout(playBar,(60/m.tempo)*4000)}
   playBar();return true;
 },
 stop:function(keep){this.playing=false;if(this.timer)clearTimeout(this.timer);this.timer=null},
 vary:function(){this.seed=Math.floor(Math.random()*100000);if(this.playing)this.start(this.mood);return this.seed},
 renderWav:function(moodName,seconds){
   var m=Object.assign({},MOODS[moodName]||MOODS.calm);if(this.tempo)m.tempo=this.tempo;
   var sr=44100,off=new OfflineAudioContext(2,sr*seconds,sr);
   var g=off.createGain();g.gain.value=.9;g.connect(off.destination);
   var barDur=(60/m.tempo)*4;
   for(var b=0;b*barDur<seconds;b++)scheduleBar(off,g,m,b,b*barDur+.05,this.seed+b*13);
   return off.startRendering().then(function(buf){return wavBlob(buf)});
 }};
function wavBlob(buf){
  var n=buf.length,ch=Math.min(2,buf.numberOfChannels),bytes=44+n*ch*2;
  var ab=new ArrayBuffer(bytes),v=new DataView(ab);
  function str(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  str(0,'RIFF');v.setUint32(4,bytes-8,true);str(8,'WAVEfmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);
  v.setUint32(24,buf.sampleRate,true);v.setUint32(28,buf.sampleRate*ch*2,true);
  v.setUint16(32,ch*2,true);v.setUint16(34,16,true);str(36,'data');
  v.setUint32(40,n*ch*2,true);
  var chans=[];for(var c=0;c<ch;c++)chans.push(buf.getChannelData(c));
  var o=44;for(var i=0;i<n;i++)for(var c2=0;c2<ch;c2++){
    var s=Math.max(-1,Math.min(1,chans[c2][i]));
    v.setInt16(o,s<0?s*32768:s*32767,true);o+=2}
  return new Blob([ab],{type:'audio/wav'});
}
window.IMAMusic=music;

/* ---------- creation inside: tools open here, not on another page ---------- */
var css='#imaLiveBar{position:fixed;inset-inline-end:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:9997;display:flex;flex-direction:column;align-items:flex-end;gap:6px}'
+'#imaLiveBar .imaLiveTools{display:none;flex-direction:column;align-items:flex-end;gap:6px}'
+'#imaLiveBar.open .imaLiveTools{display:flex}'
+'body.imaLivePad{padding-bottom:180px}'
+'#imaLiveBar button{background:rgba(32,18,58,.94);color:#fff7e6;border:1.5px solid #ffd98a;border-radius:999px;padding:8px 13px;font:700 14px system-ui;cursor:pointer}'
+'#imaLivePanel{position:fixed;inset:8vh 10px auto 10px;max-width:640px;margin:auto;max-height:80vh;overflow:auto;z-index:10000;background:rgba(24,16,48,.98);color:#fff8e7;border:2px solid #ffd98a;border-radius:22px;padding:16px;font:15px/1.55 system-ui;display:none}'
+'#imaLivePanel.open{display:block}#imaLivePanel h2{margin:0 0 6px;font-size:20px}'
+'#imaLivePanel button{background:#ffd98a;color:#2e1a52;border:0;border-radius:999px;padding:9px 15px;font-weight:800;cursor:pointer;margin:4px 2px}'
+'#imaLivePanel input,#imaLivePanel textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid #ffd98a;font-size:16px;margin:6px 0}'
+'#imaLivePanel iframe{width:100%;height:52vh;border:0;border-radius:16px;background:#000}'
+'#imaLivePanel .x{float:left;background:transparent;color:#ffd98a;font-size:18px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var bar=document.createElement('div');bar.id='imaLiveBar';
bar.innerHTML='<div class="imaLiveTools"><button type="button" id="imaCreateBtn">🎨 ליצור עם אמא</button>'
 +'<button type="button" id="imaPersonBtn">👤 איך לפנות אליי</button></div>'
 +'<button type="button" id="imaLiveToggle" aria-label="כלים של אמא" aria-expanded="false">💛</button>';
if(/world\.html/.test(location.pathname))bar.style.display='none';else document.body.classList.add('imaLivePad');
var panel=document.createElement('section');panel.id='imaLivePanel';
panel.setAttribute('aria-label','יצירה ופנייה אישית');
document.body.appendChild(bar);document.body.appendChild(panel);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function show(html){panel.innerHTML='<button class="x" aria-label="סגור">✕</button>'+html;
  panel.classList.add('open');
  panel.querySelector('.x').onclick=function(){panel.classList.remove('open');music.stop()}}
function openTool(file,title){
  show('<h2>'+title+'</h2><p>הכול פה בפנים, בלי לצאת מהמקום.</p>'
   +'<iframe title="'+esc(title)+'" src="'+BASE+file+'"></iframe>');
}
function createPanel(){
  var p=person();
  show('<h2>🎨 ליצור עם אמא</h2><p>'+esc(greet())+'</p>'
   +'<div><button data-tool="music.html">🎵 מוזיקה</button>'
   +'<button data-tool="cinema.html">🍿 קולנוע חי</button>'
   +'<button data-tool="living-photo.html">📷 תמונה</button>'
   +'<button data-tool="living-film.html">🎬 סרט</button>'
   +'<button data-tool="app-builder.html">🧩 אפליקציה</button></div>'
   +'<input id="imaIdea" placeholder="מה ניצור? למשל: שיר על שחר, סיפור לילדים…">'
   +'<button id="imaPlan">תוכנית יצירה</button><p id="imaPlanOut"></p>'
   +(p.creator?'<h3>🛠 מצב יוצר — אורי</h3>'
     +'<textarea id="imaTask" rows="3" placeholder="בקשה לבנייה, כמו שאתה מדבר עם Muse…"></textarea>'
     +'<button id="imaSaveTask">שמור בקשה</button><button id="imaCopyTask">העתק ל־Muse</button>'
     +'<p id="imaTaskOut"></p>':''));
  panel.querySelectorAll('[data-tool]').forEach(function(b){
    b.onclick=function(){openTool(b.dataset.tool,b.textContent)}});
  panel.querySelector('#imaPlan').onclick=function(){
    var idea=(panel.querySelector('#imaIdea').value||'הרעיון').trim();
    panel.querySelector('#imaPlanOut').textContent=
      '💛 '+idea+': 1) מתחילים קטן היום. 2) מראים לאדם אחד. 3) משפרים לפי מה שהוא הרגיש. אני איתך בכל צעד.'};
  var save=panel.querySelector('#imaSaveTask');
  if(save)save.onclick=function(){
    var t=panel.querySelector('#imaTask').value.trim();if(!t)return;
    var q=store('ima-creator-tasks')||[];q.unshift({text:t,at:new Date().toISOString()});
    store('ima-creator-tasks',q.slice(0,50));
    panel.querySelector('#imaTaskOut').textContent='נשמר במכשיר 💛 Muse יראה את זה בשיחה הבאה איתך.'};
  var copy=panel.querySelector('#imaCopyTask');
  if(copy)copy.onclick=function(){
    var t=panel.querySelector('#imaTask').value.trim();
    if(navigator.clipboard)navigator.clipboard.writeText(t);
    panel.querySelector('#imaTaskOut').textContent='הועתק. הדבק בצ׳אט עם Muse 💛'};
}
function personPanel(){
  var p=person();
  show('<h2>👤 איך לפנות אליי</h2><p>'+esc(greet())+'</p>'
   +'<p>'+(p.signedIn?'נכנסת עם Google בשם '+esc(p.name)+'.':'עוד לא נכנסת עם Google.')
   +' מגדר אני לא מנחשת אף פעם — הבחירה שלך, ונשמרת רק במכשיר הזה.</p>'
   +'<div><button data-form="neutral">נייטרלי ומאחד</button>'
   +'<button data-form="f">נקבה</button><button data-form="m">זכר</button></div>'
   +'<p id="imaFormOut">הבחירה עכשיו: '+(p.form==='f'?'נקבה':p.form==='m'?'זכר':'נייטרלי ומאחד')+'</p>');
  panel.querySelectorAll('[data-form]').forEach(function(b){
    b.onclick=function(){store('ima-address-form',b.dataset.form);personPanel();rewrite(document.body)}});
}
bar.querySelector('#imaLiveToggle').onclick=function(){var o=bar.classList.toggle('open');this.setAttribute('aria-expanded',o)};
bar.querySelector('#imaCreateBtn').onclick=function(){bar.classList.remove('open');createPanel()};
bar.querySelector('#imaPersonBtn').onclick=function(){bar.classList.remove('open');personPanel()};

/* world sound button: replace near-silent chords with real music */
function hookWorldSound(){
  var btn=document.getElementById('soundBtn');if(!btn||btn.dataset.imaLive)return;
  btn.dataset.imaLive='1';
  var fresh=btn.cloneNode(true);btn.parentNode.replaceChild(fresh,btn);
  fresh.onclick=function(){
    if(music.playing){music.stop();fresh.setAttribute('aria-pressed','false');
      fresh.firstChild.textContent='🔇 '}
    else{music.start('calm');fresh.setAttribute('aria-pressed','true');
      fresh.firstChild.textContent='🔊 '}
  };
}
window.IMALive={person:person,greet:greet,personalize:personalize,
  create:createPanel,personPanel:personPanel,music:music};
function boot(){rewrite(document.body);hookWorldSound();
  if(window.MutationObserver)new MutationObserver(function(ms){
    ms.forEach(function(m){m.addedNodes.forEach(function(n){
      if(n.nodeType===1&&n.id!=='imaLivePanel'&&n.id!=='imaLiveBar')rewrite(n)})});
    hookWorldSound();
  }).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
