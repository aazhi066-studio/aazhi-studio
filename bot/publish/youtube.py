"""YouTube through ONE Make.com scenario (free plan), because our own Google project would lock uploads to private.

Secret MAKE_YT_WEBHOOK = the scenario's webhook URL. The scenario (setup guide in bot/SETUP.md):
  Webhook -> Router
    route action = "upload":     HTTP "Get a file" (video_url) -> YouTube "Upload a Video" (title, description, tags,
                                  privacy = privacy, category 27, not made for kids) -> Webhook response {"id": <video id>}
    route action = "set_public": YouTube "Update a Video" (video id = video_id, privacy public) -> Webhook response {"id": video_id}
"""
import os
import requests


def _call(payload):
    url = os.environ["MAKE_YT_WEBHOOK"]
    r = requests.post(url, json=payload, timeout=600)
    if not r.ok:
        raise RuntimeError(f"Make webhook HTTP {r.status_code}: {r.text[:200]}")
    try:
        vid = r.json().get("id")
    except ValueError:
        vid = None
    if not vid:
        # 'Accepted' = the scenario ran without returning the id (response module missing or too slow)
        raise RuntimeError(f"Make did not return a video id (reply: {r.text[:120]})")
    return vid


def upload(video_url, title, description, tags, privacy="unlisted"):
    vid = _call({"action": "upload", "video_url": video_url, "title": title[:100], "description": description[:4900],
                 "tags": ",".join(tags)[:450], "privacy": privacy})
    return vid, f"https://youtu.be/{vid}"


def set_public(video_id):
    _call({"action": "set_public", "video_id": video_id})
    return f"https://youtu.be/{video_id}"
