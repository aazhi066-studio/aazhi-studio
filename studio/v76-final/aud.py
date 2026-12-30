import json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;D=json.load(open('lines.json'));E=52.74;N=int(E*SR);t=np.arange(N)/SR;rg=np.random.default_rng(76)
def f(x,lo=None,hi=None,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos');return sosfilt(s,x)
nz=lambda:rg.standard_normal(N)
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
st=np.zeros((2,N));K=lambda d:np.arange(int(d*SR))/SR
def put(x,at,g=1,pan=0):
    i=int(at*SR);n=min(len(x),N-i)
    if n>0:st[0,i:i+n]+=x[:n]*g*np.sqrt(1-pan);st[1,i:i+n]+=x[:n]*g*np.sqrt(1+pan)
sil=1-ss(31.75,32.15,t)*(1-ss(33.35,33.6,t))   # one second of silence before the smile
rn=(1-ss(35.2,37.6,t))*sil;fall=.35+.9*np.exp(-((t-4.4)/1.6)**2)+.35*ss(46.5,50,t)
for c in(0,1):
    st[c]+=(f(nz(),1600,8500)*.045+f(nz(),400,1400)*.022)*rn*(1-.35*((t>11)&(t<13.4)))
    st[c]+=f(nz(),180,2200)*.028*fall*sil
    st[c]+=f(nz(),160,520)*(.05+.045*np.sin(t*.8+c)*np.sin(t*.33))*sil*(1-.6*ss(36,39,t))
for a,g in[(.0,1.1),(2.6,.7),(4.3,.4),(7.0,.9),(13,.4),(16.12,1.7),(16.7,1.2),(17.5,.7),(25.95,.8),(29,.9)]:
    k=K(3.2);b=f(np.cumsum(rg.standard_normal(len(k))),32,220);b/=abs(b).max();cr=f(rg.standard_normal(len(k)),300,3800)*np.exp(-k*13)*.25;put((b*np.exp(-k*1.5)+cr)*np.minimum(1,k*200),a,.33*g,rg.uniform(-.4,.4))
# quake
q=ss(16.1,16.5,t)*(1-ss(17.6,18.5,t));st+=(np.sin(2*np.pi*(33+2*np.sin(t*9))*t)*.3+f(nz(),25,120)*.9)*q*.3
for i in range(26):
    k=K(.09);put(f(rg.standard_normal(len(k)),900,5000)*np.exp(-k*55),16.8+rg.random()*1.6,.09,rg.uniform(-.7,.7))
# fire: crackle, then put out
fe=ss(10.2,11.2,t)*(1-ss(13.2,14,t))+.3*ss(19.6,20.2,t)*(t<20.95)+.5*ss(48,50,t);st+=f(nz(),120,900)*.03*fe
for i in range(150):
    a=rg.random()*E;g=fe[int(a*SR)]
    if g>.02:k=K(.03);put(f(rg.standard_normal(len(k)),1500,9000)*np.exp(-k*190),a,.22*g,rg.uniform(-.5,.5))
k=K(.9);put(f(rg.standard_normal(len(k)),1200,8000)*np.exp(-k*5)*np.minimum(1,k*60),20.9,.16)
# camera rushes
for a,d in[(2.0,1.6),(5.5,.8),(7.6,.55),(9.3,1.8),(13.2,1.0),(15.6,.9),(18.15,.5),(19.5,.7),(22.1,.7),(23.7,.7),(26.75,1.25),(29.35,.95),(35.8,2.0),(40.3,.9),(42.4,1.1)]:
    n=int((d+.25)*SR);k=np.arange(n)/SR;e=np.exp(-((k-d*.5)/(d*.18))**2);x=rg.standard_normal(n);x=f(x,220,1300)*e+f(x,1400,6000)*e**2*.4;w=.22 if a<35 else .12;put(x,a,w,-.35);put(x[::-1],a+.03,w*.8,.35);put(np.sin(2*np.pi*(46-9*k/d)*k)*e,a,w*.7)
# footsteps while it climbs, twigs in the forest
def step(a,g,p=0):
    k=K(.5);put(np.sin(2*np.pi*(58-30*np.minimum(k*6,1))*k)*np.exp(-k*11)+f(rg.standard_normal(len(k)),80,700)*np.exp(-k*20)*.5,a,g,p)
for a in(13.75,14.3,15.0):step(a,.22,-.3)
for i,a in enumerate(np.arange(27.4,31.1,.43)):step(a,.26+.045*i,.2*(-1)**i)
# growl and breath
def growl(a,d,g,p0=52):
    k=K(d);e=np.sin(np.pi*np.clip(k/d,0,1))**.7;ph=np.cumsum(p0*(1+.12*np.sin(k*7)+.05*np.sin(k*31)))/SR;x=np.sign(np.sin(2*np.pi*ph))*.35+np.sin(2*np.pi*ph*2)*.4;x=f(x*(1+.7*np.sin(2*np.pi*23*k)),60,900)+f(rg.standard_normal(len(k)),200,1100)*.12;put(x*e,a,g)
growl(14.3,1.3,.10);growl(26.0,.9,.13,60);growl(28.2,1.5,.12);growl(30.6,1.3,.17,44)
for a,d,g in[(30.3,.7,.22),(31.15,.75,.3)]:
    k=K(d);put(f(rg.standard_normal(len(k)),250,1500)*np.sin(np.pi*k/d)**1.5,a,g)
# heartbeat of the listener while hiding (stops: "you" have none)
for a in np.arange(22.5,25.8,.9):
    for o,g in(0,.34),(.22,.24):k=K(.2);put(np.sin(2*np.pi*50*k)*np.exp(-k*20),a+o,g)
# drone
g=(ss(0,2,t)*(1-ss(34.5,37.5,t)))*sil;st+=sum(np.sin(2*np.pi*h*t+np.sin(t*.31*i))*a for i,(h,a) in enumerate([(41.2,1),(61.7,.6),(82.4,.35),(87.3,.24)],1))*g*.045
rs=ss(27,31.6,t)**2*sil*(t<33);st+=(np.sin(2*np.pi*np.cumsum(55+60*ss(27,31.8,t)**2)/SR)*.2+f(nz(),60,400)*.4)*rs*.2
# the smile: temple bell + warm chord, then the thing burns to embers
def bell(a,h,g,d=5):
    k=K(d);put(sum(np.sin(2*np.pi*h*m*k+i)*q*np.exp(-k*z) for i,(m,q,z) in enumerate([(.5,.5,.6),(1,1,.8),(1.19,.5,1.2),(1.5,.35,1.5),(2,.5,1.9),(2.74,.3,3),(4.1,.15,5)]))*np.minimum(1,k*400),a,g)
bell(33.4,330,.085);bell(35.1,247,.05);bell(43.0,330,.06);bell(46.6,247,.045);bell(50.3,165,.06)
k=K(2.7);e=np.minimum(1,k*3)*np.exp(-k*1.2);put(f(rg.standard_normal(len(k)),300,6000)*e,34.95,.16,-.2);put(f(rg.standard_normal(len(k)),90,500)*e,34.95,.4,.2);growl(34.9,1.4,.12,70)
cg=ss(35.6,39,t)*(1-ss(51.5,52.7,t));mod=lambda i:.7+.3*np.sin(t*.7+i)
for i,h in enumerate([82.4,123.5,164.8,207.7,246.9,329.6]):
    for c in(0,1):st[c]+=np.sin(2*np.pi*h*(1+.0012*(c*2-1))*t+i)*cg*mod(i+c)*.021*(1.6 if i<2 else 1)
for i in range(16):  # birds at dawn
    a=43+rg.random()*8.6;k=K(.13);b=2600+rg.random()*1500
    for j in range(rg.integers(2,5)):put(np.sin(2*np.pi*(b*k+900*k*k*(1 if i%2 else -1)))*np.sin(np.pi*k/.13)**2,a+j*.17,.011,rg.uniform(-.8,.8))
v=np.load('voice.npy');v=np.interp(np.arange(len(v)*2)/2,np.arange(len(v)),v);V=np.zeros(N);n=min(N,len(v));V[:n]=v[:n];V=f(V,75);V+=f(V,3000,7500)*.25+f(V,120,260)*.25
ir=rg.standard_normal(int(.7*SR))*np.exp(-K(.7)[:int(.7*SR)]*8);ir/=np.sqrt((ir**2).sum());wet=f(fftconvolve(V,ir)[:N],250,3500)
env=np.sqrt(f(V**2,None,5).clip(0));st*=1-.55*np.clip(env/.05,0,1)
mx=st+V*1.6+wet*(.09+.1*(t>40));mx*=np.minimum(1,(E-t)/.5);mx=np.tanh(mx*1.15)/1.05;mx/=abs(mx).max()/.89
wavfile.write('mix0.wav',SR,(mx.T*32767).astype(np.int16))
