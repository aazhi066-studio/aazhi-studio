import sys,numpy as np
from scipy.interpolate import PchipInterpolator as P
from ta import AN
s,r=map(np.array,zip(*AN));W=P(r,s);t=np.arange(0,60.2,1/60);d=W.derivative()(t);print('speed',d.min(),d.max())
h=open('w_en.html').read()
def rp(a,b):
    global h
    assert a in h,a;h=h.replace(a,b)
rp("fetch('lines.json')","fetch('lines_ta.json')")
rp('<meta charset="utf-8">','<meta charset="utf-8"><style>@font-face{font-family:TA;src:url(ta.woff2);unicode-range:U+0B80-0BFF,U+200C-200D}@font-face{font-family:TA;src:url(la.woff2);unicode-range:U+20-7E,U+B7}</style>')
tab=[round(float(x),4) for x in W(np.arange(0,60.21,1/30))]
i=h.index("const cap=[];");j=h.index("\n",i);h=h[:i]+"const cap=LN.caps;const WT="+str(tab)+";const Wp=t=>{const a=Math.max(0,t)*30,i=Math.min(a|0,WT.length-2);return WT[i]+(WT[i+1]-WT[i])*(a-i)};"+h[j:]
k=h.index("const KEY=");e=h.index("\n",k);h=h[:k]+"const KEY=/^(கடலோட|பெருசா|1964|மழை|கையே|நூத்திப்|பத்து|பசங்க|தனுஷ்கோடி|சிக்னல்|நின்னுடுச்சு|வெளிச்சம்|தண்ணி|பக்கத்துல|நிக்கலாமா|போயிடலாமா|விசில்|இருட்டு|எழுந்து|நின்னுச்சு|யாருமே|திரும்பல|கையப்|விசில|பயணி|டிரைவர்)$/;"+h[e:]
rp("window.shot=(t,fps=30)=>{const pv=pose(Math.max(0,t-1/fps))","window.shot=(rt_,fps=30)=>{const t=Wp(rt_),pv=pose(Wp(rt_-1/fps))");rp("text(t);return out","text(rt_);return out")
rp("ss(3.4,3.8,t)*(1-ss(6.4,6.8,t))","ss(4.0,4.4,t)*(1-ss(8.2,8.6,t))");rp("ss(54.95,55.35,t)","ss(57.35,57.75,t)")
rp("RECONSTRUCTION  ·  DHANUSHKODI, TAMIL NADU","மறுஉருவாக்கம்  ·  தனுஷ்கோடி, தமிழ்நாடு");rp("['WOULD YOU','HAVE WAITED?']","['நீயா இருந்தா,','நின்னிருப்பியா?']")
rp("Anton,Impact,sans-serif","TA");rp("Anton,sans-serif","TA");rp("Anton,Impact","TA");rp("document.fonts.load('40px Anton')","Promise.all([document.fonts.load('40px TA','தமிழ்'),document.fonts.load('40px TA','1964')])");rp(".toUpperCase()","")
rp("wd=w.map(a=>x.measureText(a).width);","wd=(()=>{let v=w.map(a=>x.measureText(a).width);const tw=v.reduce((a,b)=>a+b,0)+13*s*(w.length-1),mx=W*.86;if(tw>mx){x.font=`${fs*mx/tw}px TA`;v=w.map(a=>x.measureText(a).width)}return v})();")
rp("fs=46*s*","fs=58*s*");rp("a.replace(/[^A-Za-z]/g,'')","a.replace(/[.,!?]/g,'')");open('w.html','w').write(h)
