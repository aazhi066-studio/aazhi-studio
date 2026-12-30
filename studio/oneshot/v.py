import json,re,sys,numpy as np
sys.path.insert(0,'/home/claude/az/studio/autopilot/tools')
from scipy.io import wavfile
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
D=json.load(open('/home/claude/az/studio/autopilot/data/pronunciations.json'));print({k:v for k,v in D.items() if 'hanush' in k})
D.setdefault('Dhanushkodi','dʰˌɐnʊʂkˈoːɖi')
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin');t=Tokenizer();SR=24000
L=[("The sea is louder than your train.",.75),("December twenty second, nineteen sixty four. Almost midnight.",.7),("Rain cuts your face. You can't see your own hands.",.75),
("Behind you, a hundred and ten passengers.",.35),("Some are students.",.85),("Dhanushkodi is minutes away.",.55),("Then, the signal goes dead.",1.0),
("The train stops.",.6),("No light. No voice.",.6),("Only water. Close.",.9),("Wait here?",.55),("Or go on?",.9),("One long whistle.",1.7),("The wheels turn.",.8),
("Then the dark, in front of you,",.75),("stands up.",3.6),("No one on this train comes home.",1.1),("Now look at your hand.",.6),("It's still on the whistle.",1.0),("You were never a passenger.",.8),("You were the driver.",2.6)]
def ph(s):
    r=[];run=[]
    def fl():
        if run:r.append(t.phonemize(' '.join(run),'en-us').strip());run.clear()
    for w in re.findall(r"[A-Za-z']+|[.,?]",s):
        if w in D:fl();r.append(D[w])
        elif w in '.,?':fl();r.append(w)
        else:run.append(w)
    fl();return ' '.join(r)
a=[np.zeros(int(.35*SR))];c=.35;o=[]
for s,g in L:
    x=np.asarray(k.create(ph(s),voice='af_heart',speed=.82,is_phonemes=True)[0],float);i=np.where(abs(x)>.01)[0];x=x[max(0,i[0]-200):i[-1]+900]
    x=x/np.sqrt((x**2).mean())*.1;o.append(dict(text=s,s=round(c,3),e=round(c+len(x)/SR,3)));a+=[x,np.zeros(int(g*SR))];c+=len(x)/SR+g
y=np.concatenate(a);np.save('voice.npy',y);json.dump(dict(lines=o,dur=c),open('lines.json','w'))
for q in o:print(q['s'],q['e'],q['text'])
print('DUR',c)
