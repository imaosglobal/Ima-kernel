import assert from 'node:assert';
import { IMA_CHARACTER_STATES, IMA_CHARACTER_MOODS, imaCharacterPresentation } from '../src/imaCharacterStates.js';

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };

ok(IMA_CHARACTER_STATES.length === 10, '10 DNA states');
ok(Object.keys(IMA_CHARACTER_MOODS).length === 6, '6 evolving-home moods');
for (const s of IMA_CHARACTER_STATES) {
  const p = imaCharacterPresentation(s);
  ok(p.state === s && IMA_CHARACTER_MOODS[p.mood], `state ${s} has mood`);
  ok(p.clickOpensChat === true, 'click opens chat');
  ok(p.renderer.includes('awaiting-rigged-3d'), 'honest 3D status');
}
ok(imaCharacterPresentation('bogus').state === 'idle', 'unknown state -> idle');
ok(imaCharacterPresentation('thinking', 'playful').mood === 'playful', 'mood override');
ok(imaCharacterPresentation('thinking', 'bogus').mood === 'wise', 'bad mood -> state default');
console.log(`character-states ${n}/${n}`);
