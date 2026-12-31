import numpy as np,json,base64
from skimage.measure import marching_cubes
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k):return -su(-a,b,k)       # a minus b
def el(p,c,r):q=(p-np.array(c))/np.array(r);k0=np.sqrt((q**2).sum(-1));k1=np.sqrt(((q/np.array(r))**2).sum(-1))+1e-6;return k0*(k0-1)/k1
def cap(p,a,b,r1,r2=None):
    a=np.array(a,float);b=np.array(b,float);r2=r1 if r2 is None else r2;d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return np.sqrt(((p-a-h[...,None]*d)**2).sum(-1))-(r1+(r2-r1)*h)
def tor(p,c,R,r,ax=2):
    q=p-np.array(c);o=[i for i in range(3) if i!=ax];return np.hypot(np.hypot(q[...,o[0]],q[...,o[1]])-R,q[...,ax])-r
def head(p):
    m=p.copy();m[...,0]=np.abs(m[...,0]);x,y,z=p[...,0],p[...,1],p[...,2]
    d=el(p,(0,.2,-.08),(.78,.92,.92));d=su(d,el(p,(0,-.42,.12),(.56,.6,.62)),.35)
    d=su(d,el(m,(.42,-.18,.52),(.26,.24,.26)),.22)          # cheeks
    d=su(d,el(p,(0,-.86,.5),(.2,.16,.18)),.16)               # chin
    d=ss(d,el(m,(.31,.08,.9),(.24,.16,.22)),.14)             # sockets
    d=su(d,cap(m,(.1,.27,.86),(.58,.25,.62),.07,.045),.09)    # brow
    d=su(d,cap(p,(0,.24,.84),(0,-.12,1.08),.065,.115),.09)    # nose
    d=su(d,el(m,(.11,-.15,.96),(.085,.075,.1)),.05)
    d=su(d,cap(m,(0,-.4,.9),(.2,-.42,.78),.055,.03),.04);d=su(d,cap(m,(0,-.52,.88),(.17,-.48,.79),.07,.03),.04)
    d=ss(d,cap(m,(0,-.455,.96),(.24,-.45,.8),.018),.02)
    d=su(d,cap(m,(.05,-.3,.95),(.34,-.36,.72),.05,.02),.04);d=su(d,cap(m,(.34,-.36,.72),(.46,-.22,.68),.025,.008),.03) # moustache
    ear=el(m,(.84,.02,-.06),(.09,.27,.17));ear=su(ear,cap(m,(.84,-.2,-.03),(.83,-.56,0),.06,.045),.08);ear=ss(ear,el(m,(.95,.06,-.02),(.07,.17,.1)),.05);d=su(d,ear,.05)
    d=np.minimum(d,tor(m,(.83,-.68,0),.13,.045,0))
    ang=np.arctan2(x,y-.2);hair=el(p,(0,.32,-.16),(.84,.93,.94))+.022*np.sin(ang*34)
    line=.5-.0*x+.22*np.abs(x)-1.0*(np.abs(x)>.62)*(np.abs(x)-.62)*3; hair=np.maximum(hair,(z*.75-(y-.45)*.9-.12)*.8);d=su(d,hair,.03)
    bun=el(p,(0,1.32,-.3),(.36,.32,.36))+.02*np.sin((p[...,1]*22+ang*3));d=su(d,bun,.07);d=su(d,tor(p,(0,1.08,-.28),.26,.05,1),.03)
    d=su(d,cap(p,(0,-.6,-.12),(0,-1.35,-.18),.42,.4),.18)
    for h in(-1.02,-1.14):d=np.minimum(d,tor(p,(0,h,-.15),.43,.035,1))
    return d
