// Guard: Google sign-in on the always-awake Cloudflare Worker
// (Ori approved 2026-12-30; Render suspended until Jan 2027).
// A real RSA keypair signs test ID tokens; the Worker must accept only
// a correctly signed, in-date token for IMA's own audience.
import { readFileSync } from 'node:fs';
import worker, { verifyGoogleIdToken, GOOGLE_CLIENT_ID } from '../fallback/cloudflare-worker/worker.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); };

const b64url = (bytes) => Buffer.from(bytes).toString('base64url');
const enc = (obj) => b64url(new TextEncoder().encode(JSON.stringify(obj)));

const pair = await crypto.subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
  true, ['sign', 'verify']);
const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
const jwks = [{ ...publicJwk, kid: 'test-key-1', alg: 'RS256', use: 'sig' }];
const now = Math.floor(Date.now() / 1000);

async function sign(claims, header = {}) {
  const head = enc({ alg: 'RS256', typ: 'JWT', kid: 'test-key-1', ...header });
  const body = enc(claims);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey,
    new TextEncoder().encode(head + '.' + body));
  return head + '.' + body + '.' + b64url(new Uint8Array(sig));
}

const good = {
  iss: 'https://accounts.google.com', aud: GOOGLE_CLIENT_ID, sub: '12345',
  email: 'ori@example.com', email_verified: true, name: 'Ori',
  iat: now - 60, exp: now + 3600, nonce: 'nonce-1',
};
const opts = { jwks, nonce: 'nonce-1', nowSeconds: now };

ok('valid token accepted', (await verifyGoogleIdToken(await sign(good), opts)).ok === true);
ok('bogus token rejected', (await verifyGoogleIdToken('bogus', opts)).ok === false);
ok('empty token rejected', (await verifyGoogleIdToken('', opts)).ok === false);
const tampered = (await sign(good)).split('.');
tampered[1] = enc({ ...good, sub: '99999' });
ok('tampered payload rejected (bad signature)',
  (await verifyGoogleIdToken(tampered.join('.'), opts)).error === 'bad_signature');
ok('wrong audience rejected',
  (await verifyGoogleIdToken(await sign({ ...good, aud: 'someone-else.apps.googleusercontent.com' }), opts)).error === 'bad_audience');
ok('expired token rejected',
  (await verifyGoogleIdToken(await sign({ ...good, exp: now - 10 }), opts)).error === 'expired');
ok('wrong issuer rejected',
  (await verifyGoogleIdToken(await sign({ ...good, iss: 'https://evil.example' }), opts)).error === 'bad_issuer');
ok('wrong nonce rejected',
  (await verifyGoogleIdToken(await sign(good), { ...opts, nonce: 'other' })).error === 'bad_nonce');
ok('unverified email rejected',
  (await verifyGoogleIdToken(await sign({ ...good, email_verified: false }), opts)).error === 'email_not_verified');
ok('unknown signing key rejected',
  (await verifyGoogleIdToken(await sign(good, { kid: 'nope' }), opts)).error === 'unknown_signing_key');
ok('alg none rejected',
  (await verifyGoogleIdToken(await sign(good, { alg: 'none' }), opts)).ok === false);

// Routes: config is public, bogus credential is a clean 401 (no network
// needed for a malformed token), foreign origin is refused.
const origin = { Origin: 'https://imaosglobal.github.io' };
const cfg = await worker.fetch(new Request('https://x/ima-api/auth/config', { headers: origin }));
const cfgBody = await cfg.json();
ok('auth config route serves public client id',
  cfg.status === 200 && cfgBody.google.enabled === true && cfgBody.google.client_id === GOOGLE_CLIENT_ID);
const bogus = await worker.fetch(new Request('https://x/ima-api/auth/google', {
  method: 'POST', headers: { ...origin, 'Content-Type': 'application/json' },
  body: JSON.stringify({ credential: 'bogus.token.here', nonce: 'n' }),
}));
ok('bogus credential route is 401, not 404/500', bogus.status === 401);
const foreign = await worker.fetch(new Request('https://x/ima-api/auth/google', {
  method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
  body: JSON.stringify({ credential: 'bogus' }),
}));
ok('foreign origin refused', foreign.status === 403);
const health = await worker.fetch(new Request('https://x/health', { headers: origin }));
ok('health still ok', health.status === 200 && (await health.json()).service === 'ima-fallback');

// Site wiring: Cloudflare first, Render later; guest + editor semantics
// untouched; the editor no longer claims sign-in waits for January.
const chat = readFileSync(new URL('../ima-ui/src/services/imaChat.js', import.meta.url), 'utf8');
ok('site tries Cloudflare before Render for auth',
  chat.includes('const AUTH_BASES = [FALLBACK_API_BASE, CANONICAL_API_BASE]'));
ok('auth config and sign-in both use AUTH_BASES',
  (chat.match(/for \(const base of AUTH_BASES\)/g) || []).length === 2);
ok('token cookie dies with the credential', chat.includes('data.expires_in'));
const editor = readFileSync(new URL('../ima-ui/public/living-photo.html', import.meta.url), 'utf8');
ok('editor gate still requires Google user', editor.includes("localStorage.getItem('ima-google-user')"));
ok('editor no longer says sign-in suspended until January', !editor.includes('שרת הכניסה מושעה עד ינואר'));
const workerSrc = readFileSync(new URL('../fallback/cloudflare-worker/worker.js', import.meta.url), 'utf8');
ok('worker verifies against Google JWKS', workerSrc.includes('https://www.googleapis.com/oauth2/v3/certs'));
ok('worker reads no secret from env', !/env\.|PRIVATE_KEY|BEGIN [A-Z ]*PRIVATE/.test(workerSrc));

console.log(`${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
