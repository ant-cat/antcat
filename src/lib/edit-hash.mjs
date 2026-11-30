// Shared by the build (remark plugin), the Cloudflare save function and the
// local dev save server, so all three agree on whether a file has changed.
// FNV-1a over UTF-16 code units: tiny, dependency-free, runs anywhere.
export function editHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0') + ':' + text.length;
}
