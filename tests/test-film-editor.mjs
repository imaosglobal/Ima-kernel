import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../ima-ui/public/living-film.html', import.meta.url), 'utf8');
const doc = readFileSync(new URL('../docs/IMA_FILM_EDITOR.md', import.meta.url), 'utf8');
const checks = [
  ['title', html.includes('עורך הסרטים של אמא')],
  ['creator', html.includes('אורי כהן')],
  ['video+image input', html.includes('accept="video/*,image/*"')],
  ['timeline trim', html.includes('מהשנייה') && html.includes('עד שנייה')],
  ['export webm', html.includes('MediaRecorder') && html.includes('ima-film.webm')],
  ['continue other app', html.includes('להמשיך בתוכנה אחרת')],
  ['open project', html.includes('.ima-film')],
  ['adapter', html.includes('IMAFilm') && html.includes('register')],
  ['roles', ['צלמים','מפיקים','במאים','תסריטאים','חברות תוכן'].every(r => html.includes(r))],
  ['no sending without approval', doc.includes('שום פנייה לא נשלחת בלי אישור מפורש של אורי')],
];
let fail = 0;
for (const [name, ok] of checks) { console.log(ok ? 'ok' : 'FAIL', name); if (!ok) fail++; }
console.log(`${checks.length - fail}/${checks.length}`);
process.exit(fail ? 1 : 0);
