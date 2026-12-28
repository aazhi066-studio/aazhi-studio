// Captions: 1-3 words, Inter Black, white with a thick ink outline, ONE yellow word, centre lower third.
// Each script line has "caps": "WHAT IF *YOU | SWALLOW *GUM?"  ("|" = next caption, "*" = the yellow word).
// Without "caps", the line is chunked automatically (2-3 words, the longest word goes yellow).
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, C, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';


export const CAP = { y: 1400, size: 150, maxW: 900 };
let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      // find the chunk's first word in the spoken line (from where the last chunk started); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, p = lt < 0.16 ? eob(seg(lt, 0, 0.16)) : 1;
  // taxiway-sign caption: square black panel, yellow inner line, yellow type; the key word is an inverted yellow panel
  ctx.save(); ctx.translate(540, 1400); ctx.scale(1, lerp(0.35, 1, p));
  let size = 100; const txt = c.words.map((w) => w.txt.toUpperCase());
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const measure = () => { ctx.font = `900 ${size}px Inter`; return txt.map((x) => ctx.measureText(x).width + size * 0.44); };
  let m = measure(), tw = m.reduce((a, b) => a + b, 0);
  if (tw > 860) { size *= 860 / tw; m = measure(); tw = m.reduce((a, b) => a + b, 0); }
  const h = 160, x0 = -tw / 2;
  ctx.fillStyle = '#04050B'; ctx.fillRect(x0 - 26, -h / 2 - 12, tw + 52, h + 24);
  ctx.strokeStyle = '#FFC91F'; ctx.lineWidth = 7; ctx.strokeRect(x0 - 12, -h / 2, tw + 24, h);
  let x = x0; txt.forEach((s, i) => { const hi = c.words[i].hi; if (hi) { ctx.fillStyle = '#FFC91F'; ctx.fillRect(x - (i ? 0 : 8), -h / 2 + 4, m[i] + (i ? 0 : 8) + (i === txt.length - 1 ? 8 : 0), h - 8); } ctx.fillStyle = hi ? '#04050B' : '#FFC91F'; ctx.fillText(s, x + size * 0.22, 6); x += m[i]; });
  ctx.restore();
}
