"""Whisper verification for story-video-studio test (Surabaya 1945).
Indonesian VO recorded by wowo. Uses multilingual 'base' model + language='id'
(the kit's voice.py uses whisper-base.en + language='en', English-only).
Decodes via ffmpeg to 16kHz mono first, then float32 array (never pass native
24kHz directly: faster-whisper assumes 16kHz for arrays and stretches timings 1.5x).
"""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

VO = "audio/vo_raw.wav"
OUT = "audio/whisper_vo.json"

raw = subprocess.check_output([
    "ffmpeg", "-v", "error", "-i", VO,
    "-ac", "1", "-ar", "16000", "-f", "s16le", "-",
])
audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
print(f"audio: {len(audio) / 16000:.2f} s at 16kHz", file=sys.stderr)

model = WhisperModel("base", device="cpu", compute_type="int8")
segments, info = model.transcribe(
    audio, language="id", word_timestamps=True, beam_size=1,
)
segs = []
words = []
for s in segments:
    seg = {"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()}
    seg["words"] = [
        {"w": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2)}
        for w in (s.words or [])
    ]
    words.extend(seg["words"])
    segs.append(seg)

data = {
    "language": info.language,
    "language_probability": round(info.language_probability, 3),
    "duration": round(len(audio) / 16000, 2),
    "segments": len(segs),
    "words": len(words),
    "first_word": words[0] if words else None,
    "last_word": words[-1] if words else None,
    "segments_detail": segs,
}
with open(OUT, "w") as f:
    json.dump(data, f, indent=1, ensure_ascii=False)
print(f"segments: {len(segs)}, words: {len(words)}")
print(f"first: {words[0] if words else None}")
print(f"last: {words[-1] if words else None}")
print(f"speech span: {words[0]['start'] if words else '?'} - {words[-1]['end'] if words else '?'}")
