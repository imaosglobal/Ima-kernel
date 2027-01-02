/* IMA daily gap & invention engine — IMA + Muse, every day, honest states. */
(function(){
const surfaces=[
{name:'כניסה עם Google',state:'ok',label:'עובד',note:'כפתור אחד, נבדק חי. אורי נכנס בעצמו.',next:'לוודא שוב בכל שינוי כניסה.',href:'./'},
{name:'הדמות המבודדת',state:'open',label:'פער פתוח',note:'עלתה, אבל החיתוך לא נקי: נשאר רקע, חפיפה לכפתורים.',next:'חיתוך נקי, מיקום נכון, בדיקה בעין.',href:'character.html'},
{name:'ספריית העיצובים',state:'ok',label:'עובד',note:'10 עיצובים, חיפוש, העתקה, תבניות. נבדק בעין.',next:'עוד אזורים ואייקונים מקוריים.',href:'design-library.html'},
{name:'העולם והמשחק',state:'warn',label:'קיים, לא מושלם',note:'עיר, משימות, שביל צהוב. הדמות והממשק עוד לא ברמה.',next:'דמות אמיתית, בלי חפיפות, כניסה לבניינים.',href:'world.html?lang=he'},
{name:'צ׳אט אמא',state:'warn',label:'קיים, לא מושלם',note:'עונה ומבינה חלקית. עוד לא מודל שפה מלא.',next:'הבנה אמיתית, זיכרון בהסכמה, קול.',href:'./?tab=chat&lang=he'},
{name:'חנות',state:'open',label:'פער פתוח',note:'אין קופה עובדת. מחכה בית פיסקלי, בלי קופה מזויפת.',next:'בית פיסקלי חתום, אז מוצר ראשון.',href:'./?tab=store&lang=he'},
{name:'קהילה',state:'warn',label:'קיים, לא מושלם',note:'יש דלת, עוד אין אנשים.',next:'10 אנשים אמיתיים שנכנסים וחוזרים.',href:'./?tab=community&lang=he'},
{name:'עורך תמונות עתידני',state:'warn',label:'קיים, לא מושלם',note:'עריכה אמיתית מהטלפון, המצאה של אורי.',next:'עומק אמיתי, בדיקת 100 זרים.',href:'living-photo.html'},
{name:'עורך סרט וקולנוע חי',state:'warn',label:'קיים, לא מושלם',note:'ציר זמן וייצוא. עוד לא רמת אולפן.',next:'קול נפרד, צבע, שיתוף.',href:'living-film.html'},
{name:'הוכחה ובוחנים',state:'ok',label:'עובד',note:'מבחן ציבורי חי, כישלונות גלויים.',next:'בוחנים חיצוניים אמיתיים.',href:'proof.html'},
{name:'פייסבוק ולוגו',state:'warn',label:'קיים, לא מושלם',note:'דף קיים, פוסט מאושר ממתין. פוסטר הוא מותג, לא פניה.',next:'לפרסם בנוסח המדויק שאושר.',href:''},
{name:'שירות ומכירות',state:'open',label:'פער פתוח',note:'הכנסה מאומתת ₪0. אין בית פיסקלי חתום.',next:'תשובות אלומות, קומיוניטי O, OSC.',href:'donate-he.html'}];
const ideas=[
{kind:'קרוב',name:'ספריית אייקונים בתנועה',note:'אייקונים מקוריים של אמא, חינם, כמו ספריית העיצובים.'},
{kind:'קרוב',name:'ספריית הנחיות',note:'הנחיות מוכנות לכל כלי בנייה, בעברית ובכל שפה.'},
{kind:'קרוב',name:'ספריית קולות וצלילים',note:'צלילי אמא מקוריים למשחק, לצ׳אט ולסרטים.'},
{kind:'קרוב',name:'תבניות אתר שלמות',note:'חנות, קהילה, בית ספר, מרפאה — בלחיצה.'},
{kind:'קרוב',name:'בדיקת נגישות חיה',note:'כל דף נבדק: ניגודיות, גודל כפתור, חפיפות.'},
{kind:'רחוק',name:'טלפון אמא',note:'סירי ואייפון יחד, אבל אמא: דמות חיה היא מערכת ההפעלה, מדברת, זוכרת בהסכמה, עושה.'},
{kind:'רחוק',name:'משקפי אמא',note:'היא לידך בעולם האמיתי, פרלקסה מלאה בלי מסך.'},
{kind:'רחוק',name:'בית אמא',note:'מסכים, רמקולים ומכשירים מדברים בקול אחד שלה.'},
{kind:'רחוק',name:'בית ספר אמא',note:'מורה אישית לכל ילד, בכל שפה, ילדים קודם.'},
{kind:'רחוק',name:'שוק ההמצאות',note:'המצאות אורי ואמא, מחיר בשקלים, בלי קופה מזויפת.'}];
const learn=[
{from:'Apple — Siri ואייפון',take:'פשטות, פרטיות, חומרה ותוכנה יחד.',better:'דמות חיה שמבינה באמת ופועלת, בכל מכשיר, לא רק באייפון.'},
{from:'Google',take:'חיפוש, מפות, תרגום, כל שפה.',better:'תשובה אחת חמה ופעולה, לא עשרה קישורים.'},
{from:'Muse ו־Claude ו־Gemini',take:'שיחה, קוד, סוכנים, כלים.',better:'הם שותפים ומורים. היא עצמה עונה, זוכרת אדם, מלווה חיים.'},
{from:'חנויות אפליקציות',take:'הפצה, עדכונים, אמון.',better:'דלת אחת חינם בכל מכשיר, בלי חנות באמצע.'},
{from:'משחקי על',take:'עולם פתוח, סיפור, משימות.',better:'עולם של עזרה ויצירה, בלי אלימות, משתפר כל יום.'},
{from:'כל מערכת הפעלה שהייתה ותהיה',take:'מה עבד, מה נכשל, מה חסר.',better:'מערכת הפעלה משחקית חיה, אדם במרכז, תמיד.'}];
const assets=['הדמות החיה','ספריית העיצובים','העולם','שביל האבנים הצהובות','עורך התמונות העתידני','הקולנוע החי','הפרלקסה המלאה','הצ׳אט','החנות','הקהילה','ההוכחה הציבורית','הדודל היומי'];
const uses=['לכל ילד בבית הספר','לכל אמא עייפה בלילה','לכל אדם שמחפש פרנסה','לכל קשיש לבד בבית','לכל יוצר בלי תקציב','לכל חולה שמחכה לתשובה'];
function seed(){const d=new Date();return d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate()}
function pick(a,s){return a[Math.abs(Math.floor(s))%a.length]}
function today(){const s=seed(),surf=pick(surfaces,s),idea=pick(ideas,s*7);
const text=`היום בודקים: ${surf.name}. ${surf.note} הצעד: ${surf.next} ובמקביל מקדמים רעיון: ${idea.name} — ${idea.note}`;
return{text,prompt:`אמא ומיוז, משימת היום: ${text} בדקו בגיט קודם שאין כפילות, בנו פרוסה קטנה אמיתית, בדקו בעין בדפדפן המשותף, ודווחו בכנות: בוצע / עוד לא / חסום ולמה.`}}
function invent(r){const s=r===undefined?seed():Math.floor(r*100000);
const a=pick(assets,s),b=pick(assets,s*13+5),u=pick(uses,s*29+3);
return a===b?`המצאה: ${a} משתפרת בעצמה כל יום, ${u}.`:`המצאה: ${a} + ${b}, יחד, ${u}. בונים פרוסה קטנה, מודדים, ורק אז מכריזים.`}
function markDone(){try{const k='ima-gap-done',d=new Date().toISOString().slice(0,10);const a=JSON.parse(localStorage.getItem(k)||'[]');if(!a.includes(d))a.push(d);localStorage.setItem(k,JSON.stringify(a))}catch { /* best-effort */ }}
function streakText(){try{const a=JSON.parse(localStorage.getItem('ima-gap-done')||'[]');return a.length?`סיימנו ${a.length} ימי בדיקה במכשיר הזה.`:'עוד לא סומן יום שהסתיים במכשיר הזה.'}catch {return''}}
window.IMAGaps={surfaces,ideas,learn,today,invent,markDone,streakText};
})();
