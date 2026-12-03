# Script first (mandatory first step)

The voice-over script comes before everything else, because the audio decides the timing of every action in the animation.

## Genre and tone come from the user
Use the genre, mood and style the user asked for (comedy, drama, what-if, daily life, educational, horror-lite, anything). If they gave
none, use warm, clear storytelling. Do not impose a tone of your own. Keep it kid-safe (no gore, no graphic harm).

## Narrator style
The narrator tells the story and also speaks for the characters ("terus dia bilang: ..." with a changed delivery). Characters do not get
full dialogue lines of their own and the animation has no lip-sync, so keep character lines short and inside the narration.

## Shape and length
Hook, setup, development, turning point, ending (adapt to the genre). Default about 60-90 seconds, roughly 2.5 words per second,
unless the user gives a length. Write numbers and abbreviations the way they should be spoken.

## Format (the user's explicit wishes)
- **No gaps in the text**: one continuous block. No blank lines, no line breaks, no bullets, no headings inside the script.
  Sentences are separated by a single space only.
- No "[pause]"-style tags and no "..." filler to fake gaps.
- Show the script in one fenced code block so it is easy to copy on a phone.

## Two versions, the user picks one
Write the story once, then give only the chosen version.

**ElevenLabs version** (Eleven v3 / v4 read bracketed audio tags as acting directions, not as words):
- Put tags inline at the start of the sentence or phrase they affect, in English even if the story is Indonesian.
- Use them sparingly: roughly one tag per one to three sentences, never more than two stacked.
- Documented tags: emotions [calm] [nervous] [worried] [excited] [frustrated] [sorrowful] [curious] [crying]; delivery [whispers] [shouts];
  reactions [sighs] [gasps] [gulps] [laughs] [clears throat]; cognitive [hesitates] [stammers] [resigned tone]; sound effects [explosion]
  [gunshot] [clapping]. Tags are free-form natural language, so close variants can work too; stick to this list when unsure.
  v3/v4 do not support SSML.
- Match tags to the story's emotional arc. Tags change the audio length, so timing is always read from the real audio later.

**Plain version**: the same words with no tags. Emotion comes from punctuation and word choice.

## After the script
Keep `script_plain.txt` (the same text without any [tags]) in the working folder; `audio_timing.py --script` uses it to time each
sentence. Ask the user to send the audio file (mp3, wav or m4a). Do not build anything until the audio arrives.
