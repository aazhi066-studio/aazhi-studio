import json
from huggingface_hub import HfApi, hf_hub_download as g
R="adidsh/indic-speak-int8-onnx"
for f in["token_contract.md","inference.py","vocos/load.py","vocos/config.yaml","voices.md"]:
    print("=== ",f);print(open(g(R,f),encoding="utf-8").read()[:14000])
fs=HfApi().list_repo_files("Dhevenddra/geetha-tts");print("=== GEETHA",[f for f in fs if f.startswith("samples")])
try: print(open(g("Dhevenddra/geetha-tts","samples/samples.json"),encoding="utf-8").read()[:9000])
except Exception as e: print(e)
