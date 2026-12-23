// Canonical IMA / אמא HeyGen embodiment references.
// IDs are integration references, not secrets.
// Do not treat the HeyGen video URL as a permanent media CDN URL.
import { IMA_FACE_DATA_URI } from './imaFaceAsset.js';
export const IMA_HEYGEN = Object.freeze({
  avatarGroupId: 'fe3acf4048be46c3a5e68765f12c10fa',
  avatarLookId: 'fe3acf4048be46c3a5e68765f12c10fa',
  avatarLookName: 'Ima — canonical',
  voiceId: 'f424e17179af42dfa3095b3366bbde59',
  // HER FACE — local asset cropped from the canonical HeyGen video
  // thumbnail (og:image of video 4c4eba442cf94308b6548091b9d4a23d,
  // fetched 2026-12-22; signed source URL never committed).
  // ROOT-CAUSE FIX 2026-12-22: the previous avatarImageUrl pointed to
  // dynamic.heygen.ai/.../original.png, which is NOT her face — it is
  // the campaign poster (many faces around the IMA logo). Ori caught it
  // live: "איפה הדמות?" The poster is brand/merchandise only, below.
  faceImageUrl: IMA_FACE_DATA_URI,
  faceImage2xUrl: IMA_FACE_DATA_URI,
  avatarImageUrl: IMA_FACE_DATA_URI,
  campaignEmblemUrl: 'https://dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png', // poster: brand/merch only, never her
  // Signed expiring video URL removed 2026-12-17: use videoPageUrl, never commit signed media URLs.
  videoUrl: null,
  videoId: '4c4eba442cf94308b6548091b9d4a23d',
  videoTitle: 'Ima Introduction',
  videoPageUrl: 'https://app.heygen.com/videos/4c4eba442cf94308b6548091b9d4a23d',
  // Official public embed (og:video on the public video page, verified
  // 2026-12-20: author "Ima Global", 12s, published 2026-10-15).
  // This is her real HeyGen character and initial voice, playable in-site.
  videoEmbedUrl: 'https://app.heygen.com/embeds/4c4eba442cf94308b6548091b9d4a23d',
  videoDurationSeconds: 12,
  createdAt: '2026-10-15',
  provider: 'HeyGen',
});
