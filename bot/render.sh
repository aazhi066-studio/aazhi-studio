#!/usr/bin/env bash
# Render one episode folder end to end: voice -> word timing -> shot check -> cues -> mix -> video -> QA -> web copy -> review images.
#   bash bot/render.sh studio/v37-final
# Needs: python3 (kokoro-onnx, scipy, numpy), node 22+, google-chrome, ffmpeg. KOKORO_DIR = folder with the Kokoro model files.
set -euo pipefail
P="$(cd "$1" && pwd)"; N="$(basename "$P" | sed 's/-final//')"
BOT="$(cd "$(dirname "$0")" && pwd)"
KOKORO_DIR="${KOKORO_DIR:-$HOME/.kokoro}"; export KOKORO_DIR
if [ ! -f "$KOKORO_DIR/kokoro-v1.0.onnx" ]; then
  mkdir -p "$KOKORO_DIR"
  base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  curl -sSL -o "$KOKORO_DIR/kokoro-v1.0.onnx" "$base/kokoro-v1.0.onnx"
  curl -sSL -o "$KOKORO_DIR/voices-v1.0.bin" "$base/voices-v1.0.bin"
fi
python3 "$BOT/scaffold.py" "$P" >/dev/null
cd "$P"
echo "== voice"; python3 -I tools/voice_ph.py script.json data
echo "== word timing"; python3 -I tools/words_est.py .
echo "== shot check"; node tools/capture.mjs check | tee data/check.txt | tail -3
grep -q "CHECK OK" data/check.txt || { echo "SHOT CHECK FAILED"; exit 3; }
echo "== cues + mix"; node tools/capture.mjs cues; python3 -I tools/mix.py .
if [ -f tools/music_sim.py ]; then python3 -I tools/music_sim.py . 2>/dev/null | tail -1 || true; fi
echo "== video"; node tools/capture.mjs video "renders/$N.mp4"
echo "== QA"; python3 "$BOT/qa.py" "renders/$N.mp4" | tee data/qa.json
# small copy for upload services with transfer limits (Make free plan): ~2 Mbit/s, still sharp on phones
ffmpeg -v error -y -i "renders/$N.mp4" -c:v libx264 -preset veryfast -crf 27 -maxrate 1600k -bufsize 3200k -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart "renders/${N}_web.mp4"
ls -la renders/
echo "== review images"; mkdir -p qa
node tools/capture.mjs sheet qa/sheet.jpg 1.0 8
D=$(python3 -c "import json;print(json.load(open('data/lines.json'))['duration'])")
node tools/capture.mjs frames qa/frames "$(python3 -c "d=$D;print(','.join(f'{x:.2f}' for x in [0.3,1.5,4,d*0.3,d*0.5,d*0.7,d*0.88,d-2]))")"
echo "RENDER OK $N"
