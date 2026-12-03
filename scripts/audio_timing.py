#!/usr/bin/env python3
"""Read the voice-over audio and put its timing into scene.js (duration + global mood beats) and into timing.json
(per-sentence start/end times, so character actions can be placed exactly where the narrator says them).

  python audio_timing.py narasi.mp3 --script script.txt --beats beats.json --inject PROJECT/scene.js --out PROJECT/timing.json

--script  the plain narration text (ElevenLabs [tags] are ignored). Sentences are spread over the spoken part in proportion
          to their length, then snapped to real pauses in the audio. Result: "sentences": [{text, start, end}].
--beats   optional global mood plan (see below). Without it a default 4-beat arc is used.

beats.json  = the story split into beats, in order. Each beat: {"mood": "...", "i": 0..1, "text": "narration words of that beat"}
  mood: calm | alert | fear | shock | grim | humor      i: overall intensity of the beat (0 quiet .. 1 climax)
Beat start times are spread over the spoken part in proportion to word count, then snapped to the nearest real pause
in the audio (within 1.2 s), so mood changes land on sentence boundaries.

Without --beats a default 4-beat arc (calm, alert, fear, shock) is used.
Prints the timing as JSON. With --inject it also rewrites CONFIG.duration and CONFIG.beats in scene.js.
"""
import argparse, json, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("--beats", default=None)
ap.add_argument("--inject", default=None, help="path to scene.js to update")
ap.add_argument("--tail", type=float, default=1.5, help="seconds of picture after the voice ends")
ap.add_argument("--script", default=None, help="plain narration text file, for per-sentence timing")
ap.add_argument("--out", default=None, help="write the timing JSON to this file")
ap.add_argument("--noise", default="-35dB")
ap.add_argument("--min-silence", type=float, default=0.25)
a = ap.parse_args()

dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio]).decode().strip())
log = subprocess.run(["ffmpeg", "-i", a.audio, "-af", f"silencedetect=noise={a.noise}:d={a.min_silence}", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = []
for i, s in enumerate(starts):
    e = ends[i] if i < len(ends) else dur
    sil.append((s, e))

speech_start, speech_end = 0.0, dur
if sil and sil[0][0] <= 0.05:
    speech_start = sil[0][1]
if sil and sil[-1][1] >= dur - 0.05 and sil[-1][0] > speech_start:
    speech_end = sil[-1][0]
inner = [(s + e) / 2 for s, e in sil if s > speech_start + 0.2 and e < speech_end - 0.2]

if a.beats:
    beats = json.load(open(a.beats, encoding="utf-8"))
else:
    beats = [{"mood": "calm", "i": .15, "words": 30}, {"mood": "alert", "i": .45, "words": 30},
             {"mood": "fear", "i": .8, "words": 30}, {"mood": "shock", "i": 1.0, "words": 20}]
w = [max(1, len(b["text"].split())) if "text" in b else b.get("words", 1) for b in beats]
tot = float(sum(w))
out, cum, last = [], 0.0, -9
for idx, b in enumerate(beats):
    if idx == 0:
        t = 0.0
    else:
        t = speech_start + (cum / tot) * (speech_end - speech_start)
        near = [m for m in inner if abs(m - t) <= 1.2]
        if near:
            t = min(near, key=lambda m: abs(m - t))
        t = max(t, last + 0.8)
    out.append({"t": round(t, 2), "mood": b["mood"], "i": b["i"]})
    last = t
    cum += w[idx]

sentences = []
if a.script:
    raw = re.sub(r"\[[^\]]*\]", " ", open(a.script, encoding="utf-8").read())
    sents = [x.strip() for x in re.split(r"(?<=[.!?\u2026])\s+", re.sub(r"\s+", " ", raw).strip()) if x.strip()]
    if sents:
        lens = [max(1, len(re.sub(r"\W", "", x))) for x in sents]
        tot_l = float(sum(lens)); span = speech_end - speech_start
        win = max(.7, .4 * span / len(sents)); used = set(); cum = 0.0; starts = [speech_start]
        for i in range(1, len(sents)):
            cum += lens[i - 1]
            t = speech_start + cum / tot_l * span
            near = [m for m in inner if abs(m - t) <= win and m not in used]
            if near:
                t = min(near, key=lambda m: abs(m - t)); used.add(t)
            starts.append(max(t, starts[-1] + .4))
        for i, x in enumerate(sents):
            e = starts[i + 1] if i + 1 < len(sents) else speech_end
            sentences.append({"i": i + 1, "text": x, "start": round(starts[i], 2), "end": round(e, 2)})

total = round(dur + a.tail, 2)
result = {"audio_duration": round(dur, 2), "video_duration": total, "speech": [round(speech_start, 2), round(speech_end, 2)],
          "pauses": [round(m, 2) for m in inner], "beats": out, "sentences": sentences}
print(json.dumps(result, indent=1, ensure_ascii=False))
if a.out:
    open(a.out, "w", encoding="utf-8").write(json.dumps(result, indent=1, ensure_ascii=False))

if a.inject:
    s = open(a.inject, encoding="utf-8").read()
    arr = "[\n" + ",\n".join("    { t: %s, mood: '%s', i: %s }" % (b["t"], b["mood"], b["i"]) for b in out) + "\n  ]"
    s, n1 = re.subn(r"/\*DUR\*/.*?/\*ENDDUR\*/", lambda m: f"/*DUR*/{total}/*ENDDUR*/", s, flags=re.S)
    s, n2 = re.subn(r"/\*BEATS\*/.*?/\*ENDBEATS\*/", lambda m: "/*BEATS*/" + arr + "/*ENDBEATS*/", s, flags=re.S)
    if not (n1 and n2):
        sys.exit("markers /*DUR*/ and /*BEATS*/ not found in " + a.inject)
    open(a.inject, "w", encoding="utf-8").write(s)
    print("injected into", a.inject, file=sys.stderr)
