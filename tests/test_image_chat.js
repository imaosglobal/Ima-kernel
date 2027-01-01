const {parseCommand}=require('../ima-ui/public/ima-chat.js');
const cases=[['ערכי תמונה','image'],['פתחי עורך תמונות','image'],['edit photo','image'],
['הפכי לשחור לבן','imageEdit'],['בהיר יותר','imageEdit'],['סובבי את התמונה','imageEdit'],
['הורידי את התמונה','imageEdit'],['כמה זה 7×8','calc'],['פתחי מוזיקה','tool']];
let ok=0; for(const [t,a] of cases){const c=parseCommand(t); if(c&&c.action===a)ok++; else console.log('FAIL',t,c);}
console.log(ok+'/'+cases.length); if(ok!==cases.length)process.exit(1);
