import sys;MODE=sys.argv[1]
import numpy as np,soundfile as sf,json
from husk import husk
from scipy.signal import resample_poly
D='/home/claude/az/voice/out/kar_s2.geetha/';SR=48000
P=['00_0','01_1','02_0','03_2','04_0','05_2','06_1']
gap=[2.0,1.9,1.7,1.4,3.0,2.1,0]
# husky phrases: which pause-separated parts of each clip (-1 is the last), amount
HK=[{1:.45},{-1:.8,-2:.5},{-1:.8},{-1:.8},{0:.8,-1:.8},{-1:.75},{-1:.8,-2:.5}]
def parts(x,sr,mn=.13):
    e=np.sqrt(np.convolve(x**2,np.ones(sr//50)/(sr//50),'same'));q=e<e.max()*.05;o=[];j=0
    while j<len(x):
        m=j
        while m<len(x) and q[m]==q[j]:m+=1
        if q[j] and j and m<len(x) and m-j>mn*sr:o.append((j,m))
        j=m
    return o
def shape(i,x,sr):
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'));k=np.where(e>max(.004,e.max()*.03))[0];x=x[max(0,k[0]-960):k[-1]+3000]
    pz=parts(x,sr);cut=[0]+[(a+b)//2 for a,b in pz]+[len(x)]
    if MODE=='husky':
        n=len(cut)-1;w=[(cut[p%n]/sr,cut[p%n+1]/sr,a) for p,a in HK[i].items() if -n<=p<n];y=husk(x,sr,138,.62,.22,w,slow=1.07);f=len(y)/len(x)
    else:y=x;f=1
    out=[];
    for a,b in zip(cut,cut[1:]):
        z=y[int(a*f):int(b*f)].copy();q=int(.012*sr);z[:q]*=np.linspace(0,1,q);z[-q:]*=np.linspace(1,0,q);out.append(z);out.append(np.zeros(int((.30 if b<len(x) else 0)*sr)))
    return np.concatenate(out)
src=open('mk2.py').read();a=src.index("def f(x");b=src.index("S=[];X=[]");rg=np.random.default_rng(9)
from scipy.signal import butter,sosfilt,fftconvolve
exec(src[a:b])
X=[];S=[];t=1.6
for i,p in enumerate(P):
    x=resample_poly(shape(i,sf.read(D+p+'.wav')[0],24000),2,1);e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'));k=np.where(e>max(.004,e.max()*.03))[0];x=x[max(0,k[0]-1900):k[-1]+6000].copy();x[:480]*=np.linspace(0,1,480);x[-3000:]*=np.linspace(1,0,3000)
    S.append(t);X.append(x);t+=len(x)/SR+gap[i]
DUR=t+2.5;N=int(DUR*SR);T=np.arange(N)/SR;V=np.zeros(N);E=[]
for s,x in zip(S,X):p=int(s*SR);V[p:p+len(x)]+=x;E.append(s+len(x)/SR)
def pauses(i,mn=.12):
    x=X[i];e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'));q=e<e.max()*.05;o=[];j=0
    while j<len(x):
        m=j
        while m<len(x) and q[m]==q[j]:m+=1
        if q[j] and j and m<len(x) and m-j>mn*SR:o.append((round(S[i]+j/SR,2),round(S[i]+m/SR,2)))
        j=m
    return o
pz=[pauses(i) for i in range(7)]
a=src.index("B=np.zeros((2,N))");b=src.index("for at,g,p in(");exec(src[a:b].replace("nz=lambda","nz=lambda"))
for at,g,p in((.1,.10,.75),(E[0]+.05,.14,.8),(E[3]-.05,.10,-.8),(E[4]+.5,.34,.0)):breath(at,g,p)
for j in range(9):
    n=int(.17*SR);k=np.arange(n)/SR;put(np.sign(np.sin(2*np.pi*(70+j*6+30*k)*k))*np.exp(-k*16),E[0]-.75+j*.13+rg.uniform(0,.04),.013,-.4)
def step(at,g,p):k=np.arange(int(.22*SR))/SR;put(f((np.sin(2*np.pi*75*k)*.8+rg.standard_normal(len(k))*.35)*np.exp(-k*24),45,1100),at,g,p)
a=S[2]+.2;stop=E[2]-1.5
while a<stop:step(a,.2,0);step(a+.33,.18,.7);a+=.85
step(E[2]+.55,.4,.75)
dr=sum(np.sin(2*np.pi*h*T+np.sin(T*.23*i))*g for i,(h,g) in enumerate([(36.7,1),(38.9,.5),(55,.5),(77.8,.18)],1))
env=np.interp(T,[0,2,S[3],E[4],E[4]+.12,S[5]+1.5,S[5]+3,DUR-1.5,DUR],[0,.5,1,1.15,0,0,.7,.8,0]);wind=f(rg.standard_normal(N),150,520)*(.5+.5*np.sin(T*.5))*.1
B+=(dr*.04+wind)*env
a=S[1]+4
while a<E[4]:
    for o in(0,.22):k=np.arange(int(.2*SR))/SR;put(np.sin(2*np.pi*50*k)*np.exp(-k*19),a+o,.2)
    a+=np.interp(a,[S[1],E[4]],[1.25,.65])
k=np.arange(int(3*SR))/SR
nee=[q[1] for q in pz[5] if q[1]<S[5]+3.6]
hit=nee[-1] if nee else S[5]+1.8;put(np.sin(2*np.pi*(46-5*k)*k)*np.exp(-k*1.5),hit,.35)
ev=np.clip(np.sqrt(f(V**2,None,4).clip(0))/.04,0,1);g=.9/abs(V).max()
m=B*.62*(1-.5*ev)+V*g;pk=abs(m).max();m=m/pk*.89
sf.write(f'kar_{MODE}.wav',m.T,SR);sf.write(f'kar_{MODE}_dry.wav',V*g,SR);json.dump({'S':S,'E':E,'pauses':pz},open(f't_{MODE}.json','w'))
print('lvl',[round(float(20*np.log10(np.sqrt((x[abs(x)>.01]**2).mean()))),1) for x in X]);print(round(DUR,1),[(round(a,1),round(b,1)) for a,b in zip(S,E)],'hit',hit,pz[5])
