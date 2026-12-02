"""Hard checks: plain code, no AI. A script that fails any of these is never rendered."""
import re

BANNED = ["delve", "tapestry", "unveil", "testament to", "in conclusion", "rich history", "nestled"]
NUM_WORDS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num_words(n):
    if n < 20:
        return NUM_WORDS[n]
    return TENS[n // 10] + ("-" + NUM_WORDS[n % 10] if n % 10 else "")


def words(text):
    return re.findall(r"[A-Za-z0-9']+", text)


def check_script(s, ep, district, next_district, fetched_urls, used_topics):
    """s = the writer's JSON. Returns a list of problems (empty = pass)."""
    bad = []
    lines = s.get("lines") or []
    if not 9 <= len(lines) <= 16:
        bad.append(f"needs 9-16 lines, has {len(lines)}")
    if not lines:
        return bad
    total = sum(len(words(l.get("text", ""))) for l in lines)
    if not 105 <= total <= 160:
        bad.append(f"spoken length {total} words; must be 110-150 (hard limits 105-160)")
    hook = lines[0].get("text", "")
    if len(words(hook)) > 10:
        bad.append(f"hook has {len(words(hook))} words; max 10")
    l1 = (lines[1].get("text", "").lower() if len(lines) > 1 else "").replace("-", " ")
    if f"stop {num_words(ep).replace('-', ' ')}" not in l1:
        bad.append(f'line 1 must be "Aazhi thirty eight, stop {num_words(ep)}: {district}."')
    if district.lower() not in l1:
        bad.append(f"line 1 must name the district {district}")
    if next_district and not any(next_district.lower() in l.get("text", "").lower() for l in lines[-3:]):
        bad.append(f'closing lines must say "Next stop: {next_district}"')
    if "?" not in lines[-1].get("text", ""):
        bad.append("last line must ask the viewer a question")
    for i, l in enumerate(lines):
        t, c = l.get("text", ""), l.get("caps", "")
        if not c:
            bad.append(f"line {i} has no caps")
        elif "*" not in c:
            bad.append(f"line {i} caps have no *highlight")
        if '"' in t or "“" in t:
            bad.append(f"line {i} contains a quotation (no invented quotes)")
        for b in BANNED:
            if b in t.lower():
                bad.append(f'line {i} uses banned phrase "{b}"')
    srcs = s.get("sources") or []
    if len(srcs) < 2:
        bad.append("needs at least 2 sources")
    for x in srcs:
        if x.get("url") not in fetched_urls:
            bad.append(f"source not in the given SOURCE TEXTS: {x.get('url')}")
    title = s.get("title", "")
    if f"AAZHI 38 #{ep}" not in title or len(title) > 100:
        bad.append(f'title must end with "| {district} | AAZHI 38 #{ep} #shorts" and be under 100 chars')
    topic = (s.get("topic") or "").lower()
    for u in used_topics:
        if u and len(u) > 4 and u.lower() in topic:
            bad.append(f"topic repeats an earlier video ({u})")
    if not s.get("pinned", "").strip().endswith("?"):
        bad.append("pinned comment must be one question")
    if not s.get("uncertain"):
        bad.append("WHAT IS UNCERTAIN list is empty")
    return bad
