import json,re,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;from scipy.interpolate import PchipInterpolator as PC
from ta import AN
_s,_r=map(np.array,zip(*AN));_W=PC(_r,_s);_t=np.linspace(0,_r[-1],20000);_w=_W(_t);M=lambda a:float(np.interp(a,_w,_t))
N=int(60.0*SR);t=np.arange(N)/SR;ts=np.interp(t,_t,_w);rg=np.random.default_rng(4)
def f(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
nz=lambda:rg.standard_normal(N)
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
st=np.zeros((2,N))
def put(x,at,g=1,pan=0):
    i=int(M(at)*SR);
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:st[0,i:i+n]+=x[:n]*g*np.sqrt((1-pan)/2)*1.414;st[1,i:i+n]+=x[:n]*g*np.sqrt((1+pan)/2)*1.414
dry=1-ss(41.2,41.7,ts)
inside=np.zeros(N)
for a,b in[(7.9,17.1),(28.6,32.7)]:inside=np.maximum(inside,ss(a-.25,a+.25,ts)*(1-ss(b-.2,b+.2,ts)))
# weather
for c in(0,1):
    ro=f(nz(),1800,9000)*.05+f(nz(),500,1500)*.02;ri=f(nz(),180,900)*.05
    w=f(nz(),200,700)*(.05+.05*np.sin(t*.9+c)*np.sin(t*.37))
    sea=f(nz(),50,380)*(.10+.07*np.sin(t*.8+c*.7))*(1.3-.3*inside)
    st[c]+=(ro*(1-inside)+ri*inside+w*(1-.6*inside)+sea)*dry
# train wheels
dt=.01;T=np.arange(0,60,dt);sp=np.where(T<22.2,14*(1-ss(19.2,22.2,T)),5*ss(34.2,36.2,T));D=np.cumsum(sp)*dt
def hit(fr,d,n,h):
    k=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*fr*k)*.6+rg.standard_normal(len(k))*n)*np.exp(-k*h)
for q in range(1,int(D[-1]/6.5)):
    a=np.interp(q*6.5,D,T)
    if a<41.3:
        for o in(0,.09 if a<20 else .2):put(f(hit(95,.16,.5,38),60,1500),a+o,.32*(1 if a>7.9 and a<17 else .8))
for q in range(1,int(D[-1]/1.07)):
    a=np.interp(q*1.07,D,T)
    if a<41.3 and not 22<a<34:
        k=np.arange(int(.12*SR))/SR;put(f(rg.standard_normal(len(k)),220,2200)*np.exp(-k*26),a,.10 if a<30 else .2)
k=np.arange(int(2.6*SR))/SR;br=np.sin(2*np.pi*(1900+60*np.sin(k*31))*k)*.4+np.sin(2*np.pi*2730*k)*.25;put(br*np.sin(np.pi*k/2.6)**2,19.7,.028,.2)
# thunder
for a,g in[(.55,1),(2.3,.5),(6.2,.5),(9,.8),(22.6,.6),(35.9,.6),(38.55,1.1),(39.25,1),(40.1,1.2)]:
    k=np.arange(int(3*SR))/SR;b=np.cumsum(rg.standard_normal(len(k)));b=f(b,35,240);b/=abs(b).max();cr=f(rg.standard_normal(len(k)),300,3500)*np.exp(-k*14)*.22;put((b*np.exp(-k*1.6)+cr)*np.minimum(1,k*200),a+.05,.34*g,rg.uniform(-.4,.4))
# camera launches: wind-up breath then rush
P=open('w_en.html').read();P=P[P.index('const P=['):P.index('// wind-up')]
for m in re.finditer(r"\n\[([\d.]+),([\d.]+),'l'",P):
    a,b=float(m[1]),float(m[2]);d=M(b)-M(a)
    if a in(38.55,41.3,45.3,50.45,54.4):continue
    n=int((d+.25)*SR);k=np.arange(n)/SR;c=d*.5;e=np.exp(-((k-c)/(d*.17))**2);x=rg.standard_normal(n);x=f(x,250,1400)*e+f(x,1500,6000)*e**2*.5;put(x,a,.26,-.35);put(x[::-1],a+.03,.2,.35);put(np.sin(2*np.pi*(48-10*k/d)*k)*e,a,.2)
