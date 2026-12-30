import os
from huggingface_hub import HfApi, hf_hub_download as g
t=os.environ["HF_TOKEN"];a=HfApi(token=t);w=a.whoami()
n=w.get("name","");k=w.get("auth",{}).get("accessToken",{})
print("DIAG account starts with",n[:2]+"***","len",len(n),"| key type:",k.get("role"),"| gated allowed:",(k.get("fineGrained") or {}).get("canReadGatedRepos"))
for r,f in[("bodhan-ai/indic-speak","config.json"),("ai4bharat/IndicF5","config.json"),("ai4bharat/indic-parler-tts","config.json")]:
    try:g(r,f,token=t);print("DIAG",r,"OK")
    except Exception as e:print("DIAG",r,"NO:"," ".join(str(e).split())[-260:])
