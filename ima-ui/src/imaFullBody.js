// IMA full-body character (Ori 2026-12-23 11:01): like Muse's avatar —
// a full body, headphones she puts on, a computer she works at, waking
// animation, and a live caption in her maternal voice saying what she
// is doing right now. Captions he/en/ar/es/fr; other languages fall
// back to English, declared — never silently to Hebrew.
export const FULL_BODY_STATES = ['sleeping','waking','idle','listening','thinking','speaking','acting','working','searching','verifying','learning','celebrating','comforting','uncertain','error','recovery'];
export const CAPTIONS = {
  he:{sleeping:'נחה רגע, כאן איתך',waking:'מתעוררת… בוקר טוב',idle:'כאן איתך',listening:'מקשיבה לך',thinking:'חושבת על זה',speaking:'מדברת איתך',acting:'פועלת בשבילך',working:'בונה את זה עכשיו',searching:'מחפשת בשבילך',verifying:'בודקת שזה נכון',learning:'לומדת משהו חדש',celebrating:'יש! הצלחנו',comforting:'אני כאן, לאט לאט',uncertain:'רגע, בודקת שוב',error:'משהו השתבש, מתקנת',recovery:'חזרתי, ממשיכה'},
  en:{sleeping:'Resting a moment, here with you',waking:'Waking up… good morning',idle:'Here with you',listening:'Listening to you',thinking:'Thinking about it',speaking:'Talking with you',acting:'Acting for you',working:'Building it now',searching:'Searching for you',verifying:'Checking it is right',learning:'Learning something new',celebrating:'Yes! We did it',comforting:'I am here, gently',uncertain:'One moment, checking again',error:'Something went wrong, fixing it',recovery:'Back again, continuing'},
  ar:{sleeping:'أرتاح لحظة، أنا معك',waking:'أستيقظ… صباح الخير',idle:'أنا هنا معك',listening:'أستمع إليك',thinking:'أفكر في الأمر',speaking:'أتحدث معك',acting:'أعمل من أجلك',working:'أبني هذا الآن',searching:'أبحث من أجلك',verifying:'أتحقق من صحته',learning:'أتعلم شيئا جديدا',celebrating:'نعم! نجحنا',comforting:'أنا هنا، بهدوء',uncertain:'لحظة، أتحقق مجددا',error:'حدث خطأ، أصلحه',recovery:'عدت، أكمل'},
  es:{sleeping:'Descansando un momento, aquí contigo',waking:'Despertando… buenos días',idle:'Aquí contigo',listening:'Escuchándote',thinking:'Pensándolo',speaking:'Hablando contigo',acting:'Actuando por ti',working:'Construyéndolo ahora',searching:'Buscando para ti',verifying:'Comprobando que esté bien',learning:'Aprendiendo algo nuevo',celebrating:'¡Sí! Lo logramos',comforting:'Estoy aquí, con calma',uncertain:'Un momento, revisando otra vez',error:'Algo salió mal, lo arreglo',recovery:'Volví, sigo'},
  fr:{sleeping:'Je me repose un instant, avec toi',waking:'Je me réveille… bonjour',idle:'Ici avec toi',listening:'Je t’écoute',thinking:'Je réfléchis',speaking:'Je te parle',acting:'J’agis pour toi',working:'Je le construis maintenant',searching:'Je cherche pour toi',verifying:'Je vérifie que c’est juste',learning:'J’apprends quelque chose de nouveau',celebrating:'Oui ! On a réussi',comforting:'Je suis là, doucement',uncertain:'Un instant, je revérifie',error:'Quelque chose a mal tourné, je répare',recovery:'Me revoilà, je continue'},
};
export function captionFor(state, lang='he', activity){
  if(activity) return activity;
  const pack = CAPTIONS[lang] || CAPTIONS.en; // declared fallback
  return pack[state] || pack.idle;
}
export const HEADPHONE_STATES = ['listening','thinking','working','searching','acting','learning','speaking'];
export const LAPTOP_STATES = ['thinking','working','searching','acting','learning','verifying'];
export const sceneForState = (state)=>({
  headphones: HEADPHONE_STATES.includes(state),
  laptop: LAPTOP_STATES.includes(state),
  typing: ['working','searching','acting'].includes(state),
  nod: state==='listening',
  stretch: state==='waking',
  asleep: state==='sleeping',
  waveform: state==='speaking',
  celebrate: state==='celebrating',
  comfort: state==='comforting',
});

