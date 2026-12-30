import numpy as np,soundfile as sf,json,re
D='/home/claude/az/voice/out/dhanushkodi.geetha/';SR=24000;A=json.load(open(D+'asr.json'))
T=[l.split('|')[1].replace('[breath]','').strip() for l in open('/home/claude/az/voice/jobs/dhanushkodi.geetha.txt',encoding='utf-8') if '|' in l]
pick=[0,1,0,1,0,1,0,1,0,1,0,1,1,1,1,1]
gain=[0,-1,.5,0,-1.5,0,1.5,0,-1.5,0,-.5,2,-1.5,-1,-.5,0]
# real start of each line, (split second inside line, real start of 2nd half)
S=[.35,3.95,9.45,12.8,15.5,17.95,20.6,23.3,27.2,30.1,33.1,38.0,44.8,48.9,52.95,54.9]
SP={10:35.9,11:40.3,13:50.75}
# scene time <-> real time
AN=[(0,0),(3.0,3.95),(7.9,9.1),(10.35,11.2),(11.7,12.8),(14.9,15.5),(16.85,17.95),(20.6,21.9),(22.05,23.3),(25.98,27.2),(28.45,30.1),(31.6,33.05),(34.45,35.9),(36.41,38.0),(38.55,40.0),(41.3,42.7),(43.41,44.8),(46.37,48.9),(48.26,50.75),(50.55,52.95),(52.9,54.9),(54.4,57.25),(56.8,60.2)]
DUR=60.0
def build():
    V=np.zeros(int((DUR+.2)*SR));L=[];caps=[]
    for i in range(16):
        n=f'{i:02d}_{pick[i]}.wav';x=sf.read(D+n)[0];e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'));k=np.where(e>max(.004,e.max()*.03))[0];o=max(0,k[0]-960);x=x[o:k[-1]+2400]
        x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.1*10**(gain[i]/20);q=240;x[:q]*=np.linspace(0,1,q);x[-1200:]*=np.linspace(1,0,1200)
        e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'));cut=None
        if i in SP:
            lo,hi={10:(.8,1.8),11:(1.2,1.9),13:(1.0,1.9)}[i];c=int((lo*SR)+np.argmin(e[int(lo*SR):int(hi*SR)]));cut=c/SR;a,b=x[:c].copy(),x[c:].copy();a[-q:]*=np.linspace(1,0,q);b[:q]*=np.linspace(0,1,q)
            on=np.where(e[c:]>e.max()*.08)[0][0]/SR;off2=SP[i]-on
            for y,s in((a,S[i]),(b,off2)):p=int(s*SR);V[p:p+len(y)]+=y
            R=lambda u:S[i]+u if u<cut else off2+u-cut
            end=off2+len(b)/SR
        else:p=int(S[i]*SR);V[p:p+len(x)]+=x;R=lambda u:S[i]+u;end=S[i]+len(x)/SR
        # caption times from the recogniser's word times
        ws=A[n]['words'];cs=np.cumsum([0]+[len(re.sub(r'[\s,.!?…]','',w[0])) for w in ws]);cs=cs/cs[-1];st=[w[1]-o/SR for w in ws]+[ws[-1][2]-o/SR]
        if i==1:ch=[['1964,'],['டிசம்பர்','22.'],['நடு','ராத்திரி'],['ஆகப்','போகுது.']];fr=None;tt=[0,1.6,3.42,4.05]
        else:
            w=T[i].split();ch=[];c=[]
            for a in w:
                c.append(a)
                if re.search(r'[.,!?]$',a) or len(c)==2 and sum(map(len,c))>7 or len(c)==3:ch.append(c);c=[]
            if c:ch.append(c)
            for m in range(len(ch)-2,-1,-1):
                if len(ch[m])==1 and len(ch[m+1])<2 and len(ch[m][0])<6:ch[m]+=ch.pop(m+1)
            ln=lambda a:len(re.sub(r'[,.!?]','',''.join(a)));tot=sum(map(ln,ch));f=np.cumsum([0]+[ln(a)/tot for a in ch])[:-1];tt=np.interp(f,cs,st);tt[0]=0
            sil=[];z=e<e.max()*.06;j=0
            while j<len(z):
                m=j
                while m<len(z) and z[m]==z[j]:m+=1
                if z[j] and j and m<len(z) and m-j>.07*SR:sil.append(m/SR)
                j=m
            for m in range(1,len(tt)):
                p=re.search(r'[.,!?]$',ch[m-1][-1]);near=[s for s in sil if abs(s-tt[m])<(.4 if p else .18)]
                if near:tt[m]=min(near,key=lambda s:abs(s-tt[m]))
        if i in SP:
            m=min(range(1,len(ch)),key=lambda m:(not re.search(r'[.,]$',ch[m-1][-1]),abs(tt[m]-cut)) if i!=13 else abs(m-2));tt[m]=cut+1e-6+on
            for q2 in range(m+1,len(ch)):tt[q2]=max(tt[q2],tt[m]+.35)
        rs=[R(max(0,a)) for a in tt]
        for m,a in enumerate(ch):caps.append([round(float(rs[m]),3),round(float(rs[m+1] if m+1<len(ch) and rs[m+1]-rs[m]<2.2 else min(end,rs[m]+2.2)),3),a])
        L.append({'text':T[i],'s':S[i],'e':round(end,2)});print(i,S[i],round(end,2),cut and round(cut,2),[(c[0],' '.join(c[2])) for c in caps[-len(ch):]])
    for a,b in zip(L,L[1:]):assert b['s']-a['e']>.15,(a,b)
    np.save('voice_ta.npy',V);json.dump({'lines':L,'caps':caps,'dur':DUR,'an':AN},open('lines_ta.json','w'),ensure_ascii=False)
if __name__=='__main__':build()
