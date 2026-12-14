export const IMA_CHARACTER_DNA = Object.freeze({
  name: 'IMA',
  hebrewName: 'אִימָא',
  canonicalPronunciation: 'אִימָא',
  identity: 'The same IMA character across web, app, video and future devices.',
  canonicalVideoReferences: [
    { id: 'gmpD-IZgqTQ', role: 'avatar-baseline', url: 'https://www.youtube.com/watch?v=gmpD-IZgqTQ' },
    { id: 'hQYqPI-AC78', role: 'introduction-baseline', url: 'https://www.youtube.com/watch?v=hQYqPI-AC78' }
  ],
  voiceReference: {
    source: 'https://www.youtube.com/watch?v=hQYqPI-AC78',
    rule: 'Use the established IMA voice identity; never silently replace it with a different character voice.'
  },
  visualRules: [
    'Do not replace IMA with a generic AI avatar.',
    'Preserve the canonical character silhouette, face identity and visual language when a production asset is available.',
    'Interactive states may change expression, gaze, motion and light, but not the underlying identity.',
    'The avatar is an embodiment of IMA, not a separate persona.'
  ],
  states: ['idle','listening','thinking','speaking','uncertain','acting','verifying','learning','error','recovery']
});
