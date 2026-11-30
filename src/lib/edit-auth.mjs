// Sign-in for the inline editor on the live site (Cloudflare Pages Functions).
//
// Anthony enters his edit key once per browser. If it matches the EDIT_KEY
// secret, he gets an HttpOnly cookie signed with that key, good for 30 days.
// Nothing on the page can read the cookie, and changing EDIT_KEY in Cloudflare
// signs every browser out.
const enc = new TextEncoder();
const SESSION = 'antcat_edit';
const FLAG = 'antcat_editor';
const MAX_AGE = 60 * 60 * 24 * 30;
export const MIN_KEY_LENGTH = 24;

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });
}

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}

function sameString(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function keyMatches(env, given) {
  if (typeof given !== 'string') return false;
  // Compare digests so timing doesn't leak anything about the key.
  const [a, b] = await Promise.all([hmac('antcat-login', given), hmac('antcat-login', env.EDIT_KEY)]);
  return sameString(a, b);
}

export function configured(env) {
  return typeof env.EDIT_KEY === 'string' && env.EDIT_KEY.length >= MIN_KEY_LENGTH;
}

export async function sessionCookies(env) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const token = `v1.${exp}.${await hmac(env.EDIT_KEY, `antcat-edit:${exp}`)}`;
  return [
    `${SESSION}=${token}; Path=/api/edit; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Strict`,
    `${FLAG}=1; Path=/; Max-Age=${MAX_AGE}; Secure; SameSite=Strict`,
  ];
}

export function clearCookies() {
  return [
    `${SESSION}=; Path=/api/edit; Max-Age=0; HttpOnly; Secure; SameSite=Strict`,
    `${FLAG}=; Path=/; Max-Age=0; Secure; SameSite=Strict`,
  ];
}

function readCookie(request, name) {
  const all = request.headers.get('Cookie') || '';
  for (const part of all.split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}

export async function isSignedIn(request, env) {
  if (!configured(env)) return false;
  const token = readCookie(request, SESSION);
  const m = token && /^v1\.(\d+)\.([0-9a-f]{64})$/.exec(token);
  if (!m) return false;
  if (Number(m[1]) < Date.now() / 1000) return false;
  return sameString(m[2], await hmac(env.EDIT_KEY, `antcat-edit:${m[1]}`));
}

// Writes must come from ant.cat itself as JSON (blocks cross-site form posts).
export function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return false;
  return (request.headers.get('Content-Type') || '').startsWith('application/json');
}

export function responseWithCookies(body, status, cookies) {
  const res = json(body, status);
  for (const c of cookies) res.headers.append('Set-Cookie', c);
  return res;
}
