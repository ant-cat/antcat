import { clearCookies, responseWithCookies, sameOrigin, json } from '../../../src/lib/edit-auth.mjs';

export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Bad request' }, 400);
  return responseWithCookies({ ok: true }, 200, clearCookies());
}
