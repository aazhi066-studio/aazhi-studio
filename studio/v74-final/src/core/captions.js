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
  // balloon caption: fat vinyl letters that get pumped up on the cut; the key word is tomato red, the rest cream
  let size = 122; const txt = c.words.map((w) => w.txt.toUpperCase());
  ctx.save(); ctx.translate(540, 1400); ctx.scale(lerp(.7, 1, p), lerp(.4, 1, p));
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const measure = () => { ctx.font = `900 ${size}px Inter`; return txt.map((x) => ctx.measureText(x).width); };
  const gap = () => size * .36; let m = measure(), tw = m.reduce((a, b) => a + b, 0) + gap() * (m.length - 1);
  if (tw > 860) { size *= 860 / tw; m = measure(); tw = m.reduce((a, b) => a + b, 0) + gap() * (m.length - 1); }
  const each = (f) => { let x = -tw / 2; txt.forEach((s, i) => { f(s, x, c.words[i].hi); x += m[i] + gap(); }); };
  ctx.strokeStyle = '#1B1A2E'; ctx.lineWidth = size * .34; each((s, x) => ctx.strokeText(s, x, size * .05));
  each((s, x, hi) => { ctx.strokeStyle = ctx.fillStyle = hi ? '#A3200F' : '#C9A96A'; ctx.lineWidth = size * .12; ctx.strokeText(s, x, size * .035); });
  each((s, x, hi) => { ctx.strokeStyle = ctx.fillStyle = hi ? '#FF5A41' : '#FFF9EA'; ctx.lineWidth = size * .08; ctx.strokeText(s, x, 0); ctx.fillText(s, x, 0); });
  ctx.restore();
}
