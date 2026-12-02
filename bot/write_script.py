"""Write the next AAZHI 38 episode script with the free AI models, grounded in fetched sources.

    python bot/write_script.py            -> studio/v<N>-final/ with script.json, desc.txt, pinned.txt, sources.json, status.json

Steps: pick topic candidates -> fetch Wikipedia text -> writer drafts from that text only -> hard checks ->
reviewer (a different model) checks facts/hook/hedges -> rewrite up to N rounds. Fails loudly instead of shipping junk.
"""
import json, random, sys, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import llm, wiki, checks  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BOT = ROOT / "bot"
STUDIO = ROOT / "studio"
RULES = (BOT / "RULEBOOK.md").read_text()
CFG = json.loads((BOT / "config.json").read_text())
STATE_F = BOT / "state.json"
MUSIC = ["abyss", "ember", "frost", "dust", "tide"]


def example(v):
    d = STUDIO / f"v{v}-final"
    s = json.loads((d / "script.json").read_text())
    return json.dumps({"title": s["title"], "lines": s["lines"]}, ensure_ascii=False, indent=1)


def log(*a):
    print("[write]", *a, flush=True)


def candidates(district, ep, used):
    msg = [{"role": "system", "content": RULES},
           {"role": "user", "content": f"""District #{ep}: {district}, Tamil Nadu.
Suggest 5 different episode topics for this district, best first. Each must be a real historical person or event tied to
{district} district, with a dark, disputed or little-known side, and well covered on English Wikipedia.
Already used (do not repeat): {', '.join(used)}.
Reply as JSON: {{"candidates": [{{"topic": "...", "why": "...", "wikipedia_titles": ["exact article title", "another"]}}]}}"""}]
    text, used_by = llm.chat("helper", msg, json_mode=True, temperature=0.8)
    log("candidates from", used_by)
    return llm.parse_json(text)["candidates"]


def gather(cands, district):
    """First candidate with >= 2 real pages wins. Always add the district article as an extra source."""
    dist_page = wiki.page(f"{district} district") or wiki.page(district)
    for c in cands:
        pages = []
        for t in c.get("wikipedia_titles", [])[:4]:
            p = wiki.page(t)
            if not p:
                hits = wiki.search(t, 1)
                p = wiki.page(hits[0]) if hits else None
            if p and p["url"] not in [x["url"] for x in pages]:
                pages.append(p)
        if dist_page and dist_page["url"] not in [x["url"] for x in pages]:
            pages.append(dist_page)
        if len(pages) >= 2 and sum(len(p["text"]) for p in pages[:-1]) > 2500:
            log("topic:", c["topic"], "| pages:", [p["title"] for p in pages])
            return c, pages
    raise SystemExit("no candidate topic had enough source text; Claude should pick this one")


def draft(topic, pages, ep, district, nxt, feedback=None, prev=None, avoid=None):
    src = "\n\n".join(f"### SOURCE {i+1}: {p['title']}\nURL: {p['url']}\n{p['text']}" for i, p in enumerate(pages))
    task = f"""Write AAZHI 38 episode #{ep} ({district}). Topic: {topic['topic']}.
Next district (for the continuity line): {nxt or 'none - this is the final episode'}.

Two approved past episodes, for style only (do not copy their topics or wording):
EXAMPLE A:
{example(35)}
EXAMPLE B:
{example(36)}

SOURCE TEXTS (the ONLY facts you may use):
{src}

Reply with ONE JSON object:
{{"topic": "short topic name", "topic_type": "MYSTERY|HIDDEN COST|KING STORY|DISPUTED DEATH", "hook_style": "QUESTION|SHOCKING FACT|MYSTERY",
 "title": "...", "lines": [{{"text": "...", "caps": "..."}}], "names": ["every Tamil/Indian proper name used"],
 "sources": [{{"title": "...", "url": "exact URL from SOURCE TEXTS", "supports": "which facts it supports"}}],
 "summary": "plain 4-6 sentence summary for the description", "illustration": "WHAT IS ILLUSTRATION paragraph",
 "uncertain": ["each disputed or uncertain point"], "hashtags": ["#shorts", "..."], "pinned": "one question?",
 "visual_device": "one recurring object or motif that carries the story", "shot_ideas": ["one short visual idea per line"]}}"""
    msgs = [{"role": "system", "content": RULES}, {"role": "user", "content": task}]
    if feedback:
        msgs += [{"role": "assistant", "content": json.dumps(prev, ensure_ascii=False)},
                 {"role": "user", "content": "Fix ALL of these problems and reply with the full corrected JSON:\n- " + "\n- ".join(feedback)}]
    text, used_by = llm.chat("writer", msgs, json_mode=True, temperature=0.75, max_tokens=6000, avoid=avoid)
    return llm.parse_json(text), used_by


def review(s, pages, writer_provider):
    src = "\n\n".join(f"### {p['title']} ({p['url']})\n{p['text']}" for p in pages)
    msg = [{"role": "system", "content": RULES + "\n\nYou are the strict CHECKER. You did not write this script."},
           {"role": "user", "content": f"""SOURCE TEXTS:
{src}

SCRIPT TO CHECK:
{json.dumps(s, ensure_ascii=False, indent=1)}

Check every spoken line against the SOURCE TEXTS. Reply as JSON:
{{"pass": true/false,
 "unsupported_claims": ["claim not found in the sources (quote the line)"],
 "missing_hedges": ["contested claim stated as fact"],
 "hook": "strong|weak (why)", "story": "clear|confusing (why)",
 "other_problems": ["..."],
 "scores": {{"facts": 0-10, "hook": 0-10, "story": 0-10, "language": 0-10}}}}
pass = true only if there are no unsupported claims, no missing hedges, and every score is 7 or more."""}]
    text, used_by = llm.chat("reviewer", msg, json_mode=True, temperature=0.1, avoid=writer_provider)
    r = llm.parse_json(text)
    r["_by"] = used_by
    return r


