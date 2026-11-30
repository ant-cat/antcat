// dev-server.js — local save server for the inline editor.
// Runs on port 4322 alongside `astro dev` (npm run dev:edit). Never ships to
// production; the live site saves through functions/api/edit/save.js instead.
// Both use the same patch code, so only the blocks you changed are rewritten.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { applyEdits, EditError, EDITABLE_PATH } from './src/lib/edit-patch.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = 4322;

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.method === 'POST' && req.url === '/save') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        if (typeof payload.path !== 'string' || !EDITABLE_PATH.test(payload.path)) throw new EditError("This page can't be edited here");
        const filePath = path.join(ROOT, payload.path);
        const text = fs.readFileSync(filePath, 'utf8');
        const result = applyEdits(text, payload);
        const committed = result.text !== text;
        if (committed) fs.writeFileSync(filePath, result.text, 'utf8');
        console.log(`[edit] ${committed ? 'saved' : 'no change'} ${payload.path}`);
        send(res, 200, { ok: true, committed, hash: result.hash, spans: result.spans, results: result.results });
      } catch (e) {
        console.error('[edit] error:', e.message);
        send(res, e.status || 400, { ok: false, error: e.message });
      }
    });
    return;
  }

  res.writeHead(404); res.end();
});

// Bind to localhost only so nobody else on the network can write to your posts
server.listen(PORT, '127.0.0.1', () => {
  console.log(`[edit server] listening on http://localhost:${PORT}`);
});
