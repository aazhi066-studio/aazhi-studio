"""Provider-agnostic chat client for the AAZHI bot.

Every provider here speaks the OpenAI Chat Completions format, so one function talks to all of them.
Keys come ONLY from environment variables (GitHub Actions secrets); nothing is ever printed or saved.

    from llm import chat
    text, used = chat("writer", messages, json_mode=True)

Roles and their fallback order live in bot/config.json ("llm"). If a provider has no key, errors, or hits a
limit, the next one is tried. The reviewer role never uses the same provider that wrote the draft.
"""
import json, os, time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent
CFG = json.loads((ROOT / "config.json").read_text())["llm"]

PROVIDERS = {
    # name: (base_url, env var for the key, env var that can override the model)
    "xai": ("https://api.x.ai/v1", "XAI_API_KEY", "XAI_MODEL"),
    "groq": ("https://api.groq.com/openai/v1", "GROQ_API_KEY", "GROQ_MODEL"),
    "mistral": ("https://api.mistral.ai/v1", "MISTRAL_API_KEY", "MISTRAL_MODEL"),
    "cerebras": ("https://api.cerebras.ai/v1", "CEREBRAS_API_KEY", "CEREBRAS_MODEL"),
    "openrouter": ("https://openrouter.ai/api/v1", "OPENROUTER_API_KEY", "OPENROUTER_MODEL"),
}


class AllProvidersFailed(RuntimeError):
    pass


def available():
    """Providers that have a key set (names only)."""
    return [p for p, (_, k, _) in PROVIDERS.items() if os.environ.get(k)]


def _model_for(p, sess, base, key):
    want = os.environ.get(PROVIDERS[p][2]) or CFG["models"].get(p)
    if want:
        return want
    # no model configured: ask the provider and take the first chat model it lists
    r = sess.get(f"{base}/models", headers={"Authorization": f"Bearer {key}"}, timeout=30)
    r.raise_for_status()
    ids = [m["id"] for m in r.json().get("data", [])]
    bad = ("image", "vision", "embed", "tts", "whisper", "audio", "guard", "mini", "fast", "imagine")
    good = [i for i in ids if not any(b in i.lower() for b in bad)] or ids
    if not good:
        raise RuntimeError("no models listed")
    return sorted(good, reverse=True)[0]  # newest-looking name first (grok-4 > grok-3 ...)


def _call(p, messages, json_mode, temperature, max_tokens):
    base, kvar, _ = PROVIDERS[p]
    key = os.environ.get(kvar)
    if not key:
        raise RuntimeError("no key")
    s = requests.Session()
    model = _model_for(p, s, base, key)
    body = {"model": model, "messages": messages, "temperature": temperature, "max_tokens": max_tokens}
    if json_mode:
        body["response_format"] = {"type": "json_object"}
    for attempt in range(3):
        r = s.post(f"{base}/chat/completions", headers={"Authorization": f"Bearer {key}"}, json=body, timeout=240)
        if r.status_code == 400 and json_mode and "response_format" in body:
            body.pop("response_format")  # some models reject json mode; the prompt still asks for JSON
            continue
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(8 * (attempt + 1))
            continue
        if r.status_code >= 400:
            # never echo the request (it holds the key header); the body is the provider's own error text
            raise RuntimeError(f"HTTP {r.status_code}: {r.text[:300]}")
        out = r.json()["choices"][0]["message"]["content"]
        if not out or not out.strip():
            raise RuntimeError("empty reply")
        return out, f"{p}:{model}"
    raise RuntimeError(f"gave up after retries (last HTTP {r.status_code})")


def chat(role, messages, json_mode=False, temperature=0.7, max_tokens=4096, avoid=None):
    """Try each provider configured for `role` in order. `avoid` = provider name to skip (e.g. the writer)."""
    errors = []
    for p in CFG["roles"][role]:
        if p == avoid or p not in PROVIDERS:
            continue
        try:
            text, used = _call(p, messages, json_mode, temperature, max_tokens)
            return text, used
        except Exception as e:  # noqa: BLE001 - every failure means "try the next one"
            errors.append(f"{p}: {e}")
    raise AllProvidersFailed("; ".join(errors) or f"no provider with a key for role {role}")


def parse_json(text):
    """Models sometimes wrap JSON in ``` fences or add a sentence; take the outermost {...}."""
    t = text.strip()
    if t.startswith("```"):
        t = t.split("\n", 1)[1].rsplit("```", 1)[0]
    i, j = t.find("{"), t.rfind("}")
    if i < 0 or j < 0:
        raise ValueError("no JSON object in reply")
    return json.loads(t[i : j + 1])


if __name__ == "__main__":
    # smoke test: python bot/llm.py  -> one tiny call per provider that has a key
    for p in available():
        try:
            print(p, "->", _call(p, [{"role": "user", "content": "Reply with the single word OK."}], False, 0, 5)[1], "OK")
        except Exception as e:  # noqa: BLE001
            print(p, "-> FAILED", e)
    if not available():
        print("no provider keys set")
