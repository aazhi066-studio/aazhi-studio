"""Daily jobs of the AAZHI bot.

    python bot/daily.py upload    # next ready video -> YouTube (unlisted, via Make) + sheet row + Telegram
    python bot/daily.py publish   # oldest approved row -> YouTube public + Instagram Reel + Facebook + Run note + Telegram
    python bot/daily.py status    # print what would happen (no changes)

Queue rule (user, 30 Nov): AAZHI 38 series episodes go before older finished videos.
Nothing is ever made public without Status = Approve in the sheet.
"""
import datetime, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish import notify  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BOT = ROOT / "bot"
CFG = json.loads((BOT / "config.json").read_text())
CH = CFG["channel"]
STATE_F = BOT / "state.json"
SHEET_LINK = f"https://docs.google.com/spreadsheets/d/{CH['sheet_id']}"
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def now_ist():
    return datetime.datetime.now(IST)


def load():
    return json.loads(STATE_F.read_text())


def save(st):
    STATE_F.write_text(json.dumps(st, ensure_ascii=False, indent=2))


def raw_url(v, web=False):
    return f"{CH['videos_raw_base']}{v}{'_web' if web else ''}.mp4"


def ready_to_upload(st):
    """Videos rendered + passed checks, not yet uploaded. Series first, then by number."""
    q = [v for v, d in st["videos"].items() if d.get("stage") == "ready" and not d.get("youtube_id")]
    return sorted(q, key=lambda v: (0 if st["videos"][v].get("ep") else 1, int(v[1:].split("_")[0].rstrip("b"))))


def uploaded_today(st):
    today = now_ist().date().isoformat()
    return sum(1 for d in st["videos"].values() if (d.get("uploaded_at") or "").startswith(today))


def do_upload():
    from publish import youtube, sheet as sh
    st = load()
    if uploaded_today(st) >= CH["uploads_per_day"]:
        print("upload: daily limit reached")
        return
    q = ready_to_upload(st)
    if not q:
        print("upload: nothing ready")
        return
    v = q[0]
    d = st["videos"][v]
    folder = ROOT / "studio" / f"{v}-final"
    s = json.loads((folder / "script.json").read_text())
    desc = (folder / "desc.txt").read_text()
    tags = [t.lstrip("#") for t in desc.split() if t.startswith("#")][:15]
    try:
        vid, link = youtube.upload(raw_url(v, web=d.get("web_copy", True)), s["title"], desc, tags, "unlisted")
    except Exception as e:  # noqa: BLE001
        notify.send(f"AAZHI {v} | PROBLEM: YouTube upload failed: {e}")
        raise
    sheet = sh.Sheet(CH["sheet_id"], CH["sheet_tab"])
    rows = sheet.rows()
    nums = [int(r["Video"].split()[-1]) for r in rows if r["Video"].strip().split()[-1:] and r["Video"].split()[-1].isdigit()]
    label = f"Video {max(nums, default=0) + 1}"
    checked = d.get("checked_by", "bot")
    note = "Unlisted on YouTube. Awaiting your review." + (" " + CFG["review"]["unchecked_label"] if checked == "bot" else "")
    sheet.append([label, s["title"], link, "Pending", "", "Yes", note, "Claude" if checked == "claude" else "Bot only"])
    d.update(youtube_id=vid, youtube_link=link, sheet_label=label, uploaded_at=now_ist().isoformat(timespec="seconds"))
    save(st)
    notify.send(f"AAZHI {v} | UPLOADED unlisted | {s['title'][:70]} | {link}\nReview: {SHEET_LINK}"
                + ("\n(Not checked by Claude: please watch carefully.)" if checked == "bot" else ""))
    print("uploaded", v, link)


def do_publish():
    from publish import youtube, meta, sheet as sh
    st = load()
    today = now_ist().date().isoformat()
    if st.get("last_publish_date") == today:
        print("publish: already published today")
        return
    sheet = sh.Sheet(CH["sheet_id"], CH["sheet_tab"])
    rows = sheet.rows()
    todo = [r for r in rows if r["Status"].strip().lower().startswith("approve") and not r["Run note"].startswith("PUBLISHED")]
    if not todo:
        print("publish: no approved, unpublished rows")
        return
    todo.sort(key=lambda r: (0 if "AAZHI 38" in r["Title"] else 1, r["_row"]))  # series first (user rule A)
    r = todo[0]
    yt_id = r["Watch link"].rstrip("/").split("/")[-1].split("v=")[-1].split("&")[0]
    v = next((k for k, d in st["videos"].items() if d.get("youtube_id") == yt_id), None)
    if not v:  # older videos uploaded before the bot: find the folder whose script title matches the sheet title
        want = r["Title"].strip().lower()
        for f in (ROOT / "studio").glob("v*-final/script.json"):
            if json.loads(f.read_text()).get("title", "").strip().lower() == want:
                v = f.parent.name.replace("-final", "")
                break
    parts, problems = [], []
    try:
        parts.append("YT " + youtube.set_public(yt_id))
    except Exception as e:  # noqa: BLE001
        problems.append(f"YouTube: {e}")
    if r["Post to Instagram"].strip().lower() != "no" and v:
        folder = ROOT / "studio" / f"{v}-final"
        desc = (folder / "desc.txt").read_text() if (folder / "desc.txt").exists() else r["Title"]
        caption = desc.split("\n\nSOURCES")[0] + "\n\n" + " ".join(t for t in desc.split() if t.startswith("#"))
        try:
            _, ig_link = meta.instagram_reel(raw_url(v), caption)
            parts.append("IG " + ig_link)
        except Exception as e:  # noqa: BLE001
            problems.append(f"Instagram: {e}")
        try:
            _, fb_link = meta.facebook_video(raw_url(v), r["Title"].replace(" #shorts", ""), desc)
            parts.append("FB " + fb_link)
        except Exception as e:  # noqa: BLE001
            problems.append(f"Facebook: {e}")
    elif not v:
        problems.append("video file not found in bot state, so Instagram/Facebook skipped")
    stamp = now_ist().strftime("%Y-%m-%d %H:%M IST")
    if parts:
        sheet.set_cell(r["_row"], "G", f"PUBLISHED {stamp} | " + " | ".join(parts) + (" | PROBLEMS: " + "; ".join(problems) if problems else ""))
        st["last_publish_date"] = today
        save(st)
    msg = f"AAZHI {r['Video']} | PUBLISHED | {r['Title'][:60]}\n" + "\n".join(parts)
    if problems:
        msg += "\nPROBLEMS: " + "; ".join(problems)
    notify.send(msg)
    print(msg)


def do_status():
    st = load()
    print("next episode:", st["next_ep"], st["series"][st["next_ep"] - 1], "| next video:", f"v{st['next_video']}")
    print("ready to upload:", ready_to_upload(st))
    print("uploaded today:", uploaded_today(st), "| last publish:", st.get("last_publish_date"))
    for v, d in sorted(st["videos"].items(), key=lambda x: int(x[0][1:].rstrip("b"))):
        print(" ", v, d.get("stage"), d.get("checked_by", ""), d.get("youtube_link", ""), d.get("title", "")[:60])


if __name__ == "__main__":
    {"upload": do_upload, "publish": do_publish, "status": do_status}[sys.argv[1]]()
