// Guard: editors in signed-in dock only, NOT on entry page (Ori 2026-12-30)
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../ima-ui/src/PublicApp.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../ima-ui/src/presence.css', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name); };
check('film url defined', app.includes("living-film.html"));
check('photo url defined', app.includes("living-photo.html"));
check('photo tab in dock', app.includes('className="tab photo-tab"'));
check('film tab in dock', app.includes('className="tab film-tab"'));
check('hebrew labels', app.includes("he:'עורך תמונות'") && app.includes("t('tabFilm')"));
check('no editor links on entry', !app.includes('photo-entry') && !app.includes('film-entry'));
check('no guest button on entry', !app.includes('className="guest-entry"') && !app.includes('className="guest-note"'));
check('entry is Google only', (app.match(/<GoogleLogin/g) || []).length === 1 && app.includes('hostId="entry-google-login"'));
check('entry via ?entry=1 clears guest', app.includes("get('entry')==='1'"));
check('dock scrollable tabs', css.includes('direction:ltr!important;justify-content:flex-start!important;width:fit-content!important'));
console.log(`${pass}/${pass + fail}`);
if (fail) process.exit(1);
