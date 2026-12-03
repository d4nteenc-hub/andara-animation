# Script

The audio decides the timing of every action, so the script comes first.

## Story and tone
Use the user's story and genre with the mood they asked for. "Terserah kamu": pick a story that fits the genre. Kid-safe.

The narrator tells the story and speaks for the characters ("terus dia bilang: ..." with a changed delivery). No lip-sync, so
character lines stay short and inside the narration.

Shape: hook, setup, development, turning point, ending. Write numbers and abbreviations as they are spoken.
5 minutes and more: several episodes, each with its own hook and turning point, plus one arc across the whole video. More
characters, twists and callbacks, no repetition or filler.

## Length
About 950 spoken characters per minute (spaces included, tags excluded).

| Durasi | `--minutes` | Spoken characters | Free ElevenLabs (10,000) |
|---|---|---|---|
| Pendek | 1.5 | about 1,400 | fits |
| Sedang | 5 | about 4,750 | fits |
| Panjang | 10 | about 9,000–9,500 | fits, total with tags 9,000–9,900 |
| Sangat panjang | 20 | about 19,000 | no: TTS lain or two parts |
| N menit | N | N × 950 | if the total stays under the limit |

```bash
python3 $S/scripts/script_check.py script.txt --minutes 10 --limit 10000 --plain-out script_plain.txt
```
`--limit` only for ElevenLabs. The check fails on a length off by more than 10%, a total over the limit, or line breaks.
`--plain-out` writes `script_plain.txt` (no tags) for `audio_timing.py`.
Two parts: two code blocks, each checked on its own, split at a natural break.

## Format
One continuous block: no blank lines, line breaks, bullets or headings, sentences separated by one space. No "[pause]" tags and
no "..." filler. Shown in one code block.

## Voice versions
**ElevenLabs + tag**: Eleven v3/v4 read bracketed tags as acting directions; they cost characters.
- Tags in English, at the start of the phrase they affect, about one per one to three sentences, at most two stacked.
- Tags: [calm] [nervous] [worried] [excited] [frustrated] [sorrowful] [curious] [crying] [whispers] [shouts] [sighs] [gasps]
  [gulps] [laughs] [clears throat] [hesitates] [stammers] [resigned tone] [explosion] [gunshot] [clapping]. Close variants
  work too. No SSML.

**ElevenLabs tanpa tag** and **TTS lain tanpa tag**: no tags; emotion comes from punctuation and word choice.
