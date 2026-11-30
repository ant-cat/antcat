import { isSignedIn, json } from '../../../src/lib/edit-auth.mjs';

export async function onRequestGet({ request, env }) {
  return json({ ok: await isSignedIn(request, env) });
}
