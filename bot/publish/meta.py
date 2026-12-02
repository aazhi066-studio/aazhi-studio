"""Instagram Reels + Facebook Page video through Meta's Graph API (free).

Secrets: META_PAGE_TOKEN (a long-lived Page access token for the Aazhi06 Page, with instagram_content_publish,
instagram_basic, pages_manage_posts, pages_read_engagement, pages_show_list), META_PAGE_ID, META_IG_USER_ID.
The video must be at a public URL (we use the raw.githubusercontent.com link from the 'videos' branch).
"""
import os, time
import requests

V = os.environ.get("META_GRAPH_VERSION", "v23.0")
G = f"https://graph.facebook.com/{V}"


def _tok():
    return os.environ["META_PAGE_TOKEN"]


def _err(r):
    try:
        e = r.json().get("error", {})
        return f"HTTP {r.status_code}: {e.get('message', '')[:200]} (code {e.get('code')})"
    except ValueError:
        return f"HTTP {r.status_code}"


def instagram_reel(video_url, caption, wait_s=600):
    """Returns the Instagram media id. Raises on failure."""
    ig = os.environ["META_IG_USER_ID"]
    r = requests.post(f"{G}/{ig}/media", data={"media_type": "REELS", "video_url": video_url, "caption": caption[:2200],
                                               "share_to_feed": "true", "access_token": _tok()}, timeout=60)
    if not r.ok:
        raise RuntimeError("IG container: " + _err(r))
    cid = r.json()["id"]
    t0 = time.time()
    while time.time() - t0 < wait_s:  # Instagram has to download + process the video first
        s = requests.get(f"{G}/{cid}", params={"fields": "status_code,status", "access_token": _tok()}, timeout=30).json()
        code = s.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"IG processing {code}: {s.get('status')}")
        time.sleep(15)
    else:
        raise RuntimeError("IG processing timed out")
    r = requests.post(f"{G}/{ig}/media_publish", data={"creation_id": cid, "access_token": _tok()}, timeout=60)
    if not r.ok:
        raise RuntimeError("IG publish: " + _err(r))
    mid = r.json()["id"]
    link = requests.get(f"{G}/{mid}", params={"fields": "permalink", "access_token": _tok()}, timeout=30).json().get("permalink", "")
    return mid, link


def facebook_video(video_url, title, description):
    """Posts the video on the Page. Returns (video id, link)."""
    page = os.environ["META_PAGE_ID"]
    r = requests.post(f"https://graph-video.facebook.com/{V}/{page}/videos",
                      data={"file_url": video_url, "title": title[:250], "description": description[:5000],
                            "published": "true", "access_token": _tok()}, timeout=300)
    if not r.ok:
        raise RuntimeError("FB video: " + _err(r))
    vid = r.json()["id"]
    return vid, f"https://www.facebook.com/{page}/videos/{vid}"


def check():
    """Token sanity check without posting anything."""
    r = requests.get(f"{G}/me", params={"fields": "id,name", "access_token": _tok()}, timeout=30)
    print("page token:", "OK " + r.json().get("name", "") if r.ok else _err(r))
    ig = os.environ.get("META_IG_USER_ID")
    if ig:
        r = requests.get(f"{G}/{ig}", params={"fields": "username", "access_token": _tok()}, timeout=30)
        print("instagram:", "OK @" + r.json().get("username", "") if r.ok else _err(r))


if __name__ == "__main__":
    check()
