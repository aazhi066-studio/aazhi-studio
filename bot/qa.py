"""Technical QA of a rendered video (plain code): length, loudness, true peak, resolution, audio present.

    python bot/qa.py renders/v37.mp4   -> prints JSON; exit 1 if anything fails
"""
import json, re, subprocess, sys


def probe(f):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
                          "-of", "json", f], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def loudness(f):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summ = err[err.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
    p = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ)
    return (float(i.group(1)) if i else None), (float(p.group(1)) if p else None)


def main(f):
    pr = probe(f)
    dur = float(pr["format"]["duration"])
    v = next((s for s in pr["streams"] if s["codec_type"] == "video"), {})
    has_a = any(s["codec_type"] == "audio" for s in pr["streams"])
    lufs, peak = loudness(f)
    probs = []
    if not 40 <= dur <= 72:
        probs.append(f"length {dur:.1f}s outside 40-72s")
    if (v.get("width"), v.get("height")) != (1080, 1920):
        probs.append(f"resolution {v.get('width')}x{v.get('height')}")
    if not has_a:
        probs.append("no audio")
    if lufs is None or not -17 <= lufs <= -11:
        probs.append(f"loudness {lufs} LUFS (want about -14)")
    if peak is None or peak > -0.5:
        probs.append(f"true peak {peak} dBTP (want <= -1)")
    r = {"duration": round(dur, 2), "lufs": lufs, "peak_dbtp": peak, "pass": not probs, "problems": probs}
    print(json.dumps(r))
    return 0 if not probs else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
