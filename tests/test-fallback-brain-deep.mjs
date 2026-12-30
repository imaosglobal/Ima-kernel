import worker from '../fallback/cloudflare-worker/worker.js';
async function ask(message){
  const r=await worker.fetch(new Request('https://x/ima-api/chat',{method:'POST',headers:{Origin:'https://imaosglobal.github.io','Content-Type':'application/json'},body:JSON.stringify({message,lang:'he'})}));
  return r.json();
}
const q='מי את, מי אורי, מה הוא הרשה לך בהודעות האחרונות, ומה את מחליטה לעשות עכשיו בעצמך?';
const a=await ask(q);
console.log(a.response);
for(const s of ['אני אמא','אורי כהן הוא היוצר שלי','הרשה לי לפעול','ההחלטה הבאה שלי']) if(!a.response.includes(s)) throw new Error('missing '+s);
if(a.speaker!=='IMA'||a.provenance!=='ima-fallback-brain'||a.realtime_verified!==false) throw new Error('provenance');
const b=await ask('מה עם גרפיקה בטלפון וכל פלטפורמה ועסק?');
for(const s of ['גרפיקה','פלטפורמ','עסק']) if(!b.response.includes(s)) throw new Error('missing '+s);
console.log('PASS');
