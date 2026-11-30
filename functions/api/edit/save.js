// Saves an inline edit as a commit on GitHub. Cloudflare Pages then rebuilds
// the site from main, so the change is live about a minute later.
import { isSignedIn, sameOrigin, json } from '../../../src/lib/edit-auth.mjs';
import { applyEdits, EditError, EDITABLE_PATH } from '../../../src/lib/edit-patch.mjs';

function fromBase64(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: 'Bad request' }, 400);
  if (!(await isSignedIn(request, env))) return json({ ok: false, error: 'Signed out. Reload the page with ?edit to sign in again.' }, 401);
  if (!env.GITHUB_TOKEN) return json({ ok: false, error: "Saving isn't set up yet: add a GITHUB_TOKEN secret in Cloudflare Pages." }, 503);
  if (Number(request.headers.get('Content-Length') || 0) > 1_000_000) return json({ ok: false, error: 'Edit too large' }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  const path = body && body.path;
  if (typeof path !== 'string' || !EDITABLE_PATH.test(path)) return json({ ok: false, error: "This page can't be edited here" }, 400);

  const repo = env.GITHUB_REPO || 'ant-cat/antcat';
  const branch = env.GITHUB_BRANCH || 'main';
  const url = `https://api.github.com/repos/${repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'antcat-inline-editor',
  };

  const got = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
  if (!got.ok) {
    return json({ ok: false, error: `GitHub said ${got.status} when reading the file. Check GITHUB_TOKEN.` }, 502);
  }
  const file = await got.json();
  const text = fromBase64(file.content);

  let result;
  try {
    result = applyEdits(text, body);
  } catch (e) {
    if (e instanceof EditError) return json({ ok: false, error: e.message }, e.status);
    throw e;
  }
  if (result.text === text) return json({ ok: true, committed: false, ...result, text: undefined });

  const name = path.split('/').pop().replace(/\.md$/, '');
  const put = await fetch(url, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Inline edit: ${name}`,
      content: toBase64(result.text),
      sha: file.sha,
      branch,
    }),
  });
  if (put.status === 409 || put.status === 422) {
    return json({ ok: false, error: 'The file changed on GitHub while saving. Reload and try again.' }, 409);
  }
  if (!put.ok) return json({ ok: false, error: `GitHub said ${put.status} when saving. Check GITHUB_TOKEN can write to ${repo}.` }, 502);
  const saved = await put.json();

  return json({
    ok: true,
    committed: true,
    hash: result.hash,
    spans: result.spans,
    results: result.results,
    commit: saved.commit && saved.commit.html_url,
  });
}
