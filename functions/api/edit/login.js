import { configured, keyMatches, sameOrigin, sessionCookies, responseWithCookies, json, MIN_KEY_LENGTH } from '../../../src/lib/edit-auth.mjs';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Bad request' }, 400);
  if (!configured(env)) {
    return json({ ok: false, error: `Editing isn't set up yet: add an EDIT_KEY secret (${MIN_KEY_LENGTH}+ characters) in Cloudflare Pages.` }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (!(await keyMatches(env, body && body.key))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ ok: false, error: "That key didn't work" }, 401);
  }
  return responseWithCookies({ ok: true }, 200, await sessionCookies(env));
}
