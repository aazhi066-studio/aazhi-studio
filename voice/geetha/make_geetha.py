"""Tamil narration with Geetha TTS (Dhevenddra/geetha-tts) on Indic-Speak. Needs the user's own accepted access to bodhan-ai/indic-speak (HF_TOKEN).
Credit in every description: "Voice: Geetha TTS. Built with Indic-Speak from Bodhan AI / AI4Bharat."
python voice/geetha/make_geetha.py <job> <index of the line>   reads voice/jobs/<job>.geetha.txt ; line: speaker=arun style=FEAR gap=0.6 | text"""
import sys,os,time,json,numpy as np,soundfile as sf
from huggingface_hub import snapshot_download,hf_hub_download
tok=os.environ.get("HF_TOKEN")
hf_hub_download("bodhan-ai/indic-speak","config.json",token=tok)  # clear error when the terms are not accepted yet
d=snapshot_download("Dhevenddra/geetha-tts",allow_patterns=["*.py","*.json","adapter_model.safetensors"],ignore_patterns=["eval/*","samples/*"]);sys.path.insert(0,d)
from inference import Geetha,Decoding
job,idx=sys.argv[1],int(sys.argv[2])
L=[l for l in open(f"voice/jobs/{job}.geetha.txt",encoding="utf-8").read().splitlines() if l.strip() and l[0]!='#']
h,t=L[idx].split("|",1);o=dict(k.split("=") for k in h.split())
g=Geetha(d,device="cpu",token=tok)
gs=float(o.get('guide',0));dec=Decoding(temperature=float(o.get('temp',.9)),style_guidance={'CONV':0.0,o.get('style','CONV'):gs}) if gs else None
os.makedirs("out",exist_ok=True)
for k in range(int(o.get("takes",2))):
    import torch;torch.manual_seed(100*idx+k);np.random.seed(100*idx+k);s=time.time()
    w=g.speak(t.strip(),speaker=o.get("speaker","arun"),style=o.get("style","CONV"),decoding=dec)
    p=f"out/{idx:02d}_{k}.wav";sf.write(p,w,24000);print("LINE",idx,"take",k,f"{len(w)/24000:.2f}s audio in {time.time()-s:.0f}s",flush=True)