def body(p):   # standing man seen from behind, right arm raised with a lamp; height about 6
    m=p.copy();m[...,0]=np.abs(m[...,0]);x,y,z=p[...,0],p[...,1],p[...,2]
    d=el(p,(0,3.95,0),(.78,.85,.45));d=su(d,el(p,(0,3.1,.02),(.56,.6,.38)),.35);d=su(d,cap(m,(.3,4.45,-.02),(.88,4.32,0),.24,.25),.25)
    d=ss(d,cap(p,(0,4.4,-.52),(0,3.0,-.46),.05),.12);d=su(d,el(m,(.38,4.05,-.3),(.3,.34,.17)),.15)
    d=su(d,cap(p,(0,4.5,-.03),(0,5.0,0),.24,.21),.18)
    d=su(d,cap(p,(-.95,4.28,0),(-1.12,3.4,-.05),.21,.16),.12);d=su(d,cap(p,(-1.12,3.4,-.05),(-1.05,2.6,.18),.16,.1),.07);d=su(d,el(p,(-1.04,2.42,.22),(.1,.18,.13)),.06)
    d=su(d,cap(p,(.95,4.28,0),(1.35,3.6,.35),.21,.16),.12);d=su(d,cap(p,(1.35,3.6,.35),(1.4,4.05,1.05),.15,.1),.07);d=su(d,el(p,(1.4,4.14,1.18),(.12,.12,.15)),.06)
    for s in(-1,1):
        d=np.minimum(d,tor(np.stack([p[...,0]-s*1.04,p[...,1]-3.85,p[...,2]],-1),(0,0,0.02),.225,.04,1))
    a=np.arctan2(x,z);r=.62+.16*np.clip((2.75-y)/2.6,0,1)+.03*np.sin(a*17+y*.8)+.012*np.sin(a*41)
    dh=np.maximum(np.hypot(x,z*1.25)-r,np.maximum(.35-y,y-2.8))*.8;d=su(d,dh,.05);d=np.minimum(d,tor(p*np.array([1,1,1.25]),(0,2.74,0),.62,.075,1))
    d=su(d,cap(m,(.3,.5,0),(.3,.1,.02),.17,.14),.05);d=su(d,el(m,(.3,.08,.18),(.16,.1,.34)),.06)
    d=np.minimum(d,cap(p,(-.55,4.6,-.33),(.55,2.85,-.42),.028))
    return d
def pillar(p): # height 9, half width .75
    x,y,z=np.abs(p[...,0]),p[...,1],np.abs(p[...,2]);bx=lambda w,a,b:np.maximum(np.maximum(x,z)-w,np.maximum(a-y,y-b))
    oc=lambda w,a,b:np.maximum(np.maximum(np.maximum(x,z)-w,(x+z)*.7071-w*1.0),np.maximum(a-y,y-b))
    a=np.arctan2(z,x);d=bx(.78,0,.45);d=su(d,bx(.62,.4,2.0),.05);d=np.minimum(d,oc(.52,2,3.9)+.012*np.sin(y*9));d=su(d,bx(.6,3.8,5.0),.05);d=np.minimum(d,np.hypot(x,z)-.5+.03*np.cos(a*16)+10*np.maximum(0,np.maximum(5-y,y-6.6)))
    for h,r in((2.05,.58),(3.75,.58),(5.1,.56),(6.5,.6)):d=su(d,np.hypot(np.hypot(x,z)-r+.06,y-h)-.09,.04)
    d=su(d,el(p,(0,6.95,0),(.78,.32,.78))+.02*np.cos(a*12),.06);d=su(d,bx(.85,7.2,7.5),.05);d=su(d,np.maximum(np.maximum(x-1.7+(8.1-y).clip(0)*1.3,z-.5),np.maximum(7.4-y,y-8.3)),.05)
    # carved panels
    for c in(1.2,4.4):
        q=np.minimum(np.hypot(np.minimum(x,z),y-c),9);sf=np.maximum(x,z);d=ss(d,np.maximum(np.abs(q-.36)-.03,.575-sf if c<2 else .555-sf),.02);d=ss(d,np.maximum(q-.12,.575-sf if c<2 else .555-sf),.03)
    return d
def mesh(f,lo,hi,n,name,ao=.25):
    lo,hi=np.array(lo,float),np.array(hi,float);st=(hi-lo).max()/n;g=[np.arange(lo[i],hi[i],st) for i in range(3)];P=np.stack(np.meshgrid(*g,indexing='ij'),-1).astype(np.float32);D=np.concatenate([f(P[i:i+16]) for i in range(0,len(P),16)])
    v,t,_,_=marching_cubes(D,0,spacing=(st,)*3);v=v+lo;e=st*.6;N=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    A=np.zeros(len(v))
    for k,w in((.3,.5),(1,.3),(2,.2)):h=ao*k;A+=w*np.clip(f(v+N*h)/h,0,1)
    # cavity: concave places
    if ((v[t[:,1]]-v[t[:,0]])[0]@np.cross(v[t[0,1]]-v[t[0,0]],v[t[0,2]]-v[t[0,0]]))==9:pass
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
    if (fn*N[t[:,0]]).sum()<0:t=t[:,::-1]
    b=lambda a,ty:base64.b64encode(a.astype(ty).tobytes()).decode();json.dump({'v':b(v,'<f4'),'n':b(N,'<f4'),'a':b(A,'<f4'),'i':b(t,'<u4')},open(name+'.json','w'));print(name,len(v),len(t),round(A.min(),2),round(A.mean(),2))
mesh(head,(-1.1,-1.4,-1.2),(1.1,1.75,1.3),190,'head');mesh(body,(-1.5,-.1,-1),(1.7,5.1,1.5),230,'body');mesh(pillar,(-1.8,-.05,-.95),(1.8,8.4,.95),260,'pillar',.3)
