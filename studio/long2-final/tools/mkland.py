import json,sys
D=sys.argv[1]
def load(f):
    t=json.load(open(f'{D}/{f}'));sx,sy=t['transform']['scale'];tx,ty=t['transform']['translate'];A=[]
    for a in t['arcs']:
        x=y=0;o=[]
        for p in a: x+=p[0];y+=p[1];o.append((x*sx+tx,y*sy+ty))
        A.append(o)
    R=[]
    for g in t['objects']['land']['geometries']:
        for poly in ([g['arcs']] if g['type']=='Polygon' else g['arcs']):
            for ring in poly:
                q=[]
                for i in ring: s=A[i] if i>=0 else A[~i][::-1]; q+=s[1:] if q else s
                R.append(q)
    return R
def world(R):  # unwrap rings that cross the date line, close Antarctica over the pole, cut back to -180..180
    out=[]
    for P in R:
        q=[P[0]]
        for x,y in P[1:]:
            while x-q[-1][0]>180: x-=360
            while x-q[-1][0]<-180: x+=360
            q.append((x,y))
        if abs(q[-1][0]-q[0][0])>300: q+=[(q[-1][0],-90),(q[0][0],-90)]
        out+=[[(x+s,y) for x,y in q] for s in(-360,0,360)]
    return clip(out,-180,180,-90,90)
def clip(R,x0,x1,y0,y1):
    def cut(P,ins,ix):
        o=[]
        for i,b in enumerate(P):
            a=P[i-1]
            if ins(b):
                if not ins(a): o.append(ix(a,b))
                o.append(b)
            elif ins(a): o.append(ix(a,b))
        return o
    X=lambda v:lambda a,b:(v,a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])); Y=lambda v:lambda a,b:(a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]),v)
    out=[]
    for P in R:
        for f,g in((lambda p:p[0]>=x0,X(x0)),(lambda p:p[0]<=x1,X(x1)),(lambda p:p[1]>=y0,Y(y0)),(lambda p:p[1]<=y1,Y(y1))):
            P=cut(P,f,g)
            if not P: break
        if len(P)>2: out.append(P)
    return out
def flat(R,n,mn=0):
    o=[]
    for P in R:
        q=[];l=None
        for x,y in P:
            c=(round(x,n),round(y,n))
            if c!=l: q+=c;l=c
        xs=q[::2];ys=q[1::2]
        if len(xs)>2 and not (max(xs)-min(xs)>12 and max(ys)-min(ys)<1.5) and max(max(xs)-min(xs),max(ys)-min(ys))>=mn: o.append(q)
    return o
a,b,c=load('land-110m.json'),world(load('land-50m.json')),world(load('land-10m.json'))
out={'src':'Natural Earth 1:110m, 1:50m, 1:10m land, public domain (world-atlas 2)','globe':flat(a,1),'reg':{
 'bengal':flat(clip(c,82,97,15,29),3,.015),'mayotte':flat(clip(c,40,52,-18,-8),3,.01),'guinea':flat(clip(c,-16,44,-28,28),2,.04),
 'greenland':flat(clip(b,-100,60,40,84.5),2,.2),'indian':flat(clip(b,5,178,-55,64),2,.2),'world':flat(b,1,.6)}}
s=json.dumps(out,separators=(',',':'));open(sys.argv[2],'w').write(s);print(len(s),{k:(len(v),sum(map(len,v))//2) for k,v in out['reg'].items()})
