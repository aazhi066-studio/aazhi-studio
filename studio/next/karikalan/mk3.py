import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly
D='/home/claude/az/voice/out/kar_mix';SR=48000
P=['b.geetha/01_1','.geetha/01_1','b.geetha/02_1','.geetha/03_0','b.geetha/04_1','.geetha/05_0','.geetha/06_0']
gap=[1.5,1.4,1.2,1.0,2.6,1.6,0]
src=open('mk2.py').read();a=src.index("def f(x");b=src.index("S=[];X=[]");rg=np.random.default_rng(9)
from scipy.signal import butter,sosfilt,fftconvolve
exec(src[a:b])
X=[];S=[];t=1.6
for i,p in enumerate(P):
    x=resample_poly(sf.read(D+p+'.wav')[0],2,1);e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'));k=np.where(e>max(.004,e.max()*.03))[0];x=x[max(0,k[0]-1900):k[-1]+6000].copy();x[:480]*=np.linspace(0,1,480);x[-3000:]*=np.linspace(1,0,3000)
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
nee=[q[1] for q in pz[5] if q[1]<S[5]+4]
hit=nee[0] if nee else S[5]+1.6;put(np.sin(2*np.pi*(46-5*k)*k)*np.exp(-k*1.5),hit,.35)
ev=np.clip(np.sqrt(f(V**2,None,4).clip(0))/.04,0,1);g=.9/abs(V).max()
m=B*.62*(1-.5*ev)+V*g;pk=abs(m).max();m=m/pk*.89
sf.write('kar_mix.wav',m.T,SR);sf.write('kar_mix_dry.wav',V*g,SR);json.dump({'S':S,'E':E,'pauses':pz},open('t3.json','w'))
print(round(DUR,1),[(round(a,1),round(b,1)) for a,b in zip(S,E)],'hit',hit,pz[5])
