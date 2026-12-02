"""The AAZHI bot's heartbeat. GitHub Actions runs `python bot/pipeline.py tick` every 2 hours.

Each tick does at most ONE heavy step (so a failure never blocks the rest), in this order:
  1. publish   - at/after the publish time (IST): oldest approved sheet row -> public everywhere
  2. upload    - one ready video per IST day -> YouTube unlisted + sheet row
  3. promote   - rendered videos: Claude passed them -> ready (checked by Claude);
                 no Claude review within the window -> ready (bot checks only, marked in the sheet)
  4. render    - an episode whose visuals are ready (Claude's shots, or bot visuals once Claude's window has passed)
  5. script    - write the next episode if fewer than productions_per_day were scripted today

Stages of a video (bot/state.json "videos"):
  scripted -> (Claude draws shots: status visuals=claude) or (window passes: bot visuals) -> rendered -> ready -> uploaded
"""
import datetime, json, os, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish import notify  # noqa: E402
import daily  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BOT = ROOT / "bot"
CFG = json.loads((BOT / "config.json").read_text())
WINDOW = datetime.timedelta(hours=CFG["review"]["claude_window_hours"])
UTC = datetime.timezone.utc


def ts(s):
    return datetime.datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


def now():
    return datetime.datetime.now(UTC)


def status_of(v):
    f = ROOT / "studio" / f"{v}-final" / "status.json"
    return json.loads(f.read_text()) if f.exists() else {}


def write_status(v, s):
    (ROOT / "studio" / f"{v}-final" / "status.json").write_text(json.dumps(s, ensure_ascii=False, indent=1))


def sh(cmd, **kw):
    print("$", cmd, flush=True)
    return subprocess.run(cmd, shell=True, cwd=ROOT, **kw)


def has_secret(*names):
    return all(os.environ.get(n) for n in names)


def step_publish(st):
    t = daily.now_ist()
    ch = CFG["channel"]
    if (t.hour, t.minute) < (ch["publish_hour_ist"], ch["publish_minute_ist"]) or st.get("last_publish_date") == t.date().isoformat():
        return False
    if not has_secret("GOOGLE_SERVICE_ACCOUNT_JSON", "MAKE_YT_WEBHOOK"):
        print("publish: secrets missing, skipped")
        return False
    daily.do_publish()
    return True


def step_upload(st):
    t = daily.now_ist()
    if t.hour < 6 or daily.uploaded_today(st) >= CFG["channel"]["uploads_per_day"] or not daily.ready_to_upload(st):
        return False
    if not has_secret("GOOGLE_SERVICE_ACCOUNT_JSON", "MAKE_YT_WEBHOOK"):
        print("upload: secrets missing, skipped")
        return False
    daily.do_upload()
    return True


def step_promote(st):
    changed = False
    for v, d in st["videos"].items():
        if d.get("stage") != "rendered":
            continue
        s = status_of(v)
        cr = s.get("claude_review") or {}
        if cr.get("verdict") == "pass":
            d.update(stage="ready", checked_by="claude")
        elif cr.get("verdict") == "fix":
            d["stage"] = "scripted"  # Claude asked for changes; it re-draws or re-scripts in its next run
        elif ts(s.get("rendered_at")) and now() - ts(s["rendered_at"]) > WINDOW:
            d.update(stage="ready", checked_by="bot")
        else:
            continue
        changed = True
        print("promote:", v, "->", d["stage"], d.get("checked_by", ""))
    if changed:
        daily.save(st)
    return False  # promotion is cheap; let the tick continue


def step_render(st):
    for v, d in sorted(st["videos"].items(), key=lambda x: int(x[0][1:])):
        if d.get("stage") != "scripted":
            continue
        s = status_of(v)
        folder = ROOT / "studio" / f"{v}-final"
        claude_ready = s.get("visuals") == "claude" and (folder / "src/shots.js").exists()
        late = ts(s.get("scripted_at")) and now() - ts(s["scripted_at"]) > WINDOW
        if not claude_ready and not late:
            continue
        if not claude_ready:
            sh(f"python3 bot/auto_visuals.py {folder}", check=True)
            s = status_of(v)
        r = sh(f"bash bot/render.sh {folder}")
        if r.returncode != 0:
            s["render_error"] = f"render failed (exit {r.returncode}) at {now().isoformat(timespec='seconds')}"
            write_status(v, s)
            if s.get("visuals", "").startswith("bot") or s.get("render_failures", 0) >= 1:
                d["stage"] = "render_failed"
                notify.send(f"AAZHI {v} | PROBLEM: render failed. Kept for Claude to fix.")
            s["render_failures"] = s.get("render_failures", 0) + 1
            write_status(v, s)
            daily.save(st)
            return True
        qa = json.loads((folder / "data/qa.json").read_text())
        s.update(rendered_at=now().isoformat(timespec="seconds"), qa=qa)
        write_status(v, s)
        publish_video_files(v, folder)
        d.update(stage="rendered", web_copy=True)
        daily.save(st)
        print("rendered", v)
        return True
    return False


def publish_video_files(v, folder):
    """Put the full and web mp4 on the 'videos' branch (public raw URLs for Make / Instagram / Facebook)."""
    tmp = ROOT.parent / "videos-branch"
    if not tmp.exists():
        sh(f"git clone --depth 1 --branch videos --filter=blob:none --no-checkout "
           f"https://x-access-token:{os.environ['GITHUB_TOKEN']}@github.com/{os.environ['GITHUB_REPOSITORY']}.git {tmp}", check=True)
    sh(f"cd {tmp} && git sparse-checkout set --no-cone /README.md && git checkout videos", check=False)
    (tmp / "v").mkdir(exist_ok=True)
    for src, name in [(folder / f"renders/{v}.mp4", f"v/{v}.mp4"), (folder / f"renders/{v}_web.mp4", f"v/{v}_web.mp4")]:
        (tmp / name).write_bytes(src.read_bytes())
    sh(f"cd {tmp} && git add --sparse -f v/{v}.mp4 v/{v}_web.mp4 && git -c user.name=aazhi-bot -c user.email=bot@users.noreply.github.com "
       f"commit -q -m 'video {v}' && git push -q origin videos", check=True)


def step_script(st):
    today = daily.now_ist().date().isoformat()
    made = sum(1 for v in st["videos"] if (status_of(v).get("scripted_at") or "")[:10] == today[:10])
    waiting = sum(1 for d in st["videos"].values() if d.get("stage") in ("scripted", "script_failed"))
    if made >= CFG["channel"]["productions_per_day"] or waiting >= 2:
        return False
    import llm
    if not llm.available():
        print("script: no AI keys set, skipped")
        return False
    r = sh("python3 bot/write_script.py")
    if r.returncode == 2:
        notify.send("AAZHI | PROBLEM: the next script failed the checks 3 times. Kept for Claude to fix.")
    return True


def tick():
    if not daily.load().get("enabled"):
        print("bot disabled in bot/state.json (enabled=false)")
        return
    for step in (step_publish, step_upload, step_promote, step_render, step_script):
        try:
            if step(daily.load()):
                print("tick: did", step.__name__)
                return
        except Exception as e:  # noqa: BLE001
            print("tick:", step.__name__, "failed:", e)
            notify.send(f"AAZHI | PROBLEM in {step.__name__}: {str(e)[:300]}")
            return
    print("tick: nothing to do")


if __name__ == "__main__":
    {"tick": tick, "render": lambda: step_render(daily.load()), "script": lambda: step_script(daily.load())}[sys.argv[1]]()
