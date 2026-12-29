// IMA character — SINGLE SOURCE OF TRUTH (Ori's decision, 2026-12-17).
//
// The canonical IMA character is the HeyGen video character ("Ima — canonical"),
// NOT the in-repo mother_character.glb. Audit verified that GLB is the Khronos
// sample duck (yellow, orange beak, no rig) in six identical copies; it is
// non-canonical placeholder material until a real 3D IMA is modeled to match
// the HeyGen character. Every surface (site hero, icons, avatar, Android,
// video) must consume this module instead of defining its own character.
//
// See docs/IMA_CHARACTER_TRUTH.md for provenance and what Ori must supply
// (a local reference image/video file with rights) to drop the external
// HeyGen CDN dependency.
import { IMA_CHARACTER_DNA } from './imaCharacterDNA.js';
import { IMA_HEYGEN } from './imaHeyGen.js';

export const IMA_CHARACTER = Object.freeze({
  name: IMA_CHARACTER_DNA.name,
  hebrewName: IMA_CHARACTER_DNA.hebrewName,
  canonical: 'heygen-video-character',
  decidedBy: 'Ori Cohen',
  decidedAt: '2026-12-17',
  // Her face. Never the campaign poster, never the duck, never an orb.
  faceImageUrl: IMA_HEYGEN.faceImageUrl,
  faceImage2xUrl: IMA_HEYGEN.faceImage2xUrl,
  referenceImageUrl: IMA_HEYGEN.faceImageUrl,
  // Brand mark / merchandise artwork ONLY — never rendered as her.
  campaignEmblemUrl: IMA_HEYGEN.campaignEmblemUrl,
  videoPageUrl: IMA_HEYGEN.videoPageUrl,
  videoEmbedUrl: IMA_HEYGEN.videoEmbedUrl,
  videoTitle: IMA_HEYGEN.videoTitle,
  avatarGroupId: IMA_HEYGEN.avatarGroupId,
  avatarLookId: IMA_HEYGEN.avatarLookId,
  voiceId: IMA_HEYGEN.voiceId,
  voiceReference: IMA_CHARACTER_DNA.voiceReference,
  canonicalVideoReferences: IMA_CHARACTER_DNA.canonicalVideoReferences,
  visualRules: IMA_CHARACTER_DNA.visualRules,
  states: IMA_CHARACTER_DNA.states,
  // ONE uniform character everywhere (Ori 2026-12-29): any image update
  // ships to every surface together; Facebook upload only after Ori sees it.
  uniformSurfaces: Object.freeze(['site-entry','chat','shop','community','app-icon','manifest','favicon','facebook-profile','facebook-cover','editor-self-edit']),
  profileAsset: 'assets/ima-profile-canonical.svg',
  backgroundAsset: 'assets/ima-background-canonical.svg',
  doodle: Object.freeze({unified:true,calendar:'multi-people',timeline:'ima-and-world',rule:'one base look, daily doodle layer, simultaneous everywhere'}),
  nonCanonicalAssets: Object.freeze([
    {
      path: 'mother_character.glb',
      status: 'placeholder-khronos-duck',
      rule: 'Never render as IMA. Archive or replace with a 3D model matching the HeyGen character.',
    },
    {
      path: 'dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png',
      status: 'campaign-poster-not-her-face',
      rule: 'Many faces around the IMA logo. Brand/merchandise only; never avatar, hero, chat or presence.',
    },
    {
      path: 'PublicApp Hologram (CSS figure)',
      status: 'placeholder',
      rule: 'Replace hero with the canonical reference image/video character.',
    },
  ]),
});

export default IMA_CHARACTER;
