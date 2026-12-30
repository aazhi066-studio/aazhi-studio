import json,re,os,sys,numpy as np
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
D=json.load(open(os.environ.get('PRON','/home/user/aazhi-studio/studio/autopilot/data/pronunciations.json')))
D.setdefault('Kollipavai','kˌollɪppˈaːʋɐj')
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin');t=Tokenizer();SR=24000
L=[("You are not alone on this hill.",.75),("The Kolli Hills. A very old Tamil legend.",.7),("Rain hits your eyes.",.5),("You don't blink.",.8),
("Far below, holy men sit around one small fire.",.6),("Something is climbing toward them.",.9),("Thunder. The ground shakes.",.45),("You don't move.",.8),
("Then the fire goes out.",.9),("Stay hidden?",.55),("Or let it see you?",.9),("It turns.",.6),("It climbs.",1.9),("Now you can feel its breath.",1.7),
("And you smile.",1.5),("It never sees the morning.",1.0),("You were never the one in danger.",.8),("You were never flesh.",1.0),
("You are Kollipavai.",.45),("The maiden who guards the hill.",.8),("No storm can change you, the old poems say.",2.6)]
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
    x=np.asarray(k.create(ph(s),voice='af_heart',speed=.85,is_phonemes=True)[0],float);i=np.where(abs(x)>.01)[0];x=x[max(0,i[0]-200):i[-1]+900]
    x=x/np.sqrt((x**2).mean())*.1;o.append(dict(text=s,s=round(c,3),e=round(c+len(x)/SR,3)));a+=[x,np.zeros(int(g*SR))];c+=len(x)/SR+g
np.save('voice.npy',np.concatenate(a));json.dump(dict(lines=o,dur=c),open('lines.json','w'))
for i,q in enumerate(o):print(i,q['s'],q['e'],q['text'])
print('DUR',c,'words',sum(len(l[0].split()) for l in L));print(ph("You are Kollipavai."))
