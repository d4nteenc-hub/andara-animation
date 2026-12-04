---
name: andara-animation
description: Make narrated animated stories in the fixed Andara style (black-skinned stickman people in varied clothes, cinematic gradient skies, layered cities) in 2D and 3D, built from JavaScript. Flow - questions (story, genre, voice, 2D/3D, format, duration), script, the user's audio, then build and render to an MP4 plus a JS file. Any genre. Use this whenever the user wants an animation, animasi, stickman video, story video, 2D or 3D scene, a video made from code, a narration script or naskah suara, or wants to turn a voice-over into an animated video, even if they do not name the skill.
---

# Andara Animation

Andara is a fixed animation style, not a genre: the same drawing style, people and skies in every video, 2D and 3D alike.
The story and genre come from the user. The output is always two files: an MP4 and a JS file.

The user writes casual Indonesian, often on a phone. Reply in their language, short.

## Flow

### 1. Questions
One `ask_user_input_v0` card with these questions, in this order. Skip what the user already answered.
- **Ceritanya tentang apa?** Kasih 3 ide dulu / Terserah kamu (or the user types the story)
- **Genre**: Komedi / Drama / What-if / Edukasi
- **Suara pakai apa?** ElevenLabs + tag / ElevenLabs tanpa tag / TTS lain tanpa tag (gratis tanpa batas)
- **Dimensi**: 2D / 3D / 2D dan 3D
- **Format**: 16:9 / 9:16
- **Durasi**: Pendek (±1–2 menit) / Sedang (±5 menit) / Panjang (±10 menit) / Sangat panjang (±20 menit)

Typed answers (own story, other genre, "7 menit", remaining credits) are used as given. If the card cannot hold six questions,
put the rest as short text lines in the same message.

**Character limit**: ElevenLabs (with or without tags) 10,000 characters including spaces and tags, or the number the user
gives. TTS lain: no limit.

### 2. Before the script
- Story typed: use it. "Kasih 3 ide dulu": give three numbered ideas in the genre, one or two lines each, and wait for the
  pick. "Terserah kamu": choose the story yourself. Story or genre still unknown: ask in one short line and wait.
- After the answers (also after the user picks an idea or says "terserah kamu"): summarize the user's choices in a few short
  lines, then STOP and wait. Do not write the script yet and do not guess answers that are still empty.
- The script is written only after an order to make it ("langsung buatin", "gas", "bikin aja"). Then write now, no more
  questions. Fill gaps from what the user said (9:16 for TikTok, Reels, Shorts), otherwise ElevenLabs + tag, 2D, 16:9,
  ±10 menit. Name these choices in one line under the script.
- If the order is already in the first message, skip the summary and write right away.
- "Diskusi dulu" at any stage: talk only, create no file of any kind until the user says go.
- Length over the limit (ElevenLabs ±20 menit needs about 19,000 characters): say so in one line and offer TTS lain, two parts
  of at most 10,000 each, or one script with more credits. After an order to just make it, write two parts.

### 3. Script
Follow `references/script-writing.md`. Write the chosen version, measure it with `scripts/script_check.py`, and send it only
when the check passes. One code block, one continuous block of text. Under it one line, for example
"±10 menit · 9.640 karakter (termasuk tag)". Then ask for the audio (mp3, wav, m4a); the user makes the voice.

### 4. Audio
Apply any extra instructions that come with it. If the user wants to discuss first ("diskusi dulu"), discuss and build nothing
until they say go. Otherwise start step 5 right away.

### 5. Build and render
Follow `references/build-and-render.md`: project, audio timing, `scene.js` (`references/director-guide.md`), test frames, time
estimate to the user, full render, bundle.

### 6. Deliver
`present_files`: the MP4 first, then the JS. For 2D and 3D: `<name>-2d.mp4`, `<name>-2d.js`, `<name>-3d.mp4`, `<name>-3d.js`.
One short message.

## No comments in code
Code files in this skill and code you write or deliver (`scene.js`, the bundled JS, any `.py`) have no comments or docstrings.
`bundle.py` strips comments from the delivered JS. Exception: the MIT license header in `assets/three.r128.min.js`, which is
never delivered.

## Locked style
Edit only `scene.js`. Edit `engine.js`, `render2d.js` or `render3d.js` only when the user asks to change the style itself.
- **People**: black skin, white face features, colored clothes, everyone looks different. Eight body types: man, woman,
  teen boy, teen girl, boy, girl, grandpa, grandma. See `references/characters.md`.
- **Sky**: one locked look per time of day. See `references/style-guide.md`.
- **2D and 3D equally good**: if one looks weaker, fix it before delivering.
- Kid-safe, no gore. No lip-sync: the narrator voices the characters.

## Hijab
Every female type (`girl`, `teen_f`, `woman`, `elder_f`) wears `head: 'hijab'` or not (`head: 'none'` or another headwear).
Decide it per video in this order:
1. **User order.** "Tanpa hijab": nobody wears one, main character and family included. "Semuanya hijab": every woman and girl
   wears one, extras included. An order about one character applies only to that character.
2. **Story premise.** Follow the logic of the world. "What if semua orang di bumi beragama Islam": every woman wears one,
   except characters the story portrays as sinners. "What if manusia tanpa agama": nobody wears one.
3. **Defaults.** Female main character: hijab. Female family of the main character (ibu, nenek, kakak, adik, and others),
   whether the main character is a girl or a boy: hijab. Female supporting characters outside the family (teman, guru,
   tetangga, and others): 50% chance, decided per character. Female extras and crowds: mixed, 50%.

Orders and premises apply to that video only. Details and fields (`role`, `autoCast` `hijab`) are in
`references/characters.md`.

## Files
- `references/`: `script-writing.md`, `characters.md`, `style-guide.md`, `director-guide.md`, `build-and-render.md`.
- `assets/engine/`: locked engine and renderers. `assets/project/scene.js`: template. `assets/three.r128.min.js`: three.js (MIT).
- `scripts/`: `script_check.py`, `new_project.py`, `audio_timing.py`, `render_video.py`, `bundle.py`.

Rendering needs playwright chromium and ffmpeg. three.js is bundled because the network is limited. One CPU, so renders take
real time.
