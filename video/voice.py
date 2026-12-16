"""Spoken narration for the videos: one audio file per subtitle line, made once and kept in media/voice/.

Which voice, set in the repo's .env (never committed):
    VOICE=openai                 (default) OpenAI text-to-speech, using OPENAI_API_KEY, the key the fox already uses
    VOICE=elevenlabs             ElevenLabs, using ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID (for example a clone of
                                 the owner's own voice)
The files are named by a hash of the voice and the words, so changing either makes a new file and nothing else is redone.
Keys are read here and sent only to the provider; they are never printed.
"""
import hashlib
import json
import urllib.request
from pathlib import Path
import av

HERE = Path(__file__).parent
CACHE = HERE / "media" / "voice"
STYLE = ("Speak like a calm, friendly tutor explaining a math idea to a high school student. Natural pace, "
         "warm and clear, with short pauses between sentences. Not excited, not like an ad.")


def _env():
    out = {}
    p = HERE.parent / ".env"
    if p.exists():
        for line in p.read_text(encoding="utf8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip().strip('"').strip("'")
    return out


ENV = _env()
PROVIDER = ENV.get("VOICE", "openai").lower()
SETTINGS = {
    "openai": {"model": "gpt-4o-mini-tts", "voice": "coral"},
    "elevenlabs": {"model": "eleven_multilingual_v2", "voice": ENV.get("ELEVENLABS_VOICE_ID", "")},
}[PROVIDER]


def _post(url, headers, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", **headers})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def _speak(text):
    if PROVIDER == "openai":
        key = ENV.get("OPENAI_API_KEY")
        assert key, "No OPENAI_API_KEY in .env"
        return _post("https://api.openai.com/v1/audio/speech", {"Authorization": f"Bearer {key}"},
                     {"model": SETTINGS["model"], "voice": SETTINGS["voice"], "input": text, "instructions": STYLE, "response_format": "mp3"})
    key = ENV.get("ELEVENLABS_API_KEY")
    assert key and SETTINGS["voice"], "Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env"
    return _post(f"https://api.elevenlabs.io/v1/text-to-speech/{SETTINGS['voice']}?output_format=mp3_44100_128", {"xi-api-key": key},
                 {"text": text, "model_id": SETTINGS["model"]})


def line(text):
    """The audio file for one line, made if it doesn't exist yet. Returns (path, seconds)."""
    tag = json.dumps([PROVIDER, SETTINGS, STYLE if PROVIDER == "openai" else "", text])
    path = CACHE / (hashlib.sha1(tag.encode()).hexdigest()[:16] + ".mp3")
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_bytes(_speak(text))
    with av.open(str(path)) as c:
        secs = float(c.duration) / av.time_base
    return path, secs
