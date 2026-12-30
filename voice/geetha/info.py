import os,glob
from huggingface_hub import snapshot_download
d=snapshot_download("Dhevenddra/geetha-tts",allow_patterns=["*.py","*.md","*.json"],ignore_patterns=["eval/*","samples/*"])
print("DDD",d)
for f in ("README.md","inference.py"):print("=====",f);print(open(d+"/"+f,encoding="utf-8").read()[:16000])
