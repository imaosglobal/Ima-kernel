// Her face, never the campaign poster. Run: node ima-ui/scripts/test-character-face.mjs
import { readFileSync, existsSync, statSync } from 'node:fs';
let pass=0, fail=0;
const ok=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS':'FAIL')+' '+n); };
const root=new URL('../../',import.meta.url).pathname;
const read=p=>readFileSync(root+p,'utf8');
const heygen=read('ima-ui/src/imaHeyGen.js'), character=read('ima-ui/src/imaCharacter.js');
const avatar=read('ima-ui/src/ImaAvatar.jsx'), app=read('ima-ui/src/PublicApp.jsx');
const faceAsset=read('ima-ui/src/imaFaceAsset.js');
ok('face asset embedded data URI', faceAsset.includes('data:image/jpeg;base64,') && faceAsset.length>40000);
ok('face 2x wired', heygen.includes('faceImage2xUrl: IMA_FACE_DATA_URI'));
ok('emblem separate brand only', heygen.includes('campaignEmblemUrl:') && heygen.includes('never her'));
ok('avatarImageUrl is her face, not poster', heygen.includes('avatarImageUrl: IMA_FACE_DATA_URI'));
ok('no poster URL as image source', !/ImageUrl:\s*["']https:\/\/dynamic\.heygen/.test(heygen));
ok('referenceImageUrl = face', character.includes('referenceImageUrl: IMA_HEYGEN.faceImageUrl'));
ok('poster listed non-canonical', character.includes('campaign-poster-not-her-face'));
ok('avatar renders face with srcset', avatar.includes('IMA_CHARACTER.faceImage2xUrl') && avatar.includes('data-face-source="heygen-canonical-face"'));
ok('avatar honest failure, no logo fallback', avatar.includes('onFaceError') && !avatar.includes('campaignEmblemUrl'));
ok('app: no IMA_LOGO-as-character', !app.includes('IMA_LOGO'));
ok('app: user fallback is initial, not her', app.includes('userInitial'));
for (const f of ['StoreCommunity.jsx','ChatCards.jsx']) {
  const s=read('ima-ui/src/'+f);
  ok(f+' merchandise uses emblem, not face-as-product', s.includes('campaignEmblemUrl'));
}
console.log(`\n${pass}/${pass+fail} passed`);
process.exit(fail?1:0);
