"""IndicF5 Tamil narration in a colloquial reference voice (CPU, GitHub Actions).
Usage: python voice/indicf5/make_indicf5.py <job_name>   (reads voice/jobs/<job_name>.txt, writes voice/out/<job_name>.indicf5.mp3)"""
import sys, os, re, io, subprocess, tempfile, requests, numpy as np, soundfile as sf, torch
from transformers import AutoModel
import torchaudio
def _load(path, *a, **k):
    d, sr = sf.read(path, dtype='float32', always_2d=True)
    return torch.from_numpy(d.T.copy()), sr
torchaudio.load = _load
name = sys.argv[1]
REF_URL = "https://github.com/AI4Bharat/IndicF5/raw/refs/heads/main/prompts/TAM_F_HAPPY_00001.wav"
REF_TEXT = "நான் நெனச்ச மாதிரியே அமேசான்ல பெரிய தள்ளுபடி வந்திருக்கு. கம்மி காசுக்கே அந்தப் புது சேம்சங் மாடல வாங்கிடலாம்."
tmp = tempfile.mkdtemp(); ref = f"{tmp}/ref.wav"; open(ref, "wb").write(requests.get(REF_URL, timeout=60).content)
# emotional references: public sample clips of Geetha TTS (Dhevenddra/geetha-tts), Tamil spoken with feeling
G = "https://huggingface.co/Dhevenddra/geetha-tts/resolve/main/samples/"
REFS = {"happy": (REF_URL, REF_TEXT),
 "fear": (G + "fear_anitha.wav", "யாரோ கதவ தட்டுற மாதிரி இருக்கு, இந்த நேரத்துல யாரா இருக்கும்?"),
 "sad": (G + "sad_anitha.wav", "அவங்க போனதுக்கு அப்புறம் வீடே வெறிச்சோடி இருக்கு.")}
def get_ref(k):
    p = f"{tmp}/ref_{k}.wav"
    if not os.path.exists(p):
        r = requests.get(REFS[k][0], timeout=60); r.raise_for_status(); open(p, "wb").write(r.content); print("ref", k, sf.info(p).duration, "s", flush=True)
    return p, REFS[k][1]
model = AutoModel.from_pretrained("ai4bharat/IndicF5", trust_remote_code=True, low_cpu_mem_usage=False)
model = model.to(torch.device("cpu"))
lines = [l for l in open(f"voice/jobs/{name}.txt", encoding="utf-8").read().splitlines() if l.strip() and not l.startswith("#")]
parts = []
for i, ln in enumerate(lines):
    gap = 0.35; text = ln; rk = "happy"
    if "|" in ln:
        head, text = ln.split("|", 1); m = re.search(r"gap=(\S+)", head); gap = float(m.group(1)) if m else gap; m = re.search(r"ref=(\S+)", head); rk = m.group(1) if m else rk
    text = text.strip()
    rp, rt = get_ref(rk); audio = model(text, ref_audio_path=rp, ref_text=rt)
    if audio.dtype == np.int16: audio = audio.astype(np.float32) / 32768.0
    w = f"{tmp}/{i:03d}.wav"; sf.write(w, audio, 24000)
    s = f"{tmp}/{i:03d}_s.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t",str(gap),s],check=True)
    parts += [w, s]; print("line", i, "done", len(audio)/24000, "s", flush=True)
lst = f"{tmp}/list.txt"; open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
os.makedirs("voice/out", exist_ok=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",lst,"-af","loudnorm=I=-16:TP=-1.5:LRA=7",f"voice/out/{name}.indicf5.mp3"],check=True)
print("wrote", f"voice/out/{name}.indicf5.mp3")
