# Tamil version of a one-shot film (Geetha voice)
1. voice/jobs/<job>.geetha.txt, run geetha.yml (2 takes a line), then asr.yml job=<job>.geetha. Pick the take the recogniser hears best.
2. ta.py: picks, start of each line, scene time <-> real time anchors (AN); writes voice_ta.npy and lines_ta.json (captions timed from the recogniser).
3. mkw.py: builds w.html from the English page (w_en.html) with the time map and Tamil font. Keep camera speed between 0.55 and 1.35.
4. aud_ta.py: sound on the same time map, ducked under the voice. Check the MIX with asr.yml too: rain, whistle and wave hid the voice from 30 to 41 s before the duck was deepened.
5. run.py at 1080, then join. Paths in ta.py point at the working folders.
Description credit: Voice built with Indic-Speak (Bodhan AI / AI4Bharat) and Geetha TTS.
Status: sent to the owner 31 Dec 2026, waiting for approval. Do not upload before that.
