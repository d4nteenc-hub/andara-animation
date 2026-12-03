---
name: andara-animation
description: Make narrated animated stories in the fixed Andara style (black-skinned stickman people in varied clothes, cinematic gradient skies, layered cities) in 2D and in 3D at the same quality, built from JavaScript. The flow is always script first, then the user's audio, then an automatic build and render that delivers an MP4 plus a JS file. Works for any genre (comedy, drama, what-if, daily life, education), the genre comes from the user's prompt. Use this whenever the user wants an animation, animasi, stickman video, story video, 2D or 3D scene, a video made from code, a narration script or naskah suara (plain or ElevenLabs with tags), or wants to turn a voice-over audio into an animated video, even if they do not name the skill.
---

# Andara Animation

Andara is an animation **style and toolkit**, not a genre. The user decides the story and genre in the prompt (comedy, drama,
what-if, anything). This skill guarantees that every video, on every account, looks the same: the same drawing style, the same
people system, the same skies, in 2D and 3D alike. The final output is always **two files: an MP4 and a JS file**.

The user usually writes casual Indonesian on a phone. Reply in their language, short, no process narration.

## The flow (follow it in this order)

### 1. Script first (mandatory, nothing is built yet)
Read `references/script-writing.md`. From the user's idea write the narration script for the voice-over, in the genre and tone the
user asked for. Then ask with one `ask_user_input_v0` card (skip what the user already answered):
- Script version: **ElevenLabs (with audio tags)** or **plain (no tags)**
- Dimension: **2D**, **3D**, or **both**
- Format: **16:9** or **9:16 (vertical)**

Show only the chosen script, in one code block, as one continuous block of text with no gaps (no blank lines, no line breaks).
Keep a plain copy (`script_plain.txt`) for timing. End by asking the user to send the audio file (mp3, wav, m4a).
Claude cannot call ElevenLabs; the user makes the voice.

### 2. The user sends the audio
The user may add instructions (changes to the story, look, people, extra scenes). Apply them.
**If the user says to discuss first, discuss first and do not build any file until they say go.**
Otherwise, as soon as the audio is in, go straight to step 3 without more questions.

### 3. Build and render immediately
Follow `references/build-and-render.md`: create the project (`scripts/new_project.py`), read the audio timing
(`scripts/audio_timing.py`), write the director file `scene.js` (`references/director-guide.md`), look at test frames, render the
full video, bundle the JS.

### 4. Deliver exactly two files
`present_files` with the **MP4** first and the **JS** (`animation.js`) second. For "both" dimensions send one pair per dimension,
named clearly (`<name>-2d.mp4`, `<name>-2d.js`, `<name>-3d.mp4`, `<name>-3d.js`). One short message, no long postamble.

## Locked style (this is what keeps every account identical)
Edit only `scene.js`. **Never edit `engine.js`, `render2d.js` or `render3d.js`** unless the user explicitly asks to change the
style itself, and then say so.
- **People**: black skin always, white face features, colored clothes. Every person in a video must look different (type, top and
  bottom colors, hair, headwear, accessories). Six body types: man, woman, boy, girl, elder man, elder woman.
  Read `references/characters.md`.
- **Sky**: one locked look per time of day (dusk, day, night, overcast): smooth multi-stop gradient, streak clouds, glow, stars,
  layered hazy city, vignette. Never improvise a different sky, never use flat color bands. Read `references/style-guide.md`.
- **2D and 3D are equally good.** They differ only in dimension. If one looks richer than the other, fix it before delivering.
- No gore, safe for kids. No lip-sync (the narrator voices characters; mouths only show emotion).

## Files
- `references/script-writing.md`: script rules, ElevenLabs tags vs plain, no-gap format.
- `references/characters.md`: body types, casting rules, clothing/hair/accessory options, actions, moods.
- `references/style-guide.md`: what is locked, skies, city, parity checklist.
- `references/director-guide.md`: how to write scene.js and place actions on the narration timeline.
- `references/build-and-render.md`: exact commands, background rendering, delivery, troubleshooting.
- `assets/engine/`: locked engine and the two renderers. `assets/project/scene.js`: director template.
  `assets/three.r128.min.js`: bundled three.js (MIT).
- `scripts/`: `new_project.py`, `audio_timing.py`, `render_video.py`, `bundle.py`.

## Environment notes
Rendering needs playwright chromium and ffmpeg, both present in Claude's computer. Network is limited (npm, pip, GitHub), which is why
three.js is bundled. The machine has one CPU, so renders take real time: estimate from a short test and tell the user roughly how long.