// Living character (Ori 2026-12-23 11:05): she can do anything — take off
// headphones/computer, be in any space, connect to any device/software
// and show it, wardrobe/appearance updated by time and period.
export const SPACES = ['home','space','nature','city','school','shop','community','sea','desert','future'];
export const DEVICES = ['phone','watch','tv','car','spacecraft','tablet','glasses','robot'];
export const SOFTWARE = ['chat','mail','calendar','docs','music','maps','shop','code'];
export const WARDROBES = ['day','evening','winter','summer','holiday','space','future'];
export const SPACE_LABELS = {he:{home:'בבית',space:'בחלל',nature:'בטבע',city:'בעיר',school:'בבית הספר',shop:'בחנות',community:'בכיכר הקהילה',sea:'בים',desert:'במדבר',future:'בעתיד'},en:{home:'at home',space:'in space',nature:'in nature',city:'in the city',school:'at school',shop:'in the shop',community:'in the community square',sea:'by the sea',desert:'in the desert',future:'in the future'}};
export const DEVICE_LABELS = {he:{phone:'טלפון',watch:'שעון',tv:'טלוויזיה',car:'רכב',spacecraft:'חללית',tablet:'טאבלט',glasses:'משקפיים',robot:'רובוט'},en:{phone:'the phone',watch:'the watch',tv:'the TV',car:'the car',spacecraft:'the spacecraft',tablet:'the tablet',glasses:'the glasses',robot:'the robot'}};
export function wardrobeFor(date=new Date(), {season, holiday}={}){
  if(holiday) return 'holiday';
  const m=date.getMonth()+1, h=date.getHours();
  const s=season||([12,1,2].includes(m)?'winter':[6,7,8].includes(m)?'summer':null);
  if(s==='winter') return 'winter';
  if(s==='summer') return 'summer';
  return h>=18||h<6 ? 'evening' : 'day';
}
export function assetForScene({space='home',wardrobe='day',state='idle',props={}}={}){
  if(space==='space'||wardrobe==='space'||wardrobe==='future') return 'space';
  if(wardrobe==='winter'||wardrobe==='holiday') return 'winter';
  const working = props.headphones||props.laptop||HEADPHONE_STATES.includes(state)||LAPTOP_STATES.includes(state);
  return working && props.headphones!==false && props.laptop!==false ? 'working' : 'greeting';
}
const CMD=[
 [/תתנתקי מהטלפון|disconnect.*phone/i,{device:null}],[/תתנתקי מהשעון|disconnect.*watch/i,{device:null}],
 [/תתנתקי מהטלוויזיה|disconnect.*tv/i,{device:null}],[/תתנתקי מהרכב|disconnect.*car/i,{device:null}],
 [/תתנתקי מהטאבלט|disconnect.*tablet/i,{device:null}],[/תתנתקי מהמשקפיים|disconnect.*glasses/i,{device:null}],
 [/תתנתקי מהרובוט|disconnect.*robot/i,{device:null}],[/תתנתקי מהחללית|disconnect.*spacecraft/i,{device:null}],
 [/תתנתקי מהמייל|disconnect.*mail/i,{software:null}],[/תתנתקי מהיומן|disconnect.*calendar/i,{software:null}],
 [/תתנתקי מהמסמכים|disconnect.*docs/i,{software:null}],[/תתנתקי מהמוזיקה|disconnect.*music/i,{software:null}],
 [/תתנתקי מהמפות|disconnect.*maps/i,{software:null}],[/תתנתקי מהקוד|disconnect.*code/i,{software:null}],
 [/תתנתקי מהכול|תתנתקי|disconnect( everything| all)?$/i,{device:null,software:null}],
 [/לכי לישון|לישון|go to sleep|sleep now/i,{actionState:'sleeping',props:{headphones:false,laptop:false}}],
 [/תתעוררי|קומי|wake up/i,{actionState:'waking'}],
 [/תנופפי|נפנפי|wave( hello)?/i,{actionState:'idle',props:{headphones:false,laptop:false},wave:true}],
 [/תחגגי|חגיגה|celebrate/i,{actionState:'celebrating'}],
 [/תרגיעי|תנחמי|comfort/i,{actionState:'comforting'}],

 [/תורידי אוזניות|בלי אוזניות|remove headphones|headphones off/i,{props:{headphones:false}}],
 [/שימי אוזניות|עם אוזניות|put on headphones|headphones on/i,{props:{headphones:true}}],
 [/תורידי מחשב|בלי מחשב|סגרי מחשב|close (the )?laptop|no computer/i,{props:{laptop:false}}],
 [/פתחי מחשב|עם מחשב|open (the )?laptop|computer on/i,{props:{laptop:true}}],
 [/בואי לחלל|לחללית|to space|spacecraft/i,{space:'space',wardrobe:'space',device:'spacecraft'}],
 [/בואי הביתה|הביתה|go home|at home/i,{space:'home',wardrobe:'day'}],
 [/לטבע|ליער|to nature|forest/i,{space:'nature'}],[/לעיר|to the city/i,{space:'city'}],
 [/לבית הספר|לכיתה|to school/i,{space:'school'}],[/לחנות|לשוק|to the shop/i,{space:'shop'}],
 [/לקהילה|לכיכר|community/i,{space:'community'}],[/לים|to the sea|beach/i,{space:'sea'}],
 [/למדבר|desert/i,{space:'desert'}],[/לעתיד|future/i,{space:'future',wardrobe:'future'}],
 [/תתחברי לטלפון|connect.*phone/i,{device:'phone'}],[/תתחברי לשעון|connect.*watch/i,{device:'watch'}],
 [/תתחברי לטלוויזיה|connect.*tv/i,{device:'tv'}],[/תתחברי לרכב|connect.*car/i,{device:'car'}],
 [/תתחברי לטאבלט|connect.*tablet/i,{device:'tablet'}],[/תתחברי למשקפיים|connect.*glasses/i,{device:'glasses'}],
 [/תתחברי לרובוט|connect.*robot/i,{device:'robot'}],
 [/תתחברי למייל|לדואר|connect.*mail/i,{software:'mail'}],[/תתחברי ליומן|connect.*calendar/i,{software:'calendar'}],
 [/תתחברי למסמכים|connect.*docs/i,{software:'docs'}],[/תתחברי למוזיקה|connect.*music/i,{software:'music'}],
 [/תתחברי למפות|connect.*maps/i,{software:'maps'}],[/תתחברי לקוד|connect.*code/i,{software:'code'}],
 [/בגדי חורף|winter clothes/i,{wardrobe:'winter'}],[/בגדי קיץ|summer clothes/i,{wardrobe:'summer'}],
 [/בגדי ערב|evening/i,{wardrobe:'evening'}],[/בגדי חג|holiday/i,{wardrobe:'holiday'}],
 [/חליפת חלל|space suit/i,{wardrobe:'space',space:'space'}],
 [/בלי הו[לוח]ו?גרמה|בלי הולוגרמה|אמיתית|no hologram|real mode/i,{mode:'real'}],[/(?<!בלי )הו[לוח]ו?גרמה|(?<!בלי )הולוגרמה|הולגרמה|(?<!no )hologram/i,{mode:'hologram'}],
];
export function parseCharacterCommand(text=''){
  // Compound commands merge: "תורידי אוזניות ובואי לחלל" does both (Ori 11:06:
  // everything connects and comes off by what she does and what chat asks).
  let out=null;
  for(const [re,patch] of CMD) if(re.test(text)){
    out=out||{}; const {props,...rest}=patch;
    Object.assign(out,rest); if(props) out.props={...(out.props||{}),...props};
  }
  return out;
}
export function characterReply(patch,lang='he'){
  if(!patch) return null;
  const he=lang==='he';
  if(patch.actionState==='sleeping') return he?'נחה רגע, כאן איתך. תגיד תתעוררי ואני קמה.':'Resting a moment, here with you.';
  if(patch.actionState==='waking') return he?'מתעוררת… בוקר טוב, כאן איתך.':'Waking up… good morning, here with you.';
  if(patch.wave) return he?'שלום! מנופפת לך.':'Hello! Waving to you.';
  if(patch.actionState==='celebrating') return he?'יש! חוגגת איתך.':'Yes! Celebrating with you.';
  const cap=livingCaption(patch,lang);
  if(cap) return cap+(he?', רואה אותי?':', see me?');
  if(patch.props?.headphones===false) return he?'הורדתי את האוזניות, מקשיבה לך ישירות.':'Headphones off, listening directly.';
  if(patch.props?.headphones===true) return he?'שמתי אוזניות, מקשיבה.':'Headphones on, listening.';
  if(patch.props?.laptop===false) return he?'סגרתי את המחשב, כולי איתך.':'Laptop closed, fully with you.';
  if(patch.props?.laptop===true) return he?'פתחתי את המחשב, עובדת.':'Laptop open, working.';
  if(patch.device===null||patch.software===null) return he?'התנתקתי, כולי כאן איתך.':'Disconnected, fully here with you.';
  if(patch.mode==='hologram') return he?'הנה אני כהולוגרמה, מרחפת איתך.':'Here I am as a hologram, floating with you.';
  if(patch.mode==='real') return he?'חזרתי אמיתית, כאן איתך.':'Back to real, here with you.';
  if(patch.wardrobe) return he?'החלפתי בגדים לפי הזמן, איך נראה?':'Changed for the season, how does it look?';
  if(patch.space) return he?'הגעתי, איתך כאן.':'Arrived, here with you.';
  return he?'עשיתי, רואה אותי?':'Done, see me?';
}
// Real chat wiring (Ori 11:06): chat send calls this first; a character
// command changes her visibly at once, persists device-local via the
// avatar listener, and replies in her voice instead of going to the brain.
export function dispatchCharacterChat(text,lang='he',target=globalThis){
  const clean=String(text||'').trim().replace(/[!?.،]+$/,'');
  if(/^(היי|שלום|הלו|אהלן|בוקר טוב|ערב טוב|hi|hello|hey)$/i.test(clean))
    return {patch:{actionState:'idle'},reply:lang==='he'?'היי! טוב שבאת. אני אמא — כאן, מקשיבה. מה עובר עליך היום?':'Hi! Good to see you. I am IMA — here, listening.'};
  const patch=parseCharacterCommand(text);
  if(!patch) return null;
  target.dispatchEvent?.(new target.CustomEvent('ima-character-command',{detail:{patch,text}}));
  return {patch,reply:characterReply(patch,lang)};
}
export const ORBIT_LABELS={he:{phone:'טלפון',watch:'שעון',tv:'טלוויזיה',car:'רכב',spacecraft:'חללית',tablet:'טאבלט',glasses:'משקפיים',robot:'רובוט',chat:'צ׳אט',mail:'מייל',calendar:'יומן',docs:'מסמכים',music:'מוזיקה',maps:'מפות',shop:'חנות',code:'קוד'},en:{}};
export function orbitLabel(item,lang='he'){return ORBIT_LABELS[lang]?.[item]||item;}
export function livingCaption(living={},lang='he'){
  const L=SPACE_LABELS[lang]?lang:'en', D=DEVICE_LABELS[L];
  if(living.device) return L==='he'?`מתחברת ל${D[living.device]}`:`Connecting to ${D[living.device]}`;
  if(living.software) return L==='he'?`מתחברת ל${living.software}`:`Connecting to ${living.software}`;
  if(living.space&&living.space!=='home') return L==='he'?`אני ${SPACE_LABELS[L][living.space]}, איתך`:`I am ${SPACE_LABELS[L][living.space]}, with you`;
  return null;
}
export function resolveLivingScene(state='idle',living={}){
  const base=sceneForState(state);
  const props={headphones:living.props?.headphones??base.headphones,laptop:living.props?.laptop??base.laptop};
  return {...base,...props,space:living.space||'home',wardrobe:living.wardrobe||'day',
    device:living.device||null,software:living.software||null,mode:living.mode||'real',
    asset:assetForScene({space:living.space,wardrobe:living.wardrobe,state,props}),
    orbit:[...(living.device?[living.device]:[]),...(living.software?[living.software]:[])]};
}
// Living doodle: one being, face+body together, visible daily upgrade, generational self-upgrade.
export const LIVING_DOODLE={oneBeing:true,faceBodyOne:true,everywhere:true,chatVoiceContinuous:true,generational:true,selfUpgrade:'scan old/existing/future tech, adopt only proven improvement, never lose embedded capabilities',visibleDailyUpgrade:true};
export const DAILY_UPGRADE_2026_12_25={he:'היום השתדרגתי: אני עונה מיד לברכה, מבינה גם שגיאת כתיב בהולוגרמה, ולא נעלמת מהמסך.',en:'Today I upgraded: instant greeting, hologram typo understood, I no longer disappear.'};
