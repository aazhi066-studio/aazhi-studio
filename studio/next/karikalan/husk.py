import numpy as np,pyworld as pw
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
def husk(x,sr,base,keep=.6,breath=.35,whisper=None,slow=1.0):
    """tone evened towards base (Hz), formants untouched; breath 0..1; whisper: list of (t0,t1,amount) in input seconds"""
    x=x.astype(np.float64);f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=330,frame_period=5);f0=pw.stonemask(x,f0,t,sr);sp=pw.cheaptrick(x,f0,t,sr);ap=pw.d4c(x,f0,t,sr)
    v=f0>0;med=np.median(f0[v]);g=f0.copy();g[v]=base*(f0[v]/med)**keep
    a=np.full(len(t),breath)
    for w0,w1,k in whisper or []:a=np.maximum(a,k*((t>=w0)&(t<=w1)))
    a=uniform_filter1d(a,25);fr=np.linspace(0,sr/2,ap.shape[1]);sh=np.clip((fr-300)/2200,0,1)[None]*.75+.25
    ap2=1-(1-ap)*(1-np.clip(a[:,None]*sh*1.25,0,.97));g[a>.93]=0
    y=pw.synthesize(g,sp,ap2,sr,5*slow);return y
