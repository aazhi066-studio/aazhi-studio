"""WhatsApp messages to the owner. Never raises: a failed message must not stop an upload or publish.

Two free routes, tried in order (set the secrets of at least one):
1. Green-API "Developer" plan (free, up to 3 chats): a WhatsApp account linked by QR code sends the messages.
   Secrets: GREENAPI_ID (idInstance), GREENAPI_TOKEN (apiTokenInstance), optional GREENAPI_URL (apiUrl from the console),
   WHATSAPP_PHONE (where to send: your number with country code, e.g. +919876543210).
2. CallMeBot (free, personal use). Secrets: WHATSAPP_PHONE, CALLMEBOT_APIKEY.
"""
import os, re, time
import requests


def _green(text, phone):
    iid, tok = os.environ.get("GREENAPI_ID"), os.environ.get("GREENAPI_TOKEN")
    if not iid or not tok:
        return None
    base = (os.environ.get("GREENAPI_URL") or "https://api.green-api.com").rstrip("/")
    chat = re.sub(r"\D", "", phone) + "@c.us"
    r = requests.post(f"{base}/waInstance{iid}/sendMessage/{tok}", json={"chatId": chat, "message": text[:4000]}, timeout=60)
    return r.ok and "idMessage" in r.text


def _callmebot(text, phone):
    key = os.environ.get("CALLMEBOT_APIKEY")
    if not key:
        return None
    r = requests.get("https://api.callmebot.com/whatsapp.php", params={"phone": phone, "text": text[:1000], "apikey": key}, timeout=60)
    return r.ok and "error" not in r.text.lower()[:300]


def send(text):
    phone = os.environ.get("WHATSAPP_PHONE")
    if not phone:
        print("[notify] (no WHATSAPP_PHONE) " + text)
        return False
    for name, fn in (("green-api", _green), ("callmebot", _callmebot)):
        for attempt in range(2):
            try:
                ok = fn(text, phone)
            except requests.RequestException as e:
                ok = False
                print(f"[notify] {name} error", type(e).__name__)
            if ok is None:
                break  # this route is not set up
            if ok:
                print(f"[notify] sent via {name}")
                return True
            time.sleep(15)
    print("[notify] not sent: " + text)
    return False


if __name__ == "__main__":
    import sys
    send(" ".join(sys.argv[1:]) or "AAZHI bot test message")
