"""Copy the series render template into a new episode folder (everything except the episode's own shots and data).

    python bot/scaffold.py studio/v37-final        (template = bot/template_from in config, default newest series episode)
"""
import json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "studio" / "v36-final"   # latest approved series episode (Gouache Travel Poster look)
KEEP = ["index.html", "fonts", "tools", "src/core", "src/poster.js", "src/tn_map.js", "src/tnstate.js", "src/main.js",
        "data/tn_districts.geojson"]


def scaffold(dst):
    dst = Path(dst)
    for k in KEEP:
        s, d = TEMPLATE / k, dst / k
        if d.exists():
            continue
        d.parent.mkdir(parents=True, exist_ok=True)
        (shutil.copytree if s.is_dir() else shutil.copy2)(s, d)
    # one pronunciation list for everything: the shared one + this episode's pending names
    pron = json.loads((ROOT / "studio/autopilot/data/pronunciations.json").read_text())
    pend = dst / "pron_pending.json"
    if pend.exists():
        pron.update(json.loads(pend.read_text()))
    (dst / "data").mkdir(exist_ok=True)
    (dst / "data/pronunciations.json").write_text(json.dumps(pron, ensure_ascii=False, indent=1))
    # the voice tool has a hard-coded model path; point it at an env var with that path as the default
    vp = dst / "tools/voice_ph.py"
    t = vp.read_text()
    if "KOKORO_DIR" not in t:
        t = t.replace("import sys, json, re, numpy as np", "import sys, json, re, os, numpy as np")
        t = t.replace("k=Kokoro('/root/.faceless-shorts/kokoro/kokoro-v1.0.onnx','/root/.faceless-shorts/kokoro/voices-v1.0.bin')",
                      "KD=os.environ.get('KOKORO_DIR','/root/.faceless-shorts/kokoro'); k=Kokoro(KD+'/kokoro-v1.0.onnx',KD+'/voices-v1.0.bin')")
        vp.write_text(t)
    print("scaffolded", dst)


if __name__ == "__main__":
    scaffold(sys.argv[1])