# signal dies
k=np.arange(int(.5*SR))/SR;put(np.sign(np.sin(2*np.pi*100*k))*(np.sin(2*np.pi*14*k)>.0)*.5*np.exp(-k*2),20.45,.05);put(f(hit(220,.12,1,45),200,4000),20.95,.5)
# whistle, steam
k=np.arange(int(2.5*SR))/SR;e=np.minimum(1,k/.12)*(1-ss(2.05,2.45,k));p=1-.05*np.exp(-k*9);wv=sum(np.sin(2*np.pi*np.cumsum(h*p*(1+.0025*np.sin(2*np.pi*5.5*k)))/SR+i)*g for i,(h,g) in enumerate([(392,1),(494,.85),(587,.8),(784,.35),(988,.22),(1174,.18)]))
wv=(wv*.3+f(rg.standard_normal(len(k)),900,5000)*.22)*e;put(wv,31.6,.24);put(wv,31.95,.07,-.7);put(wv,32.3,.05,.7)
# drone + dread
g=.55*ss(0,3,ts)*(1-.4*inside)*dry
dr=sum(np.sin(2*np.pi*h*t+np.sin(t*.3*i))*a for i,(h,a) in enumerate([(36.7,1),(55,.6),(73.4,.4),(77.8,.22)],1))
st+=dr*g*.05
rise=ss(36.8,41.2,ts)**2*dry;rs=np.sin(2*np.pi*np.cumsum(40+70*ss(37,41.3,ts)**2)/SR)*.3+f(nz(),40,300)*.5+f(nz(),300,2500)*.25*ss(39,41.2,ts);st+=rs*rise*.42
for a in np.arange(28.6,31.3,.86):
    for o in(0,.24):put(hit(52,.22,.0,20),a+o,.42)
# crash then silence, then under water
k=np.arange(int(1.1*SR))/SR;put(f(np.cumsum(rg.standard_normal(len(k)))*.02+rg.standard_normal(len(k)),40,4000)*np.exp(-k*5.5)*np.minimum(1,k*60),40.8,.85)
u=ss(42.9,45,ts)*(1-ss(56.2,56.8,ts));st+=(np.sin(2*np.pi*41*t)*.6+np.sin(2*np.pi*61.5*t+np.sin(t*.4))*.35)*u*.05;b=f(nz(),50,210);st+=b*u*.06*(1+.5*np.sin(t*.9))
for a in[44.2,45.9,48.0,50.4,54.6]:
    for i in range(5):
        k=np.arange(int(.09*SR))/SR;put(np.sin(2*np.pi*(320+i*60+900*k)*k)*np.sin(np.pi*k/.09),a+i*.11+rg.uniform(0,.04),.03,rg.uniform(-.5,.5))
for h,a in[(196,47.4),(233.1,50.6),(293.7,52.9),(220,54.4)]:
    k=np.arange(int(4*SR))/SR;put(np.sin(2*np.pi*h*k)*np.exp(-k*1.1)*np.minimum(1,k*30)+.3*np.sin(4*np.pi*h*k)*np.exp(-k*2),a,.055)
# voice with close presence
v=np.load('voice_ta.npy');v=np.interp(np.arange(int(len(v)*2))/2,np.arange(len(v)),v);V=np.zeros(N);n=min(N,len(v));V[:n]=v[:n];V=f(V,75);V+=f(V,3000,7500)*.25+f(V,120,260)*.25
ir=rg.standard_normal(int(.5*SR))*np.exp(-np.arange(int(.5*SR))/SR*11);ir/=np.sqrt((ir**2).sum());wet=f(fftconvolve(V,ir)[:N],250,3500)
env=np.sqrt(f(V**2,None,5).clip(0));from scipy.ndimage import maximum_filter1d,uniform_filter1d
ev=uniform_filter1d(maximum_filter1d(np.clip(env/.03,0,1),int(.22*SR)),int(.12*SR));dp=.6+.17*ss(29,30,t)*(1-ss(41.6,42.2,t));duck=1-dp*ev
bk=st*duck;md=np.array([f(c,700,4500) for c in bk]);st=bk-md*.45*ev;V=V*(1+.3*ss(29,30,t)*(1-ss(41.6,42.2,t)))
for i in range(0,60,3):
    q=slice(i*SR,(i+3)*SR);m=np.abs(V[q])>.01
    print(i,'voice/bg dB',round(20*np.log10(np.sqrt((V[q][m]**2).mean())*1.55/np.sqrt((st.mean(0)[q][m]**2).mean()+1e-9)),1) if m.sum()>2000 else '-')
mx=st+V*1.55+wet*(.10+.16*(ts>42.5));mx*=np.minimum(1,(60.0-t)/.5)
mx=np.tanh(mx*1.15)/1.05;mx/=abs(mx).max()/.88
wavfile.write('mix_ta.wav',SR,(mx.T*32767).astype(np.int16))
