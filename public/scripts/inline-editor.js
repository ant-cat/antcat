// ant.cat inline editor
//
// Click "Edit page", fix text right on the page, press Save. Only the blocks
// you changed are turned back into markdown; every other line of the file is
// left exactly as it was. Live, a save becomes a commit on main (Cloudflare
// redeploys in about a minute). In `npm run dev` it writes the local file.
(function () {
  'use strict';
  var cfg = window.__antcatEdit || {};
  var root = document.querySelector('[data-edit-root]');
  if (!root) return;
  var titleEl = document.querySelector('[data-edit-title]');
  var API = cfg.dev ? 'http://localhost:4322' : '/api/edit';
  var BLOCK_TAGS = /^(P|H[1-6]|BLOCKQUOTE|UL|OL)$/;

  var state = {
    path: root.getAttribute('data-edit-path'),
    hash: root.getAttribute('data-edit-hash'),
    editing: false,
    saving: false,
    blocks: [],          // { el, start, end, html }
    titleText: '',
    originals: new WeakSet(),
  };

  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = [
    '.ie-bar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 32px);background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--border,#ccc);border-radius:10px;padding:8px 10px;box-shadow:0 6px 28px rgba(0,0,0,.25);font-family:var(--mono,monospace);font-size:.72rem}',
    '.ie-bar button{font:inherit;border:1px solid var(--border,#ccc);background:transparent;color:inherit;border-radius:6px;padding:6px 10px;cursor:pointer;min-height:32px}',
    '.ie-bar button:hover{border-color:var(--accent,#2A9D8F)}',
    '.ie-bar button.ie-primary{background:var(--accent,#2A9D8F);border-color:var(--accent,#2A9D8F);color:#fff;font-weight:600}',
    '.ie-bar button:disabled{opacity:.4;cursor:default}',
    '.ie-bar .ie-fmt{font-family:Georgia,serif;font-size:.85rem;min-width:32px}',
    '.ie-status{color:var(--text3,#888);padding:0 6px;letter-spacing:.03em}',
    '.ie-status.ie-warn{color:#E76F51}.ie-status.ie-ok{color:var(--accent,#2A9D8F)}',
    '.ie-sep{width:1px;height:20px;background:var(--border,#ccc);margin:0 2px}',
    '[data-ie-on] [contenteditable=true],[data-ie-title][contenteditable]{outline:1px dashed transparent;outline-offset:4px;border-radius:3px;transition:outline-color .15s}',
    '[data-ie-on] [contenteditable=true]:hover,[data-ie-title][contenteditable]:hover{outline-color:var(--border,#ccc)}',
    '[data-ie-on] [contenteditable=true]:focus,[data-ie-title][contenteditable]:focus{outline:1px solid var(--accent,#2A9D8F)}',
    '.ie-login{border:1px solid var(--border,#ccc);border-radius:10px;background:var(--surface,#fff);color:var(--text,#111);padding:20px;max-width:340px;width:calc(100vw - 48px);font-family:var(--mono,monospace);font-size:.75rem}',
    '.ie-login::backdrop{background:rgba(0,0,0,.45)}',
    '.ie-login input{width:100%;box-sizing:border-box;margin:10px 0;padding:9px;border:1px solid var(--border,#ccc);border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:16px}',
    '.ie-login .ie-row{display:flex;gap:8px;justify-content:flex-end}',
    '.ie-login button{font:inherit;border:1px solid var(--border,#ccc);background:transparent;color:inherit;border-radius:6px;padding:7px 12px;cursor:pointer}',
    '.ie-login button.ie-primary{background:var(--accent,#2A9D8F);border-color:var(--accent,#2A9D8F);color:#fff}',
    '.ie-login .ie-err{color:#E76F51;min-height:1em}',
  ].join('\n');
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.className = 'ie-bar';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Page editor');
  document.body.appendChild(bar);

  function btn(label, title, onClick, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = label;
    b.title = title;
    if (cls) b.className = cls;
    // keep the text selection when clicking toolbar buttons
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', onClick);
    return b;
  }
  function sep() { var s = document.createElement('span'); s.className = 'ie-sep'; return s; }
  var statusEl = document.createElement('span');
  statusEl.className = 'ie-status';
  function status(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'ie-status' + (kind ? ' ie-' + kind : '');
  }

  function showIdle() {
    bar.innerHTML = '';
    bar.appendChild(btn('✎ Edit page', 'Edit this page', startEditing, 'ie-primary'));
    if (!cfg.dev) bar.appendChild(btn('Sign out', 'Stop editing on this browser', signOut));
  }

  var saveBtn;
  function showEditing() {
    bar.innerHTML = '';
    status(cfg.dev ? 'Editing (local)' : 'Editing', '');
    bar.appendChild(statusEl);
    bar.appendChild(sep());
    bar.appendChild(btn('<b>B</b>', 'Bold (Ctrl/⌘+B)', function () { document.execCommand('bold'); }, 'ie-fmt'));
    bar.appendChild(btn('<i>I</i>', 'Italic (Ctrl/⌘+I)', function () { document.execCommand('italic'); }, 'ie-fmt'));
    bar.appendChild(btn('Link', 'Add or remove a link (Ctrl/⌘+K)', makeLink));
    bar.appendChild(sep());
    bar.appendChild(btn('Done', 'Stop editing', stopEditing));
    saveBtn = btn('Save', 'Save (Ctrl/⌘+S)', save, 'ie-primary');
    saveBtn.disabled = true;
    bar.appendChild(saveBtn);
  }

  // ---------- editing ----------
  function collectBlocks() {
    state.blocks = [];
    var kids = root.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      var src = el.getAttribute('data-src');
      if (!src || !BLOCK_TAGS.test(el.tagName)) continue;
      var m = /^(\d+):(\d+)$/.exec(src);
      if (!m) continue;
      state.blocks.push({ el: el, start: +m[1], end: +m[2], html: el.innerHTML });
    }
  }

  function markOriginals() {
    state.originals = new WeakSet();
    root.querySelectorAll('*').forEach(function (n) { state.originals.add(n); });
  }

  function startEditing() {
    if (state.editing) return;
    state.editing = true;
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
    collectBlocks();
    markOriginals();
    root.setAttribute('data-ie-on', '');
    state.blocks.forEach(function (b) {
      b.el.setAttribute('contenteditable', 'true');
      b.el.setAttribute('spellcheck', 'true');
      b.html = b.el.innerHTML;
    });
    if (titleEl) {
      titleEl.setAttribute('contenteditable', 'true');
      titleEl.setAttribute('data-ie-title', '');
      state.titleText = titleEl.textContent;
    }
    showEditing();
    if (!state.blocks.length) status('Nothing on this page can be edited here', 'warn');
  }

  function stopEditing() {
    if (isDirty() && !confirm('Discard unsaved changes?')) return;
    if (isDirty()) { location.reload(); return; }
    state.editing = false;
    root.removeAttribute('data-ie-on');
    state.blocks.forEach(function (b) { b.el.removeAttribute('contenteditable'); });
    if (titleEl) { titleEl.removeAttribute('contenteditable'); titleEl.removeAttribute('data-ie-title'); }
    showIdle();
  }

  function changedBlocks() {
    return state.blocks.filter(function (b) { return b.el.isConnected && b.el.innerHTML !== b.html; });
  }
  function titleChanged() {
    return !!titleEl && titleEl.textContent.replace(/\s+/g, ' ').trim() !== state.titleText.replace(/\s+/g, ' ').trim();
  }
  function isDirty() { return state.editing && (changedBlocks().length > 0 || titleChanged()); }

  function refreshDirty() {
    if (!state.editing || state.saving) return;
    var dirty = isDirty();
    if (saveBtn) saveBtn.disabled = !dirty;
    if (dirty) status('● Unsaved changes', 'warn');
  }

  function editableHost(node) {
    while (node && node !== document.body) {
      if (node.nodeType === 1 && node.getAttribute('contenteditable') === 'true') return node;
      node = node.parentNode;
    }
    return null;
  }

  function makeLink() {
    var sel = window.getSelection();
    if (!sel.rangeCount || !editableHost(sel.anchorNode)) { status('Select some text first', 'warn'); return; }
    var a = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode).closest('a');
    var current = a ? a.getAttribute('href') : '';
    var url = prompt('Link address (leave empty to remove the link)', current || 'https://');
    if (url === null) return;
    url = url.trim();
    if (!url || url === 'https://') { document.execCommand('unlink'); }
    else if (/^(https?:|mailto:|\/|#)/i.test(url)) { document.execCommand('createLink', false, url); }
    else { status('Links must start with https://, mailto: or /', 'warn'); }
    refreshDirty();
  }

  document.addEventListener('input', function (e) { if (editableHost(e.target)) refreshDirty(); });

  document.addEventListener('keydown', function (e) {
    if (!state.editing) return;
    var mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === 's') { e.preventDefault(); if (isDirty()) save(); return; }
    var host = editableHost(e.target);
    if (!host) return;
    if (mod && e.key === 'k') { e.preventDefault(); makeLink(); return; }
    // headings and the title are one line
    if (e.key === 'Enter' && (/^H[1-6]$/.test(host.tagName) || host === titleEl)) { e.preventDefault(); }
  });

  // Paste as plain text so nothing brings its own fonts or colors along.
  document.addEventListener('paste', function (e) {
    if (!state.editing || !editableHost(e.target)) return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text/plain');
    var host = editableHost(e.target);
    if (/^H[1-6]$/.test(host.tagName) || host === titleEl) text = text.replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertText', false, text);
  });

  window.addEventListener('beforeunload', function (e) {
    if (isDirty()) { e.preventDefault(); e.returnValue = ''; }
  });

  // ---------- HTML -> markdown for the blocks you changed ----------
  var BR = '\u0000BR\u0000';

  function escText(s) {
    return s
      .replace(/\\/g, '\\\\')
      .replace(/([`*\[\]])/g, '\\$1')
      // underscores inside a word (snake_case) are safe; any other could start emphasis
      .replace(/_/g, function (m, i, str) {
        return /[A-Za-z0-9]/.test(str.charAt(i - 1)) && /[A-Za-z0-9]/.test(str.charAt(i + 1)) ? '_' : '\\_';
      })
      .replace(/<(?=[A-Za-z\/!?])/g, '\\<');
  }

  function attrsExcept(el, allowed) {
    for (var i = 0; i < el.attributes.length; i++) {
      if (allowed.indexOf(el.attributes[i].name) === -1) return true;
    }
    return false;
  }

  function openTag(el) {
    var s = '<' + el.tagName.toLowerCase();
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name === 'contenteditable' || a.name === 'spellcheck') continue;
      s += ' ' + a.name + '="' + a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"';
    }
    return s + '>';
  }

  function wrap(inner, mark) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner);
    if (!m[2]) return inner;
    return m[1] + mark + m[2] + mark + m[3];
  }

  function inline(node) {
    var out = '';
    node.childNodes.forEach(function (c) { out += inlineNode(c); });
    return out;
  }

  function inlineNode(c) {
    if (c.nodeType === 3) return escText(c.nodeValue.replace(/ /g, ' ').replace(/[\t\r\n ]+/g, ' '));
    if (c.nodeType !== 1) return '';
    var tag = c.tagName;
    var isNew = !state.originals.has(c);
    switch (tag) {
      case 'BR': return BR;
      case 'STRONG': case 'B': return wrap(inline(c), '**');
      case 'EM': case 'I': return wrap(inline(c), '*');
      case 'DEL': case 'S': case 'STRIKE': return wrap(inline(c), '~~');
      case 'CODE': {
        var t = c.textContent;
        var fence = t.indexOf('`') >= 0 ? '``' : '`';
        return fence + (fence === '``' ? ' ' + t + ' ' : t) + fence;
      }
      case 'A': {
        var href = c.getAttribute('href') || '';
        if (attrsExcept(c, ['href', 'title'])) return openTag(c) + inline(c) + '</a>';
        var text = inline(c);
        if (!text.trim()) return '';
        var dest = /[\s()<>]/.test(href) ? '<' + href.replace(/>/g, '%3E') + '>' : href;
        var title = c.getAttribute('title');
        return '[' + text + '](' + dest + (title ? ' "' + title.replace(/"/g, '\\"') + '"' : '') + ')';
      }
      case 'IMG': {
        if (attrsExcept(c, ['src', 'alt', 'title'])) return c.outerHTML;
        var src = c.getAttribute('src') || '';
        if (/[\s()<>]/.test(src)) src = '<' + src + '>';
        return '![' + escText(c.getAttribute('alt') || '') + '](' + src + ')';
      }
      case 'INPUT':
        if (c.type === 'checkbox') return c.checked ? '[x] ' : '[ ] ';
        return '';
      case 'SPAN': case 'FONT':
        // spans the browser adds while editing carry inline styles; drop them
        if (isNew || !c.attributes.length) return inline(c);
        return openTag(c) + inline(c) + '</' + tag.toLowerCase() + '>';
      case 'P': case 'DIV':
        return BR + inline(c) + BR;
      case 'IFRAME': case 'VIDEO': case 'AUDIO': case 'SVG': case 'svg': case 'PICTURE':
        return c.outerHTML;
      default:
        // sup, sub, kbd, mark and friends: keep them as HTML, text inside stays markdown
        return openTag(c) + inline(c) + '</' + tag.toLowerCase() + '>';
    }
  }

  function escLineStart(line) {
    return line
      .replace(/^(\s*)(#{1,6}(\s|$))/, '$1\\$2')
      .replace(/^(\s*)>/, '$1\\>')
      .replace(/^(\s*)([-+*])(\s)/, '$1\\$2$3')
      .replace(/^(\s*)(\d+)([.)])(\s)/, '$1$2\\$3$4')
      .replace(/^(\s*)(=+|-+)\s*$/, '$1\\$2');
  }

  // Turn inline output into text, with <br> as markdown hard breaks.
  function finishInline(s) {
    s = s.replace(/ {2,}/g, ' ');
    var lines = s.split(BR).map(function (l) { return l.trim(); });
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    return lines.map(escLineStart).join('\\\n');
  }

  // A run of mixed inline content and block children -> paragraphs.
  function blocks(container) {
    var parts = [];
    var run = '';
    function flush() {
      var t = finishInline(run);
      if (t) parts.push(t);
      run = '';
    }
    container.childNodes.forEach(function (c) {
      if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) { flush(); var b = blocks(c); if (b) parts.push(b); }
      else if (c.nodeType === 1 && /^(UL|OL)$/.test(c.tagName)) { flush(); var l = list(c); if (l) parts.push(l); }
      else if (c.nodeType === 1 && /^H[1-6]$/.test(c.tagName)) { flush(); var h = heading(c); if (h) parts.push(h); }
      else if (c.nodeType === 1 && c.tagName === 'BLOCKQUOTE') { flush(); var q = quote(c); if (q) parts.push(q); }
      else run += inlineNode(c);
    });
    flush();
    return parts.join('\n\n');
  }

  function heading(el) {
    var t = finishInline(inline(el)).replace(/\\\n/g, ' ');
    return t ? new Array(+el.tagName[1] + 1).join('#') + ' ' + t : '';
  }

  function quote(el) {
    var inner = blocks(el);
    if (!inner) return '';
    return inner.split('\n').map(function (l) { return l ? '> ' + l : '>'; }).join('\n');
  }

  function list(el) {
    var ordered = el.tagName === 'OL';
    var n = ordered ? parseInt(el.getAttribute('start') || '1', 10) : 0;
    var items = [];
    var loose = false;
    var after = [];
    Array.prototype.forEach.call(el.children, function (li) {
      // Pressing Enter twice at the end of a list can leave a paragraph inside it
      if (li.tagName !== 'LI') { var x = blocks(li) || finishInline(inline(li)); if (x) after.push(x); return; }
      if (li.querySelector(':scope > p')) loose = true;
      var parts = [];
      var run = '';
      function flush() { var t = finishInline(run); if (t) parts.push({ md: t, list: false }); run = ''; }
      li.childNodes.forEach(function (c) {
        if (c.nodeType === 1 && /^(UL|OL)$/.test(c.tagName)) { flush(); var l = list(c); if (l) parts.push({ md: l, list: true }); }
        else if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) { flush(); var b = blocks(c); if (b) parts.push({ md: b, list: false }); }
        else run += inlineNode(c);
      });
      flush();
      if (!parts.length) return;
      var marker = ordered ? (n++) + '. ' : '- ';
      var pad = new Array(marker.length + 1).join(' ');
      var md = parts[0].md;
      for (var k = 1; k < parts.length; k++) {
        md += (parts[k].list && !loose ? '\n' : '\n\n') + parts[k].md;
      }
      md = md.split('\n').map(function (l, i) { return i === 0 ? marker + l : (l ? pad + l : l); }).join('\n');
      items.push(md);
    });
    var md = items.join(loose ? '\n\n' : '\n');
    return after.length ? (md ? md + '\n\n' : '') + after.join('\n\n') : md;
  }

  function blockToMarkdown(el) {
    var tag = el.tagName;
    if (/^H[1-6]$/.test(tag)) return heading(el);
    if (tag === 'BLOCKQUOTE') return quote(el);
    if (tag === 'UL' || tag === 'OL') return list(el);
    return blocks(el); // P (may hold extra paragraphs typed with Enter)
  }

  // ---------- saving ----------
  function shift(pos, spans) {
    var d = 0;
    for (var i = 0; i < spans.length; i++) {
      var s = spans[i];
      if (s[1] <= pos) d += (s[3] - s[2]) - (s[1] - s[0]);
    }
    return pos + d;
  }

  function save() {
    if (state.saving || !isDirty()) return;
    var changed = changedBlocks();
    var edits = changed.map(function (b) {
      var md = blockToMarkdown(b.el);
      var hasMedia = b.el.querySelector('img,iframe,video,audio');
      if (!md && hasMedia) md = null; // never silently drop media
      return { block: b, start: b.start, end: b.end, markdown: md };
    });
    if (edits.some(function (e) { return e.markdown === null; })) {
      status('Couldn’t read one of your edits. Nothing saved.', 'warn');
      return;
    }
    var payload = {
      path: state.path,
      hash: state.hash,
      edits: edits.map(function (e) { return { start: e.start, end: e.end, markdown: e.markdown }; }),
    };
    if (titleChanged()) payload.title = titleEl.textContent.replace(/\s+/g, ' ').trim();

    state.saving = true;
    saveBtn.disabled = true;
    status('Saving…', '');
    fetch(API + '/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Unexpected reply (' + r.status + ')' }; }); })
      .then(function (data) {
        state.saving = false;
        if (!data.ok) {
          saveBtn.disabled = false;
          status('✗ ' + (data.error || 'Save failed'), 'warn');
          return;
        }
        // Move every block's source range to where it sits in the new file.
        var spans = data.spans || [];
        var editedIndex = new Map();
        edits.forEach(function (e, i) { editedIndex.set(e.block, i); });
        state.blocks = state.blocks.filter(function (b) {
          if (editedIndex.has(b)) {
            var res = data.results[editedIndex.get(b)];
            if (!res) { b.el.remove(); return false; }
            b.start = res.start; b.end = res.end;
          } else {
            b.start = shift(b.start, spans); b.end = shift(b.end, spans);
          }
          b.el.setAttribute('data-src', b.start + ':' + b.end);
          b.html = b.el.innerHTML;
          return true;
        });
        state.hash = data.hash;
        root.setAttribute('data-edit-hash', data.hash);
        if (titleEl) state.titleText = titleEl.textContent;
        markOriginals();
        status(data.committed === false ? '✓ No changes to save'
          : cfg.dev ? '✓ Saved to the file' : '✓ Saved. Live on ant.cat in about a minute', 'ok');
      })
      .catch(function () {
        state.saving = false;
        saveBtn.disabled = false;
        status(cfg.dev ? '✗ Can’t reach the edit server (run npm run dev:edit)' : '✗ Couldn’t reach the server. Nothing saved.', 'warn');
      });
  }

  // ---------- sign in / out (live site only) ----------
  function setFlag(on) {
    document.cookie = 'antcat_editor=' + (on ? '1; Max-Age=2592000' : '; Max-Age=0') + '; Path=/; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : '');
  }

  function signOut() {
    fetch(API + '/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' })
      .finally(function () { setFlag(false); bar.remove(); });
  }

  function showLogin() {
    var d = document.createElement('dialog');
    d.className = 'ie-login';
    d.innerHTML = '<form method="dialog"><div>Enter your edit key to edit ant.cat on this browser.</div>' +
      '<input type="password" autocomplete="current-password" aria-label="Edit key" required>' +
      '<div class="ie-err" aria-live="polite"></div>' +
      '<div class="ie-row"><button type="button" data-cancel>Cancel</button><button class="ie-primary" type="submit">Unlock</button></div></form>';
    document.body.appendChild(d);
    var input = d.querySelector('input');
    var err = d.querySelector('.ie-err');
    d.querySelector('[data-cancel]').addEventListener('click', function () { d.close(); d.remove(); bar.remove(); });
    d.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      fetch(API + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ key: input.value }),
      })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Unexpected reply (' + r.status + ')' }; }); })
        .then(function (data) {
          if (!data.ok) { err.textContent = data.error || 'That key didn’t work'; return; }
          input.value = '';
          d.close(); d.remove();
          setFlag(true);
          showIdle();
        })
        .catch(function () { err.textContent = 'Couldn’t reach the server'; });
    });
    d.showModal();
    input.focus();
  }

  // used by scripts/test-inline-editor.mjs
  if (cfg.test) { window.__antcatEditTest = { blockToMarkdown: blockToMarkdown, collectBlocks: collectBlocks, markOriginals: markOriginals, state: state }; return; }

  if (cfg.dev) { showIdle(); return; }
  bar.style.display = 'none';
  fetch(API + '/session', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : { ok: false }; })
    .catch(function () { return { ok: false }; })
    .then(function (data) {
      bar.style.display = '';
      if (data.ok) { setFlag(true); showIdle(); }
      else {
        setFlag(false);
        if (cfg.wantLogin) showLogin(); else bar.remove();
      }
    });
})();
