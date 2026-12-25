// Long-form captions: quiet serif subtitles, one or two short lines, low third. Chunks follow the narration's words.
import { ctx, W, seg } from './lib.js';
import { T, lineWords } from './timing.js';
let caps = [];
const MAX = 58;
export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const words = ln.text.split(/\s+/), ws = lineWords(i); if (!ws.length) return;
    if (ws.length !== words.length) console.error(`caption words differ in line ${i}: ${words.length} vs ${ws.length}`);
    // break at sentence ends / commas when possible, never over MAX characters
    const out = []; let cur = [], from = 0;
    const flush = (k) => { if (cur.length) out.push({ from, txt: cur.join(' ') }); cur = []; from = k; };
    words.forEach((w, k) => {
      if ((cur.join(' ') + ' ' + w).length > MAX) flush(k);
      cur.push(w); const len = cur.join(' ').length, rest = words.slice(k + 1).join(' ').length;
      if (/[.?!]$/.test(w) && len > 11 && rest > 11) flush(k + 1);
      else if (/,$/.test(w) && len > 26 && rest > 12 && len + rest > MAX) flush(k + 1);
    });
    flush(0);
    out.forEach((c) => caps.push({ line: i, s: ws[Math.min(c.from, ws.length - 1)].s - 0.05, words: [{ txt: c.txt }] }));
  });
  caps.forEach((c, k) => { const n = caps[k + 1], le = T.lines[c.line].end; c.e = n ? (n.line !== c.line ? Math.min(n.s, le + 0.35) : n.s) : le + 0.4; });
  return caps;
}
export const captionList = () => caps;
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const a = seg(t, c.s, c.s + 0.12), s = c.words[0].txt;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '700 50px Caladea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width;
  ctx.fillStyle = 'rgba(4,9,24,.80)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 - 30, 955, w + 60, 78, 10); ctx.fill();
  ctx.fillStyle = '#FBF3DD'; ctx.fillText(s, W / 2, 996); ctx.restore();
}
