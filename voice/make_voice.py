"""Tamil narration with free Microsoft Edge neural voices, with per-line delivery.
Job file voice/jobs/<name>.txt, one line per spoken sentence:
    rate=+12% pitch=-2Hz gap=0.45 | தமிழ் வரி
(settings optional; gap = seconds of silence after the line). Lines without '|' use defaults.
Output: voice/out/<name>.<voice>.mp3 (per-line clips joined with the gaps, loudness-normalised)."""
import asyncio, glob, os, re, subprocess, tempfile, edge_tts
VOICES = {"pallavi": "ta-IN-PallaviNeural", "valluvar": "ta-IN-ValluvarNeural"}
def parse(line):
    if "|" not in line: return dict(rate="+8%", pitch="+0Hz", gap=0.35), line.strip()
    head, text = line.split("|", 1); o = dict(rate="+8%", pitch="+0Hz", gap=0.35)
    for k, v in re.findall(r"(rate|pitch|gap)=(\S+)", head): o[k] = float(v) if k == "gap" else v
    return o, text.strip()
async def make(name, lines, vkey):
    out = f"voice/out/{name}.{vkey}.mp3"
    if os.path.exists(out): return
    tmp = tempfile.mkdtemp(); parts = []
    for i, ln in enumerate(lines):
        o, text = parse(ln)
        if not text: continue
        f = f"{tmp}/{i:03d}.mp3"
        await edge_tts.Communicate(text, VOICES[vkey], rate=o["rate"], pitch=o["pitch"]).save(f)
        s = f"{tmp}/{i:03d}_s.wav"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t",str(o["gap"]),s],check=True)
        w = f"{tmp}/{i:03d}.wav"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f,"-ar","24000","-ac","1",w],check=True)
        parts += [w, s]
    lst = f"{tmp}/list.txt"; open(lst,"w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",lst,"-af","loudnorm=I=-16:TP=-1.5:LRA=7",out],check=True)
    print("wrote", out)
async def main():
    os.makedirs("voice/out", exist_ok=True)
    for path in sorted(glob.glob("voice/jobs/*.txt")):
        name = os.path.splitext(os.path.basename(path))[0]
        lines = [l for l in open(path, encoding="utf-8").read().splitlines() if l.strip() and not l.startswith("#")]
        for v in VOICES: await make(name, lines, v)
asyncio.run(main())
