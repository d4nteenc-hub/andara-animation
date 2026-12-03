import argparse
import re
import sys

ap = argparse.ArgumentParser(description="Measure a narration script: characters (tags and spaces included), spoken characters, words, estimated minutes.")
ap.add_argument("script")
ap.add_argument("--minutes", type=float, default=0, help="target length in minutes (ok within +-10%%)")
ap.add_argument("--limit", type=int, default=0, help="character limit, tags included (10000 = free ElevenLabs). 0 = no limit")
ap.add_argument("--cpm", type=float, default=950, help="spoken characters per minute, spaces included")
ap.add_argument("--plain-out", default=None, help="write the text without [tags] to this file")
a = ap.parse_args()

text = open(a.script, encoding="utf-8").read().strip()
tags = re.findall(r"\[[^\]]*\]", text)
plain = re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", " ", text)).strip()
total = len(text)
minutes = len(plain) / a.cpm
breaks = text.count("\n")
ok = True

print(f"characters, tags and spaces included: {total}")
print(f"spoken characters, no tags: {len(plain)}")
print(f"tags: {len(tags)}")
print(f"words: {len(plain.split())}")
print(f"estimated length: {minutes:.1f} min ({a.cpm:.0f} spoken characters per minute)")

if a.minutes:
    lo, hi = a.minutes * .9, a.minutes * 1.1
    if minutes < lo:
        ok = False
        print(f"target {a.minutes:g} min: TOO SHORT, add about {int((a.minutes - minutes) * a.cpm)} spoken characters")
    elif minutes > hi:
        ok = False
        print(f"target {a.minutes:g} min: TOO LONG, cut about {int((minutes - a.minutes) * a.cpm)} spoken characters")
    else:
        print(f"target {a.minutes:g} min: OK")

if a.limit:
    if total > a.limit:
        ok = False
        print(f"limit {a.limit}: OVER by {total - a.limit} characters")
    else:
        print(f"limit {a.limit}: OK, {a.limit - total} characters left")

if breaks:
    ok = False
    print(f"line breaks: {breaks} found, the script must be one continuous block")

if a.plain_out:
    open(a.plain_out, "w", encoding="utf-8").write(plain + "\n")
    print("plain copy written:", a.plain_out)

sys.exit(0 if ok else 1)
