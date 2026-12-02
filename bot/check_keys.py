"""Test every connection without posting anything. Run from GitHub: Actions -> aazhi-check-keys -> Run workflow."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import llm  # noqa: E402

print("== AI providers")
for p in llm.PROVIDERS:
    if not os.environ.get(llm.PROVIDERS[p][1]):
        print(f"  {p}: no key (optional)"); continue
    try:
        _, used = llm._call(p, [{"role": "user", "content": "Reply with the word OK."}], False, 0, 5)
        print(f"  {p}: OK ({used})")
    except Exception as e:  # noqa: BLE001
        print(f"  {p}: FAILED {e}")

print("== Telegram")
from publish import notify  # noqa: E402
print("  OK" if notify.send("AAZHI bot: connection test OK") else "  not set or failed")

print("== Google Sheet")
if os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON"):
    try:
        from publish.sheet import Sheet
        cfg = json.loads((Path(__file__).parent / "config.json").read_text())["channel"]
        rows = Sheet(cfg["sheet_id"], cfg["sheet_tab"]).rows()
        print(f"  OK: {len(rows)} rows; service account = {json.loads(os.environ['GOOGLE_SERVICE_ACCOUNT_JSON']).get('client_email')}")
    except Exception as e:  # noqa: BLE001
        print("  FAILED", str(e)[:300], "(is the sheet shared with the service account e-mail as Editor?)")
else:
    print("  not set")

print("== Meta (Instagram + Facebook)")
if os.environ.get("META_PAGE_TOKEN"):
    from publish import meta
    try:
        meta.check()
    except Exception as e:  # noqa: BLE001
        print("  FAILED", str(e)[:300])
else:
    print("  not set")

print("== Make.com YouTube webhook:", "set (tested on the first real upload)" if os.environ.get("MAKE_YT_WEBHOOK") else "not set")
