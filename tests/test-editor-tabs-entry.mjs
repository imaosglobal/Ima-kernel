// Guard: photo + film editor tabs embedded, entry page restorable (Ori 2026-12-29)
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../ima-ui/src/PublicApp.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../ima-ui/src/presence.css', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name); };
check('film url defined', app.includes("living-film.html"));
check('photo tab in dock', app.includes('className="tab photo-tab"'));
check('film tab in dock', app.includes('className="tab film-tab"'));
check('hebrew labels', app.includes("he:'עורך תמונות'") && app.includes("he:'עורך סרטים'"));
check('entry links both editors', app.includes('photo-entry') && app.includes('film-entry'));
check('entry restorable from header', app.includes('entry-home') && app.includes('setShowEntry(true)'));
check('entry via ?entry=1', app.includes("q.get('entry')==='1'"));
check('back to chat from entry', app.includes('back-to-chat') && app.includes('setShowEntry(false)'));
check('dock centered wider for five tabs', css.includes('width:min(680px'));
console.log(`${pass}/${pass + fail}`);
if (fail) process.exit(1);
