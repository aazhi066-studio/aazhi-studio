"""Phoneme narration: python3 -I voice_ph.py <script.json> <outdir>. Tamil names from data/pronunciations.json, rest via espeak en-us. One pass per line, 4 processes."""
import sys, json, re, numpy as np
from pathlib import Path
from scipy.io import wavfile
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
root=Path(__file__).resolve().parent.parent
D=json.load(open(root/'data'/'pronunciations.json'))
S=json.load(open(sys.argv[1])); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
import os, hashlib, multiprocessing as mp, onnxruntime as ort
t=Tokenizer(); K=None
def init():
    global K
    o=ort.SessionOptions(); o.intra_op_num_threads=1; H='/root/.faceless-shorts/kokoro/'
    K=Kokoro.from_session(ort.InferenceSession(H+'kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),H+'voices-v1.0.bin')
CACHE=Path(os.environ.get('VOICE_CACHE','/tmp/voice_cache')); CACHE.mkdir(exist_ok=True)
def key(l): return CACHE/(hashlib.sha1(f"{S['voice']}|{S['speed']}|{ph(l['text'])}".encode()).hexdigest()+'.npy')
def one(l):
    f=key(l)
    if not f.exists(): np.save(f,trim(np.asarray(K.create(ph(l['text']),voice=S['voice'],speed=S['speed'],is_phonemes=True)[0],dtype=np.float64)))
    return np.load(f)
SR=24000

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
def ph(text):
    toks=re.findall(r"[A-Za-z']+|[.,;!?]",spell(text)); res=[]; run=[]
    def flush():
        if run: res.append(t.phonemize(' '.join(run),'en-us').strip()); run.clear()
    for w in toks:
        if w in D: flush(); res.append(D[w])
        elif w in '.,;!?': run.append(w) if False else (flush(), res.append(w))
        else: run.append(w)
    flush(); return ' '.join(res)
def trim(x,thr=0.008):
    i=np.where(np.abs(x)>thr)[0]; return x[max(0,i[0]-240):min(len(x),i[-1]+720)] if len(i) else x
with mp.get_context('fork').Pool(4,init) as P: X=P.map(one,S['lines'],chunksize=2)
aud=[np.zeros(int(S.get('lead',0.6)*SR))]; cur=aud[0].size/SR; lines=[]
for l,x in zip(S['lines'],X):
    lines.append({'text':l['text'],'caps':l['caps'],'start':round(cur,3),'end':round(cur+len(x)/SR,3)})
    g=np.zeros(int(l.get('gap',0.5)*SR)); aud+= [x,g]; cur+=(len(x)+len(g))/SR
aud.append(np.zeros(int(S.get('outro',0.5)*SR)))
y=np.concatenate(aud); y=y/np.abs(y).max()*0.89
wavfile.write(out/'narration.wav',SR,(y*32767).astype(np.int16)); json.dump(lines,open(out/'lines.json','w'),indent=1)
print('duration',round(len(y)/SR,1),'s; lines',len(lines)); print(ph(S['lines'][4]['text']))

if "--ph" in sys.argv: [print(i,ph(l["text"])) for i,l in enumerate(S["lines"])]
