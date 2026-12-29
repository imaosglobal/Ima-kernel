import fs from 'node:fs';
const s=fs.readFileSync(new URL('../src/PublicApp.jsx',import.meta.url),'utf8');
const checks=[s.includes('ima-guest-entry-v1'),s.includes('enterGuest'),s.includes('!entered?'),s.includes('GUEST_LABEL[lang]'),s.includes("setTab('chat')"),s.includes('living-photo')||s.includes('PHOTO_URL')];
console.log(checks); if(checks.some(x=>!x))process.exit(1); console.log('guest-entry 6/6');