def ipa_for(names, known):
    new = sorted({w for nm in names for w in nm.split() if w not in known and w[:1].isupper()})
    if not new:
        return {}
    msg = [{"role": "user", "content": "Give IPA for these Tamil/Indian names as a native Tamil speaker says them "
            "(Kokoro/espeak style IPA, e.g. Chola tʃʰoːlaː, Thanjavur θʌnʤaːvuːɾ, Kaveri kaːvɪɾi). "
            f'Reply JSON {{"ipa": {{"Name": "ipa"}}}}. Names: {", ".join(new)}'}]
    try:
        text, _ = llm.chat("helper", msg, json_mode=True, temperature=0)
        return {k: v for k, v in llm.parse_json(text)["ipa"].items() if k in new}
    except Exception as e:  # noqa: BLE001
        log("IPA step failed:", e)
        return {}


def main():
    st = json.loads(STATE_F.read_text())
    ep, n = st["next_ep"], st["next_video"]
    series = st["series"]
    if ep > len(series):
        raise SystemExit("series finished")
    district = series[ep - 1]
    nxt = series[ep] if ep < len(series) else None
    log(f"v{n} = AAZHI 38 #{ep} {district}; providers with keys: {llm.available()}")

    topic, pages = gather(candidates(district, ep, st["used_topics"]), district)
    urls = {p["url"] for p in pages}
    s, writer = draft(topic, pages, ep, district, nxt)
    rounds, history = 0, []
    while True:
        rounds += 1
        hard = checks.check_script(s, ep, district, nxt, urls, st["used_topics"])
        rv = review(s, pages, writer.split(":")[0]) if not hard else {"pass": False, "_by": "skipped (hard checks failed)"}
        history.append({"round": rounds, "writer": writer, "hard": hard, "review": rv})
        log(f"round {rounds}: writer {writer}; hard problems {len(hard)}; reviewer pass={rv.get('pass')} {rv.get('scores', '')}")
        if not hard and rv.get("pass"):
            break
        if rounds >= CFG["llm"]["max_review_rounds"]:
            break
        fb = hard + [f"unsupported: {c}" for c in rv.get("unsupported_claims", [])] + \
            [f"add a hedge: {c}" for c in rv.get("missing_hedges", [])] + rv.get("other_problems", [])
        if str(rv.get("hook", "")).startswith("weak"):
            fb.append("hook is weak: " + rv["hook"])
        s, writer = draft(topic, pages, ep, district, nxt, fb, s)

    ok = not history[-1]["hard"] and history[-1]["review"].get("pass")
    out = STUDIO / f"v{n}-final"
    out.mkdir(parents=True, exist_ok=True)
    pron = json.loads((STUDIO / "autopilot/data/pronunciations.json").read_text())
    script = {"title": s["title"], "voice": "af_heart", "speed": 0.9, "lead": 0.15, "outro": 0.5,
              "music": "gen:" + random.choice(MUSIC), "music_seed": random.randint(10000, 99999),
              "lines": [{"text": l["text"], "caps": l["caps"], "gap": 0.35} for l in s["lines"]]}
    (out / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=1))
    srcs = "\n".join(f"{i+1}. {x['title']} {x['url']}\n   Supports: {x.get('supports','')}" for i, x in enumerate(s["sources"]))
    desc = (f"{s['summary'].strip()}\n\nSOURCES AND PROOF\n{srcs}\n\nWHAT IS ILLUSTRATION\n{s['illustration'].strip()}\n\n"
            "WHAT IS UNCERTAIN\n" + "\n".join(f"- {u}" for u in s["uncertain"]) + "\n\n" + " ".join(s["hashtags"]))
    (out / "desc.txt").write_text(desc)
    (out / "pinned.txt").write_text(s["pinned"].strip() + "\n")
    (out / "sources.json").write_text(json.dumps(pages, ensure_ascii=False, indent=1))
    (out / "plan.json").write_text(json.dumps({k: s.get(k) for k in ("topic", "topic_type", "hook_style", "names", "visual_device", "shot_ideas")}, ensure_ascii=False, indent=1))
    new_ipa = ipa_for(s.get("names", []), pron)
    (out / "pron_pending.json").write_text(json.dumps(new_ipa, ensure_ascii=False, indent=1))
    status = {"video": n, "ep": ep, "district": district, "stage": "scripted" if ok else "script_failed",
              "scripted_at": datetime.datetime.utcnow().isoformat(timespec="seconds") + "Z",
              "writer": writer, "rounds": rounds, "history": history, "claude_review": None}
    (out / "status.json").write_text(json.dumps(status, ensure_ascii=False, indent=1))
    if ok:
        st["next_ep"], st["next_video"] = ep + 1, n + 1
        st["used_topics"].append(s["topic"])
    st["videos"][f"v{n}"] = {"ep": ep, "district": district, "stage": status["stage"], "title": s["title"]}
    STATE_F.write_text(json.dumps(st, ensure_ascii=False, indent=2))
    log("DONE" if ok else "FAILED checks after max rounds (kept for Claude to fix)", out)
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
