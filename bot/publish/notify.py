"""WhatsApp messages to the owner through CallMeBot (free, personal use, text only).
Secrets: WHATSAPP_PHONE (your number with country code, e.g. +919876543210), CALLMEBOT_APIKEY (sent to you by the bot).
Never raises: a failed message must not stop an upload or publish."""
import os, time
import requests


def send(text):
    phone, key = os.environ.get("WHATSAPP_PHONE"), os.environ.get("CALLMEBOT_APIKEY")
    if not phone or not key:
        print("[notify] (no WhatsApp secrets) " + text)
        return False
    for attempt in range(3):  # free shared service: sometimes slow or busy
        try:
            r = requests.get("https://api.callmebot.com/whatsapp.php",
                             params={"phone": phone, "text": text[:1000], "apikey": key}, timeout=60)
            if r.ok and "error" not in r.text.lower()[:300]:
                print("[notify] sent")
                return True
            print(f"[notify] try {attempt + 1} failed HTTP {r.status_code}")
        except requests.RequestException as e:
            print(f"[notify] try {attempt + 1} failed", type(e).__name__)
        time.sleep(20)
    return False


if __name__ == "__main__":
    import sys
    send(" ".join(sys.argv[1:]) or "AAZHI bot test message")
