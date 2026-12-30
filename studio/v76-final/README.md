# v76 Kollipavai (LEGEND), one-shot 3D
k.html = scene, camera keys P, shot(t). v.py = voice (writes voice.npy, lines.json). aud.py = all sound (mix0.wav). cap.mjs = stills. run.mjs W first last out.mp4 [fps] = render.
Setup in an empty work folder: copy these files, npm i three@0.160.0, pip install kokoro-onnx scipy, put kokoro-v1.0.onnx + voices-v1.0.bin there, mkdir f, python3 -m http.server 8123.
Stills: node cap.mjs 480 0,5,10 k.html. Render: 4 run.mjs jobs side by side (frames 0-396, 396-792, 792-1188, 1188-1582), concat, mux. Preview at 270 px and 8 fps takes under a minute.
Limbs: the capsule is built at its real length (the studio/oneshot version squashes the round ends of short limbs).
