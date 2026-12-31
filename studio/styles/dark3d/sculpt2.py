import numpy as np,sys
src=open('sculpt.py').read().split("mesh(head,(")[0];exec(src)
def rot(p,ax,a,c=(0,0,0)):
    q=p-np.array(c);i,j=[(1,2),(2,0),(0,1)][ax];o=q.copy();o[...,i]=q[...,i]*np.cos(a)-q[...,j]*np.sin(a);o[...,j]=q[...,i]*np.sin(a)+q[...,j]*np.cos(a);return o+np.array(c)
def box(p,c,b,r):q=np.abs(p-np.array(c))-np.array(b)+r;return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-r
# realistic, slightly angular male head. face +z, unit: head height about 2.5 (y -1.15..1.3)
def face(p):
    m=p.copy();m[...,0]=np.abs(m[...,0]);x,y,z=m[...,0],p[...,1],p[...,2]
    d=el(p,(0,.42,-.12),(.80,.86,1.0));d=su(d,el(p,(0,.35,.38),(.66,.62,.52)),.2)       # skull, forehead
    d=su(d,box(rot(p,0,-.10,(0,-.45,.3)),(0,-.45,.34),(.44,.52,.46),.3),.3)             # muzzle and jaw block
    d=su(d,cap(m,(.60,-.28,.0),(.24,-.93,.66),.13,.14),.14)                            # jaw line
    d=su(d,el(p,(0,-.95,.72),(.24,.15,.17)),.12)                                       # chin
    d=su(d,cap(m,(.44,-.06,.70),(.74,.03,.12),.115,.09),.12)                             # cheekbone
    d=ss(d,el(m,(.60,-.46,.52),(.17,.30,.27)),.22)                                      # hollow cheek
    d=ss(d,el(m,(.325,.085,.93),(.19,.10,.17)),.10)                                   # eye socket
    d=su(d,cap(m,(.09,.235,.88),(.40,.30,.80),.07,.062),.07);d=su(d,cap(m,(.40,.30,.80),(.63,.17,.55),.062,.04),.07) # brow bone
    d=ss(d,el(p,(0,.30,.98),(.05,.09,.06)),.06)                                        # frown
    d=su(d,cap(p,(0,.17,.90),(0,-.20,1.11),.062,.085),.07);d=su(d,el(p,(0,-.235,1.10),(.095,.08,.10)),.05);d=su(d,el(m,(.115,-.255,.985),(.075,.07,.10)),.045)
    d=ss(d,el(m,(.062,-.315,1.02),(.036,.028,.05)),.02)                                 # nostril
    d=ss(d,cap(p,(0,-.35,1.02),(0,-.43,1.01),.022),.03)                                # philtrum
    d=su(d,cap(m,(0,-.485,.97),(.235,-.525,.83),.052,.022),.035);d=su(d,cap(m,(0,-.60,.945),(.20,-.585,.83),.062,.025),.035)
    d=ss(d,cap(m,(0,-.54,1.02),(.27,-.55,.84),.016,.012),.018);d=ss(d,cap(m,(.24,-.36,.88),(.34,-.60,.74),.02,.02),.07)  # mouth line, fold
    d=ss(d,el(p,(0,-.73,.97),(.17,.05,.07)),.07)
    e=el(rot(m,1,-.35,(.80,.02,-.06)),(.83,.03,-.06),(.055,.25,.155));e=su(e,cap(m,(.83,-.15,-.0),(.815,-.34,.02),.06,.05),.06);e=ss(e,el(m,(.90,.06,-.01),(.05,.15,.085)),.03);d=su(d,e,.05)
    d=su(d,cap(p,(0,-.45,-.22),(0,-1.45,-.30),.43,.44),.16);d=su(d,cap(m,(.52,-.35,-.12),(.13,-1.4,.10),.09,.09),.10);d=su(d,el(p,(0,-1.12,.16),(.10,.12,.09)),.08)
    return d
def lidcut(p): return face(p)
def hairshell(p):
    x,y,z=p[...,0],p[...,1],p[...,2];ax=np.abs(x);a=np.arctan2(x,z+.2);b=np.arctan2(y-.3,np.hypot(x,z+.12))
    s=np.sin(a*30+6*b+1.3*np.sin(b*5+a*2))*.6+np.sin(a*71-9*b)*.4
    edge=(z*.95-(y-.34)*1.7)+.05*np.sin(a*17)+.03*np.sin(a*43)      # >0 is skin
    edge=np.where(z<.30,np.minimum(edge,(z-.18)*1.5-(y-.05)*.35+.02*np.sin(y*40)),edge);edge=np.maximum(edge,-(y+.62)*1.0)
    ear=.30-np.sqrt((ax-.85)**2*.5+(y-.0)**2+(z+.03)**2);edge=np.maximum(edge,ear*1.2)
    k=np.clip(-edge*2.6,-.4,1);th=(.115-.055*np.clip(z*1.3,0,1))*np.sin(np.clip(k,0,1)*np.pi/2)+np.where(k<0,k*.12,0)+.020*s*np.clip(k*1.6,0,1);return (face(p)-th)*.8
def beard(p):
    m=p.copy();m[...,0]=np.abs(m[...,0]);x=p[...,0];a=np.arctan2(x,p[...,2]);s=np.sin(a*44+p[...,1]*10+np.sin(p[...,1]*9))*.6+np.sin(x*88+p[...,1]*13)*.4
    side=cap(m,(.76,-.02,.0),(.60,-.52,.32),.07,.15);chin=cap(m,(.52,-.62,.40),(.0,-.92,.74),.17,.26);must=cap(m,(.035,-.405,1.03),(.31,-.56,.80),.062,.05)
    reg=su(su(side,chin,.12),must,.04);reg=ss(reg,el(p,(0,-.555,1.0),(.25,.085,.3)),.05)+.018*s
    k=np.clip(-reg*7,-1,1);th=np.where(k>0,.050*np.sin(k*np.pi/2),k*.05)+.012*s*np.clip(k*2,0,1)
    d=(face(p)-th)*.8;pt=el(p,(0,-1.13,.72),(.20,.32,.16))+.016*s;return su(d,pt,.12)
if __name__=='__main__':
    mesh(face,(-1.05,-1.5,-1.3),(1.05,1.4,1.4),250,'face',.16);mesh(hairshell,(-1.1,-.8,-1.45),(1.1,1.6,1.2),220,'hair',.12);mesh(beard,(-1,-1.6,-.4),(1,.3,1.35),240,'beard',.1)
