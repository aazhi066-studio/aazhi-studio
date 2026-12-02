"""Bot-mode visuals: the AI picks a scene + short on-screen words per line from a FIXED menu, code validates it,
and bot/shotkit/auto_shots.js draws it. Used only when Claude has not drawn the episode in time.

    python bot/auto_visuals.py studio/v37-final
"""
import json, shutil, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import llm  # noqa: E402

BOT = Path(__file__).resolve().parent
SCENES = ["hook", "figure", "march", "sea", "fort", "year", "crowd", "question", "place", "end"]
PALETTES = ["sunset", "day", "blood", "dusk", "dawn", "night"]
HATS = ["none", "crown", "turban", "tricorn", "cap"]
POSES = ["stand", "march", "kneel", "point", "raise"]
COLS = ["ink", "crimson", "navy", "orange", "gold", "laterite"]
PROPS = ["person", "fort", "ship", "cannon", "palm", "crowd"]


def pick(v, allowed, default):
    return v if v in allowed else default


CYCLE = [("figure", "sunset"), ("march", "day"), ("crowd", "dusk"), ("place", "dawn"), ("fort", "dusk"), ("sea", "sunset"), ("figure", "blood")]


def default_shot(i, text, caps):
    """No-AI fallback: pick a scene from the words of the line so the film still varies."""
    import re
    t = text.lower()
    hi = [w.strip(" |?.,").upper() for w in re.findall(r"\*([^|*]+)", caps)][:2]
    yr = re.search(r"\b(1\d{3}|[1-9]\d{2})\b", text)
    if "?" in text:
        return {"scene": "question", "palette": "night", "words": hi}
    if yr and len(text.split()) <= 9:
        return {"scene": "year", "palette": "dawn", "words": [yr.group(1)] + hi[:1]}
    for keys, scene, pal in [(("sea", "ship", "port", "sail", "fleet"), "sea", "sunset"), (("fort", "siege", "gun", "cannon", "attack"), "fort", "dusk"),
                             (("army", "soldier", "march", "troops", "war"), "march", "day"), (("people", "crowd", "funeral", "villag"), "crowd", "dusk"),
                             (("king", "queen", "raja", "chief"), "figure", "sunset")]:
        if any(k in t for k in keys):
            return {"scene": scene, "palette": pal, "words": hi, "hat": "crown" if scene == "figure" else "none"}
    sc, pal = CYCLE[i % len(CYCLE)]
    return {"scene": sc, "palette": pal, "words": hi, "pose": ["stand", "point", "raise", "march"][i % 4], "count": 1 + i % 3}


def clean(plan, n_lines, script_lines=None):
    out = []
    for i in range(n_lines):
        ln = plan["lines"][i] if i < len(plan.get("lines", [])) else {}
        given = ln.get("shots") or []
        if not given and script_lines:
            given = [default_shot(i, script_lines[i]["text"], script_lines[i].get("caps", ""))]
        shots = []
        for s in (given or [{}])[:2]:
            scene = pick(s.get("scene"), SCENES, "place")
            if i == 0:
                scene = "hook"
            if i == n_lines - 1:
                scene = "end"
            words = [str(w).upper()[:24] for w in (s.get("words") or [])][:2]
            shots.append({"scene": scene, "palette": pick(s.get("palette"), PALETTES, "sunset"), "words": words,
                          "hat": pick(s.get("hat"), HATS, "none"), "pose": pick(s.get("pose"), POSES, "stand"),
                          "col": pick(s.get("col"), COLS, "ink"), "prop": pick(s.get("prop"), PROPS, "person"),
                          "count": max(1, min(5, int(s.get("count") or 1))), "spear": bool(s.get("spear")), "gun": bool(s.get("gun"))})
        out.append({"shots": shots})
    return out


def main(folder):
    f = Path(folder)
    script = json.loads((f / "script.json").read_text())
    status = json.loads((f / "status.json").read_text())
    plan_in = json.loads((f / "plan.json").read_text()) if (f / "plan.json").exists() else {}
    lines = [l["text"] for l in script["lines"]]
    menu = f"""scenes: {SCENES} (line 0 is always "hook", the last line is always "end"; lines 1 and the second-last are map shots, give them any scene)
scene meanings: hook = big claim word + burst; figure = 1-5 faceless people in a landscape; march = soldiers marching with an arrow;
 sea = ships on the sea; fort = fort under cannon fire; year = one huge year/number; crowd = many small people;
 question = huge ? with two opposing tags; place = landscape with a prop; end = night card with the viewer question.
palettes: {PALETTES}; hats: {HATS}; poses: {POSES}; col (main figure colour): {COLS}; prop: {PROPS}
words: 1-2 SHORT UPPERCASE on-screen tags per shot (max 24 characters each), taken from the line (names, years, key verbs).
People must stay faceless silhouettes; never put real quote text on screen."""
    msg = [{"role": "user", "content": f"""Plan the visuals of this vertical history short, one entry per spoken line, in order.
Visual device of the episode: {plan_in.get('visual_device', '')}
{menu}
Vary scenes and palettes; no two neighbouring lines with the same scene. Long lines may have 2 shots.
LINES:
""" + "\n".join(f"{i}: {t}" for i, t in enumerate(lines)) + """
Reply JSON: {"lines": [{"shots": [{"scene": "...", "palette": "...", "words": ["..."], "hat": "...", "pose": "...", "col": "...", "prop": "...", "count": 1}]}]}"""}]
    try:
        text, used = llm.chat("helper", msg, json_mode=True, temperature=0.6)
        plan = llm.parse_json(text)
    except Exception as e:  # noqa: BLE001 - even with no AI at all, a plain plan still renders
        print("[auto] AI plan failed, using plain plan:", e)
        plan, used = {"lines": []}, "none"
    cleaned = clean(plan, len(lines), script["lines"])
    src = f / "src"
    src.mkdir(exist_ok=True)
    (src / "auto_plan.js").write_text("export const PLAN = " + json.dumps({"ep": status["ep"], "lines": cleaned}, ensure_ascii=False, indent=1) + ";\n")
    shutil.copy2(BOT / "shotkit/auto_shots.js", src / "auto_shots.js")
    (src / "shots.js").write_text("// bot-mode visuals (Claude did not draw this episode in time)\nexport { buildShots } from './auto_shots.js';\n")
    status["visuals"] = f"bot ({used})"
    (f / "status.json").write_text(json.dumps(status, ensure_ascii=False, indent=1))
    print("[auto] plan written by", used)


if __name__ == "__main__":
    main(sys.argv[1])
