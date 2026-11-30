"""Make Tamil narration with free Microsoft Edge neural voices.
For every voice/jobs/<name>.txt without outputs, writes voice/out/<name>.pallavi.mp3 and <name>.valluvar.mp3.
Optional first line in a job file: '#rate=-5%'."""
import asyncio, glob, os, edge_tts
VOICES = {"pallavi": "ta-IN-PallaviNeural", "valluvar": "ta-IN-ValluvarNeural"}
async def main():
    os.makedirs("voice/out", exist_ok=True)
    for path in sorted(glob.glob("voice/jobs/*.txt")):
        name = os.path.splitext(os.path.basename(path))[0]
        lines = open(path, encoding="utf-8").read().strip().splitlines()
        rate = "-5%"
        if lines and lines[0].startswith("#rate="):
            rate = lines[0][6:].strip(); lines = lines[1:]
        text = "\n".join(lines).strip()
        for v, voice in VOICES.items():
            out = f"voice/out/{name}.{v}.mp3"
            if os.path.exists(out): continue
            await edge_tts.Communicate(text, voice, rate=rate).save(out)
            print("wrote", out)
asyncio.run(main())
