// Share loop + attribution links (extends #251–#253 first-answer share /
// attribution; does not replace it). Pure functions, no network, no
// identifiers: ref is a coarse channel code, never a person id.
// Measurement: events feed the consent-measurement slice's aggregate
// 'share'/'arrival' counters (source allowlist must add the channels
// below — see docs/distribution-blitz/MEASUREMENT_SPEC.md).
import { SITE, byCode, embedStrings } from './languages.js';

export const CHANNELS = [
  'family-invite','first-answer','embed','partners','github','youtube',
  'facebook-group','facebook-page','product-hunt','ai-directory',
  'mcp-registry','a2a-directory','school','ngo','creator','campaign',
  'pwa-install','telegram','extension','twa','qr-print',
];

export function buildShareUrl({ lang = 'en', channel = 'first-answer',
  campaign = 'ima-global-2026-12', medium = 'share' } = {}) {
  if (!CHANNELS.includes(channel)) throw new Error(`unknown channel: ${channel}`);
  const code = byCode(lang) ? lang : 'en';
  const u = new URL(`${SITE}${code}/`);
  u.searchParams.set('utm_source', channel);
  u.searchParams.set('utm_medium', medium);
  u.searchParams.set('utm_campaign', campaign);
  u.searchParams.set('utm_content', code);
  u.searchParams.set('ref', channel); // coarse, matches #251–#253 attribution
  return u.toString();
}

// Family invite: warm line in the invitee's language + link. The sender
// sends it themselves (Web Share / WhatsApp / copy) — IMA never messages
// a third party uninvited.
export function familyInvite(lang = 'en') {
  const s = embedStrings(lang);
  return { text: s.invite, url: buildShareUrl({ lang: s.code, channel: 'family-invite' }) };
}

// First-answer share: user-initiated only, after a real answer; the
// answer text itself is included ONLY if the user opts in (default off —
// personal conversation never auto-publishes).
export function firstAnswerShare({ lang = 'en', answerExcerpt = null, includeExcerpt = false } = {}) {
  const s = embedStrings(lang);
  const base = lang === 'he'
    ? 'אמא עזרה לי עכשיו. בואו להכיר אותה — היא מדברת בשפה שלכם.'
    : 'IMA just helped me. Come meet her — she speaks your language.';
  const text = includeExcerpt && answerExcerpt
    ? `${base}\n“${String(answerExcerpt).slice(0, 240)}”` : base;
  return { text, url: buildShareUrl({ lang: s.code, channel: 'first-answer' }) };
}

// One-click embed copy (chat card + partners page): the single script any
// site/app/school/NGO pastes. Language auto-detected by the widget from
// the host page / device; data-lang pins it. Strings: languages.js (25).
export function embedSnippet(lang = 'auto') {
  const pin = lang === 'auto' ? '' : ` data-lang="${byCode(lang) ? lang : 'en'}"`;
  return `<script src="${SITE}embed/ima-embed.js" data-ima-embed${pin} async></script>`;
}

// UTM matrix: every language x every channel, generated (not hand-kept).
export function utmMatrix() {
  const rows = [];
  for (const lang of ['he','en','ar','es','fr','de','pt','it','ru','zh','ja','ko','hi','nl','pl','uk','tr','fa','ur','bn','ta','th','vi','id','sw'])
    for (const channel of CHANNELS)
      rows.push({ lang, channel, url: buildShareUrl({ lang, channel }) });
  return rows;
}
