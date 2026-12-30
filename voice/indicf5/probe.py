import os
from huggingface_hub import HfApi, hf_hub_download
a=HfApi(token=os.environ.get("HF_TOKEN"))
def tryget(r,f,t="model",n=9000):
    try:
        p=hf_hub_download(r,f,repo_type=t,token=os.environ.get("HF_TOKEN"));s=open(p,encoding="utf-8",errors="replace").read();print(f"=== {t} {r}/{f} OK {len(s)}\n"+s[:n])
    except Exception as e: print(f"=== {t} {r}/{f} FAIL {type(e).__name__} {str(e)[:200]}")
for r,t in[("ai4bharat/Rasa","dataset"),("ai4bharat/indic-parler-tts","model"),("bodhan-ai/indic-speak","model"),("Dhevenddra/geetha-tts","model"),("adidsh/indic-speak-int8-onnx","model"),("ai4bharat/IndicF5","space")]:
    try:
        i=a.repo_info(r,repo_type=t,files_metadata=True);print("##",t,r,"gated=",getattr(i,"gated",None));print([(s.rfilename,round((s.size or 0)/1e6,1)) for s in i.siblings][:60])
    except Exception as e: print("##",r,"INFO FAIL",str(e)[:200])
tryget("Dhevenddra/geetha-tts","README.md",n=14000);tryget("Dhevenddra/geetha-tts","inference.py",n=16000);tryget("bodhan-ai/indic-speak","README.md",n=14000);tryget("bodhan-ai/indic-speak","config.json",n=1500);tryget("bodhan-ai/indic-speak","LICENSE",n=9000);tryget("adidsh/indic-speak-int8-onnx","README.md",n=7000)
tryget("ai4bharat/indic-parler-tts","config.json",n=300);tryget("ai4bharat/indic-parler-tts","README.md",n=9000)
try:
    fs=[f for f in a.list_repo_files("ai4bharat/Rasa",repo_type="dataset")];print("RASA",len(fs),[f for f in fs if 'amil' in f][:20]);f=[f for f in fs if 'amil' in f and f.endswith('.parquet')]
    if f: hf_hub_download("ai4bharat/Rasa",f[0],repo_type="dataset",token=os.environ.get("HF_TOKEN"));print("RASA DOWNLOAD OK",f[0])
except Exception as e: print("RASA FAIL",str(e)[:300])
