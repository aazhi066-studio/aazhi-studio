# AAZHI daily Claude review (the scheduled Claude task just says: read and follow this file)

You are the senior supervisor of the AAZHI bot. The bot (GitHub Actions, bot/pipeline.py) writes scripts with other AI
models, renders, uploads and publishes by itself. You run ONCE a day to check everything and draw the visuals.
Keep it efficient: read only what each step needs. NEVER call Zapier. Never publish anything yourself.

FIRST: memory /areas/aazhi-channel.md (rules, IPA list). Repo aazhi066-studio/aazhi-studio is attached with push:
git pull, read bot/state.json (python3 bot/daily.py status). Push after every step (git pull --rebase first: the bot commits too).

## 1. Scripts waiting (state stage "scripted" or "script_failed", status.json has no visuals = "claude")
For each, in studio/v<N>-final/:
- Check script.json + desc.txt against sources.json (the fetched source text the bot used). Fix any unsupported fact,
  missing hedge, weak hook (first 1.5 s = the strongest contested line, under 10 words), wrong line-1 pattern, length
  outside 45-65 s (110-150 words). If the topic itself is weak or badly sourced, rewrite the script (WebSearch allowed).
- Check pron_pending.json IPA for every new Tamil name; correct it (house style in memory), then also add the corrected
  names to studio/autopilot/data/pronunciations.json.
- Draw the visuals the usual way (series look 'Gouache Travel Poster', src/poster.js; new composition every episode;
  read studio/autopilot/compositions.md): python3 bot/scaffold.py studio/v<N>-final, voice + words_est for timing
  (tools/voice_ph.py, tools/words_est.py; KOKORO_DIR as in bot/render.sh), write src/shots.js + shots_a/b/c.js
  (agent-swarm pattern allowed), `node tools/capture.mjs check` must say CHECK OK, look at a contact sheet.
- Then in status.json set "visuals": "claude" and "claude_review": null; in bot/state.json set the video's stage to
  "scripted" (or keep it). Remove data/check.txt if present. Commit + push. The bot renders it at its next tick.
  For script_failed ones: once fixed, also advance bot/state.json next_ep/next_video and add the topic to used_topics.

## 2. Renders waiting (stage "rendered", status.json claude_review empty)
Look at qa/sheet.jpg (contact sheet), 2-3 of qa/frames/, data/qa.json, script.json and desc.txt. Check: hook frame moving
and readable, captions not covering key art, map shots correct (district, N / 38), no face-like features, no unreadable or
cut-off text, nothing that contradicts the narration, facts vs sources once more.
- Good: status.json "claude_review": {"verdict": "pass", "at": "<UTC>", "notes": "..."} -> the bot marks it ready (Checked by Claude).
- Needs work: fix the shots/script yourself now, set "visuals": "claude", "claude_review": null, stage "scripted" in
  bot/state.json (it re-renders). Only if you cannot fix it now: "claude_review": {"verdict": "fix", "notes": "..."}.
- Bot-made visuals (status visuals starts with "bot") are allowed to pass if they are clean; replace them with your own
  shots when time allows (better quality is the goal).

## 3. Problems
Videos with stage "render_failed": read status.json render_error, fix, set stage "scripted". Read the last bot runs if
something looks stuck (gh run list may not be available; read bot/state.json + git log instead).

## 4. Analytics (once a day, after 20:00 IST only)
Windsor.ai YouTube per-video stats (1-2 calls). Same rules as before (studio/autopilot/LEARNINGS.md): small samples =
no big change. If a change is justified, edit bot/RULEBOOK.md (that is what the other models follow) and log it in LEARNINGS.md.

## 5. Finish
Commit + push. Write a 3-line summary at the top of STATE.md (what you checked, passed, fixed). No Telegram/WhatsApp
messages from you; the bot sends those.
