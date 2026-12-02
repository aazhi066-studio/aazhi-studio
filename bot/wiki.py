"""Grounding: fetch real source text so the AI writes from sources, not from memory.

Only pages this module actually fetched may be cited in a script (checks.py enforces it).
"""
import re
import requests

UA = {"User-Agent": "AAZHI-studio-bot/1.0 (https://github.com/aazhi066-studio/aazhi-studio)"}
API = "https://en.wikipedia.org/w/api.php"


def search(query, n=5):
    r = requests.get(API, params={"action": "query", "list": "search", "srsearch": query, "srlimit": n, "format": "json"},
                     headers=UA, timeout=30)
    r.raise_for_status()
    return [h["title"] for h in r.json()["query"]["search"]]


def page(title, max_chars=14000):
    """Plain-text extract of a Wikipedia article. Returns dict(title, url, text) or None if missing."""
    r = requests.get(API, params={"action": "query", "prop": "extracts|info", "explaintext": 1, "redirects": 1,
                                  "inprop": "url", "titles": title, "format": "json"}, headers=UA, timeout=30)
    r.raise_for_status()
    pages = r.json()["query"]["pages"]
    p = next(iter(pages.values()))
    if "missing" in p or not p.get("extract"):
        return None
    text = re.sub(r"\n{3,}", "\n\n", p["extract"])
    # drop reference-only tail sections
    text = re.split(r"\n== (See also|References|Notes|Further reading|External links) ==", text)[0]
    return {"title": p["title"], "url": p["fullurl"], "text": text[:max_chars]}


def url_ok(url):
    try:
        r = requests.head(url, headers=UA, timeout=20, allow_redirects=True)
        if r.status_code in (403, 405):  # some sites refuse HEAD
            r = requests.get(url, headers=UA, timeout=20, stream=True)
        return r.status_code < 400
    except requests.RequestException:
        return False
