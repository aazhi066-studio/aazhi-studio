import numpy as np
exec(open('sculpt2.py').read().split("if __name__")[0])
def mir(p):m=p.copy();m[...,0]=np.abs(m[...,0]);return m
def skin(p):
    m=mir(p);x,y,z=p[...,0],p[...,1],p[...,2]
    d=el(p,(0,4.05,0),(.72,.80,.40));d=su(d,el(p,(0,3.2,.03),(.52,.62,.34)),.35);d=su(d,cap(m,(.10,4.72,-.06),(.80,4.42,-.02),.15,.20),.24)   # rib cage, waist, trapezius
    d=su(d,el(m,(.88,4.32,0),(.24,.27,.25)),.14)                                                                                               # deltoid
    d=su(d,el(m,(.36,4.12,-.27),(.30,.36,.15)),.12);d=su(d,el(m,(.44,3.72,-.20),(.20,.50,.16)),.14)                                           # shoulder blade, lat
    d=ss(d,cap(p,(0,4.55,-.46),(0,2.95,-.42),.035),.13);d=su(d,cap(m,(.15,3.6,-.30),(.15,2.9,-.28),.09),.1)
    d=su(d,cap(p,(0,4.6,-.06),(0,5.35,.0),.215,.19),.16)
    d=su(d,cap(p,(-.92,4.26,0),(-1.08,3.42,-.04),.185,.145),.1);d=su(d,el(p,(-1.02,3.9,.05),(.17,.30,.18)),.08);d=su(d,cap(p,(-1.08,3.42,-.04),(-1.03,2.62,.16),.145,.085),.06);d=su(d,el(p,(-1.02,2.42,.20),(.085,.17,.11)),.06)
    d=su(d,cap(p,(.92,4.26,0),(1.30,3.62,.35),.185,.145),.1);d=su(d,cap(p,(1.30,3.62,.35),(1.42,4.10,1.10),.14,.085),.06);d=su(d,el(p,(1.45,4.2,1.25),(.12,.13,.15)),.05)
    return d
def cloth(p):
    x,y,z=p[...,0],p[...,1],p[...,2];a=np.arctan2(x,z);r=.60+.20*np.clip((2.75-y)/2.7,0,1)**1.3+.045*np.sin(a*13+y*1.1+np.sin(y*2))*np.clip((2.8-y),0.2,1)+.016*np.sin(a*31-y*3)
    d=np.maximum(np.hypot(x,z*1.22)-r,np.maximum(.12-y,y-2.86))*.7
    # long shawl over the left shoulder falling down the back
    n=skin(p)-.055-.018*np.sin((x*.8+y*.35)*24+np.sin(y*3)*1.5);band=np.abs((x+.42)+(4.7-y)*(-.13))-.34-.05*np.sin(y*2.3);up=np.maximum(n,np.maximum(band,2.7-y))
    fall=np.maximum(np.maximum(np.abs(z+.50+.10*np.sin(y*1.6)+.05*np.sin((x*.9)*22+y*1.5))-.035,np.abs(x+.34-(4.7-y)*.10)-.36-.05*(3.2-y)),np.maximum(.75-y+.12*np.sin(x*9),y-3.35))
    d=np.minimum(d,su(up,fall,.12)*.8);d=su(d,tor(p*np.array([1,1,1.22]),(0,2.78,0),.60,.06,1),.04);return d
def gold(p):
    d=1e9*np.ones(p.shape[:-1]);y=p[...,1]
    for s in(-1,1):
        q=np.stack([p[...,0]-s*(.985 if s<0 else 1.07),y-3.92,p[...,2]-(0 if s<0 else .16)],-1);d=np.minimum(d,np.maximum(np.abs(np.hypot(q[...,0],q[...,2])-.205)-.028,np.abs(q[...,1])-.085+.02*np.cos(np.arctan2(q[...,0],q[...,2])*8)))
    d=np.minimum(d,tor(np.stack([p[...,0]+1.035,y-2.72,p[...,2]-.13],-1),(0,0,0),.12,.03,1))
    q=p*np.array([1,1,1.22]);a=np.arctan2(q[...,0],q[...,2]);r=np.hypot(q[...,0],q[...,2]);d=np.minimum(d,np.maximum(np.abs(r-.665)-.03,np.abs(y-2.70)-.075-.02*np.cos(a*24)))
    d=np.minimum(d,tor(p*np.array([1,1,1.15]),(0,4.82,-.02),.315,.035,1));return d
mesh(skin,(-1.35,2.1,-.75),(1.75,5.4,1.55),200,'m_skin',.2);mesh(cloth,(-1.3,.05,-1.05),(1.2,5.1,1),230,'m_cloth',.2);mesh(gold,(-1.35,2.5,-.8),(1.4,5,.8),230,'m_gold',.08)
