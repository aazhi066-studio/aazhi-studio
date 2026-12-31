"""Word timing estimate: python3 -I words_est.py <project dir>. Reads data/lines.json from voice_ph.py (list) and data/narration.wav,
rewrites data/lines.json as {duration, lines:[..., i]} and writes data/words.json [{w, line, s, e}]: words are spread across each line's exact
start/end in proportion to their phoneme count (+ a small pause weight after , . ;)."""
import sys, json, re
from pathlib import Path
from scipy.io import wavfile
from kokoro_onnx.tokenizer import Tokenizer

_ON='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_TE='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def _n2(n): return _ON[n] if n<20 else _TE[n//10]+('-'+_ON[n%10] if n%10 else '')
def _num(m):
    s=m.group(0); n=int(s)
    if len(s)==4 and 1000<n<2000: hi,lo=divmod(n,100); return _n2(hi)+(' hundred' if lo==0 else ' oh '+_ON[lo] if lo<10 else ' '+_n2(lo))
    if 2000<n<2100: return ('two thousand '+_ON[n-2000]) if n<2010 else 'twenty '+_n2(n-2000)
    if n<100: return _n2(n)
    if n<1000: return _ON[n//100]+' hundred'+(' '+_n2(n%100) if n%100 else '')
    return s
def spell(text): return re.sub(r'\d+',_num,text)
P = Path(sys.argv[1]); D = json.load(open(Path(__file__).resolve().parent.parent / 'data' / 'pronunciations.json')); tk = Tokenizer()
sr, x = wavfile.read(P / 'data' / 'narration.wav'); dur = round(len(x) / sr, 3)
L = json.load(open(P / 'data' / 'lines.json')); L = L['lines'] if isinstance(L, dict) else L
words = []
for i, l in enumerate(L):
    l['i'] = i; ws = l['text'].split()
    wt = []
    for w in ws:
        core = re.sub(r"[^A-Za-z']", '', w)
        sp = spell(re.sub(r'[^A-Za-z0-9\']', '', w)); core = core or sp
        n = len(D.get(core) or tk.phonemize(sp if sp != core else core, 'en-us').strip() or core)
        wt.append(max(2, n) + (3 if re.search(r'[,;]$', w) else 5 if re.search(r'[.!?]$', w) else 0))
    tot = sum(wt); t = l['start']; span = l['end'] - l['start']
    for w, k in zip(ws, wt):
        e = t + span * k / tot; words.append({'w': re.sub(r"[^A-Za-z0-9']", '', w), 'line': i, 's': round(t, 3), 'e': round(e, 3)}); t = e
json.dump({'duration': dur, 'lines': L}, open(P / 'data' / 'lines.json', 'w'), indent=1)
json.dump(words, open(P / 'data' / 'words.json', 'w'), indent=1)
print('duration', dur, 'lines', len(L), 'words', len(words))
