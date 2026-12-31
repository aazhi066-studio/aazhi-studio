import sys,re
WHO=sys.argv[1]
import numpy as np,soundfile as sf,subprocess,json
from scipy.signal import butter,sosfilt,fftconvolve
D='/home/claude/az/voice/out/kar_'+WHO+'.geetha/';SR=48000
CF={'arun':([2,0,1,1,2,0,1,1,1,0,1],[155,146,137,151,158,149,139,162,138,147,151],148),'anitha':(json.load(open('pk.json')) if WHO=='anitha' else (0,0,0))}[WHO]
pick,pp,tg=CF;sh=[float(np.clip(12*np.log2(tg/p),-1.6,1.6)) for p in pp]
gain=[-1.5,-1,0,0,1,.5,-3,0,0,1.5,-1]
gap=[1.6,1.2,1.1,1.5,1.1,1.0,2.4,1.5,1.1,1.6,0]
rg=np.random.default_rng(9)
def f(x,lo=None,hi=None):
    s=butter(2,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(2,lo or hi,'high' if lo else 'low',fs=SR,output='sos');return sosfilt(s,x)
S=[];X=[];t=1.6
for i in range(11):
    r=2**(sh[i]/12);subprocess.run(['ffmpeg','-v','error','-y','-i',D+f'{i:02d}_{pick[i]}.wav','-af',f'aresample=48000,asetrate={int(48000*r)},aresample=48000,atempo={(.97 if WHO=='arun' else 1)/r:.5f}','t.wav'],check=True)
    x=sf.read('t.wav')[0];e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'));k=np.where(e>max(.004,e.max()*.03))[0];x=x[max(0,k[0]-1900):k[-1]+5000]
    x=x/np.sqrt((x[abs(x)>.01]**2).mean())*.1*10**(gain[i]/20);x[:480]*=np.linspace(0,1,480);x[-2400:]*=np.linspace(1,0,2400);S.append(t);X.append(x);t+=len(x)/SR+gap[i]
DUR=t+2.5;N=int(DUR*SR);T=np.arange(N)/SR;V=np.zeros(N);E=[]
for s,x in zip(S,X):p=int(s*SR);V[p:p+len(x)]+=x;E.append(s+len(x)/SR)
B=np.zeros((2,N))
def put(x,at,g,pan=0):
    i=int(at*SR);n=min(len(x),N-i);B[0,i:i+n]+=x[:n]*g*np.sqrt((1-pan)/2)*1.4;B[1,i:i+n]+=x[:n]*g*np.sqrt((1+pan)/2)*1.4
nz=lambda d:rg.standard_normal(int(d*SR))

def breath(at,g,pan):
    for d,o,lo,hi in((1.0,0,500,2400),(1.3,1.15,280,1500)):
        x=nz(d);put(f(x,lo,hi)*np.sin(np.pi*np.linspace(0,1,len(x)))**1.6,at+o,g*(1 if o else .7),pan)
for at,g,p in((.1,.10,.75),(E[0]+.05,.22,.8),(E[5]-.1,.14,-.8),(E[6]+.45,.36,.0)):breath(at,g,p)
for j in range(9): # door creak
    n=int(.17*SR);k=np.arange(n)/SR;put(np.sign(np.sin(2*np.pi*(70+j*6+30*k)*k))*np.exp(-k*16),E[1]-1.1+j*.13+rg.uniform(0,.04),.018,-.4)
B=np.array([b*.6+f(b,250,2600)*.7 for b in B])
def step(at,g,p):k=np.arange(int(.22*SR))/SR;put(f((np.sin(2*np.pi*75*k)*.8+rg.standard_normal(len(k))*.35)*np.exp(-k*24),45,1100),at,g,p)
a=S[4]+.2
while a<E[4]-1.3:step(a,.26,0);step(a+.24,.24,.7);a+=.62
step(E[4]+.55,.4,.75)   # one step after you have stopped
dr=sum(np.sin(2*np.pi*h*T+np.sin(T*.23*i))*g for i,(h,g) in enumerate([(36.7,1),(38.9,.5),(55,.5),(77.8,.18)],1))
env=np.interp(T,[0,2,S[5],E[6],E[6]+.12,E[7]-.6,E[7]-.3,DUR-1.5,DUR],[0,.5,1,1.15,0,0,.7,.8,0]);wind=f(rg.standard_normal(N),150,520)*(.5+.5*np.sin(T*.5))*.12
B+=(dr*.045+wind)*env
a=S[3]
while a<E[6]:
    for o in(0,.22):k=np.arange(int(.2*SR))/SR;put(np.sin(2*np.pi*50*k)*np.exp(-k*19),a+o,.26)
    a+=np.interp(a,[S[3],E[6]],[1.25,.62])
k=np.arange(int(3*SR))/SR;put(np.sin(2*np.pi*(46-5*k)*k)*np.exp(-k*1.5),E[7]-.55,.45)
for i in(8,9):put(sum(np.sin(2*np.pi*h*k)*np.exp(-k*d) for h,d in((146.8,1.2),(294.5,1.8),(441,2.6)))*np.minimum(1,k*60),E[i]+.05,.06)
V=f(V,70);V+=f(V,120,260)*.25+f(V,3000,7000)*.2;ir=nz(.5)*np.exp(-np.arange(int(.5*SR))/SR*10);ir/=np.sqrt((ir**2).sum());wet=f(fftconvolve(V,ir)[:N],250,3500)*.1
ev=np.clip(np.sqrt(f(V**2,None,4).clip(0))/.03,0,1);m=B*(1-.5*ev)+V*1.6+wet;m=np.tanh(m);m/=abs(m).max()/.88;sf.write(f'kar_{WHO}.wav',m.T,SR)
json.dump([[round(a,2),round(b,2)] for a,b in zip(S,E)],open('t.json','w'));print(round(DUR,1),[(round(a,1),round(b,1)) for a,b in zip(S,E)])
