// Remark plugin: tags each top-level markdown block with the character range
// it came from in the source file (data-src="start:end"), and records a hash of
// the whole file. The inline editor uses these so a save only rewrites the
// blocks you actually changed; everything else stays byte-for-byte the same.
import fs from 'node:fs';
import { editHash } from './edit-hash.mjs';

const EDITABLE = new Set(['paragraph', 'heading', 'blockquote', 'list']);

export default function remarkEditMap() {
  return (tree, file) => {
    const path = file.path || file.history?.[0];
    if (!path || !/\/src\/content\/(blog|pages)\/[^/]+\.md$/.test(path)) return;
    let full;
    try { full = fs.readFileSync(path, 'utf8'); } catch { return; }
    const body = String(file.value ?? '');
    if (!body || !full.endsWith(body)) return; // can't map offsets safely
    const base = full.length - body.length;

    for (const node of tree.children) {
      if (!EDITABLE.has(node.type)) continue;
      const s = node.position?.start?.offset;
      const e = node.position?.end?.offset;
      if (s == null || e == null) continue;
      node.data ??= {};
      node.data.hProperties ??= {};
      node.data.hProperties['data-src'] = `${base + s}:${base + e}`;
    }

    const fm = (file.data.astro ??= {}).frontmatter ??= {};
    fm.editHash = editHash(full);
  };
}
