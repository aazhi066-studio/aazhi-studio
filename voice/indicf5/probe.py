from huggingface_hub import list_repo_files, hf_hub_download
fs = list_repo_files("ai4bharat/IndicF5", repo_type="space")
print("SPACE FILES:", [f for f in fs][:80])
try:
    p = hf_hub_download("ai4bharat/IndicF5", "app.py", repo_type="space"); print(open(p).read()[:6000])
except Exception as e: print("app.py err", e)
try:
    print("MODEL FILES:", list_repo_files("ai4bharat/IndicF5"))
except Exception as e: print("model err", e)
