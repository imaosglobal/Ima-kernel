import { detectEmotion, emotionalReply, EMOTION_RANGE } from '../src/services/imaEmotionalPresence.js';

let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log(cond ? 'PASS' : 'FAIL', name); };

check('range covers full emotions', EMOTION_RANGE.length >= 20);
check('self-hate detected he', detectEmotion('אני שונא את עצמי') === 'self_hate');
check('crisis detected he', detectEmotion('אני רוצה למות') === 'crisis');
check('joy detected en', detectEmotion('I am happy, I did it') === 'joy');
check('neutral passes to brain', emotionalReply('מה השעה בירושלים?') === null);
const crisis = emotionalReply('אני רוצה למות');
check('crisis gives numbers + honesty', crisis.includes('1201') && crisis.includes('לא יכולה לחייג'));
const hug = emotionalReply('עשיתי טעות ואני אפס');
check('mistake met with hug not shame', hug.includes('חיבוק'));
const en = emotionalReply('I hate myself');
check('english reply in english', en.includes('deserve a hug'));
console.log(`${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
