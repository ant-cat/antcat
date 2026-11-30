// Applies inline edits to a markdown file. Shared by the Cloudflare save
// function (functions/api/edit/save.js) and the local dev save server.
//
// The page tells us, for each block you changed, the exact character range it
// came from (see remark-edit-map.mjs) and the new markdown for it. Only those
// ranges are rewritten; the rest of the file, frontmatter included, is kept
// exactly as it was.
import { editHash } from './edit-hash.mjs';

export const EDITABLE_PATH = /^src\/content\/(blog|pages)\/[A-Za-z0-9._-]+\.md$/;

export class EditError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function frontmatterEnd(text) {
  if (!text.startsWith('---')) return 0;
  const m = /\r?\n---[ \t]*(\r?\n|$)/.exec(text.slice(3));
  return m ? 3 + m.index + m[0].length : 0;
}

// Keep the bullet style the original list used (*, + or -).
function matchListMarker(original, replacement) {
  const m = /^( {0,3})([*+-])[ \t]/.exec(original);
  if (!m || m[2] === '-') return replacement;
  const bullet = m[2];
  return replacement.replace(/^(\s*)-(?=[ \t])/gm, (_, indent) => indent + bullet);
}

function yamlString(s) {
  return JSON.stringify(s); // a JSON string is a valid YAML double-quoted scalar
}

/**
 * @param {string} text   current file contents
 * @param {object} req    { hash, edits: [{ start, end, markdown }], title? }
 * @returns {{ text: string, hash: string, spans: Array, results: Array }}
 */
export function applyEdits(text, req) {
  if (!req || typeof req !== 'object') throw new EditError('Bad request');
  if (req.hash !== editHash(text)) {
    throw new EditError(
      'This page changed since it was published (your last save may still be going live). Reload in a minute and try again.',
      409,
    );
  }
  const bodyStart = frontmatterEnd(text);
  const edits = Array.isArray(req.edits) ? req.edits : [];
  if (edits.length > 200) throw new EditError('Too many edits in one save');

  // Validate ranges.
  const ops = edits.map((e, i) => {
    const start = Number(e.start), end = Number(e.end);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < bodyStart || end > text.length || end <= start) {
      throw new EditError('An edited block no longer lines up with the file. Reload and try again.', 409);
    }
    if (typeof e.markdown !== 'string' || e.markdown.length > 200000) throw new EditError('Bad markdown');
    return { i, start, end, markdown: e.markdown.replace(/\r\n?/g, '\n').trim() };
  });

  // Title lives in the frontmatter as `title: ...`.
  if (typeof req.title === 'string' && req.title.trim()) {
    const fm = text.slice(0, bodyStart);
    const m = /^title:[^\r\n]*$/m.exec(fm);
    if (!m) throw new EditError('This page has no title field to edit');
    const newLine = 'title: ' + yamlString(req.title.replace(/\s+/g, ' ').trim());
    if (newLine !== m[0]) ops.push({ i: -1, start: m.index, end: m.index + m[0].length, markdown: newLine, isTitle: true });
  }

  ops.sort((a, b) => a.start - b.start);
  for (let k = 1; k < ops.length; k++) {
    if (ops[k].start < ops[k - 1].end) throw new EditError('Edited blocks overlap. Reload and try again.', 409);
  }

  // Build the new file left to right, recording where each replaced span went.
  let out = '';
  let cursor = 0;
  const spans = [];   // [oldStart, oldEnd, newStart, newEnd] for every rewritten span
  const results = []; // per edit index: { start, end } of its new content, or null if removed
  for (const op of ops) {
    let a = op.start, b = op.end, rep;
    if (op.isTitle) {
      rep = op.markdown;
    } else if (op.markdown === '') {
      // Removing a block: swallow the blank lines around it so paragraphs stay
      // separated by exactly one blank line.
      while (a > bodyStart && a > cursor && /\s/.test(text[a - 1])) a--;
      while (b < text.length && /\s/.test(text[b])) b++;
      const before = a > bodyStart;
      const after = b < text.length;
      rep = before && after ? '\n\n' : before ? '\n' : '';
    } else {
      rep = matchListMarker(text.slice(op.start, op.end), op.markdown);
    }
    out += text.slice(cursor, a);
    const ns = out.length;
    out += rep;
    spans.push([a, b, ns, out.length]);
    if (op.i >= 0) {
      results[op.i] = op.markdown === '' ? null : { start: ns, end: out.length };
    }
    cursor = b;
  }
  out += text.slice(cursor);
  if (!out.endsWith('\n')) out += '\n';

  return { text: out, hash: editHash(out), spans, results };
}
