"""Telegram messages to the owner (free). Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
Never raises: a failed message must not stop an upload or publish."""
import os
import requests


def send(text):
    tok, chat = os.environ.get("TELEGRAM_BOT_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    if not tok or not chat:
        print("[notify] (no Telegram secrets) " + text)
        return False
    try:
        r = requests.post(f"https://api.telegram.org/bot{tok}/sendMessage",
                          json={"chat_id": chat, "text": text[:4000], "disable_web_page_preview": False}, timeout=30)
        ok = r.ok and r.json().get("ok")
        print("[notify]", "sent" if ok else f"failed HTTP {r.status_code}")
        return bool(ok)
    except requests.RequestException as e:
        print("[notify] failed", type(e).__name__)
        return False


if __name__ == "__main__":
    import sys
    send(" ".join(sys.argv[1:]) or "AAZHI bot test message")
