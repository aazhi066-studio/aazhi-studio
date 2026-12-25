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
    const out = [];
    // sentence by sentence; a long sentence is cut into equal parts, so no word is left alone on screen
    const sent = []; let q = [], q0 = 0; words.forEach((w, k) => { q.push(w); if (/[.?!]$/.test(w) || k === words.length - 1) { sent.push([q0, q]); q = []; q0 = k + 1; } });
    const push = (f, ws2) => { const s = ws2.join(' '), p = out[out.length - 1]; if (p && Math.min(p.txt.length, s.length) < 12 && p.txt.length + s.length < MAX) p.txt += ' ' + s; else out.push({ from: f, txt: s }); };
    for (const [f0, sw] of sent) {
      const len = sw.join(' ').length, n = Math.ceil(len / MAX); let f = 0;
      for (let j = 1; j <= n; j++) {
        let best = sw.length; if (j < n) { let bc = 1e9; for (let k = f + 1; k < sw.length; k++) { const l = sw.slice(f, k).join(' ').length, r = sw.slice(k).join(' ').length; if (l > MAX || r > MAX * (n - j)) continue; const c = Math.abs(l - (l + r) / (n - j + 1)) - (/,$/.test(sw[k - 1]) ? 14 : 0) + (/^(the|a|an|of|to|in|and|is|its|about|two)$/i.test(sw[k - 1]) ? 9 : 0); if (c < bc) { bc = c; best = k; } } }
        push(f0 + f, sw.slice(f, best)); f = best;
      }
    }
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
