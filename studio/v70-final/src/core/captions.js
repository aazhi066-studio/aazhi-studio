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
  const lt = t - c.s, sc = lt < 0.18 ? lerp(0.7, 1, eob(seg(lt, 0, 0.18))) : 1;
  // woodcut handbill caption: cream strip, black double rule, the key word knocked into a gold block
  ctx.save(); ctx.translate(540, 1400); ctx.scale(sc, sc);
  let size = 84; const txt = c.words.map((w) => w.txt.toUpperCase());
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const measure = () => { ctx.font = `900 ${size}px Inter`; const sp = size * 0.36; return { sp, ws: txt.map((x) => ctx.measureText(x).width) }; };
  let m = measure(), tw = m.ws.reduce((a, b) => a + b, 0) + m.sp * (txt.length - 1);
  if (tw > 860) { size *= 860 / tw; m = measure(); tw = m.ws.reduce((a, b) => a + b, 0) + m.sp * (txt.length - 1); }
  const w = tw / 2 + 44; ctx.fillStyle = '#15110E'; ctx.fillRect(-w - 14, -90, 2 * w + 28, 180); ctx.fillStyle = '#F0E6CF'; ctx.fillRect(-w - 6, -82, 2 * w + 12, 164); ctx.strokeStyle = '#15110E'; ctx.lineWidth = 4; ctx.strokeRect(-w + 6, -70, 2 * w - 12, 140);
  let x = -tw / 2; txt.forEach((s, i) => { if (c.words[i].hi) { ctx.fillStyle = '#EBA91F'; ctx.fillRect(x - size * .13, -size * .56, m.ws[i] + size * .26, size * 1.12); } ctx.fillStyle = '#15110E'; ctx.fillText(s, x, 5); x += m.ws[i] + m.sp; });
  ctx.restore();
}
