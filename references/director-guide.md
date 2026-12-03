# Director guide: writing scene.js

`scene.js` is the only file you edit per video. Start from the template created by `new_project.py` and read its comments.

## Fill it from the audio
`timing.json` (from `audio_timing.py`) gives `sentences: [{ text, start, end }]`. Place track keys where the narrator says things.
- A person starts `talk` at the start of the sentence the narrator voices for them, then returns to `idle` (or another action) after it.
- Reactions go at the sentence that causes them (`alert`, `surprise`, `fear` with `look` toward the cause).
- Movement: `walk` with `x` and `to`; leave enough `dur` implicit (speed is automatic) or set `dur` to arrive exactly at a sentence end.
- Mood changes follow the emotional arc of the script. Humor and serious moments use different moods, never a mismatch (no cheerful faces
  in a disaster unless the story is deliberately dark comedy and the user asked for it).
- `duration` and `beats` are injected by `audio_timing.py`. Do not edit those two spots by hand.

## Composition
- Main characters at `z: 0`, spaced across x between .12 and .88; background people at `z: 1-3`. Keep the face of the speaker readable
  (not hidden behind another person).
- Use `camera.keys` to move toward the person who matters: `{ t, x: .3, zoom: 1.25 }`. Keep `push` small (.03-.06).
- Use `env.tod` to match the story (night scenes at `night`, morning at `day`, emotional or dramatic at `dusk`).
- A threat or glowing event: `fx.meteor` (position as fractions of the screen) with `fx.shake`; the global `beats.i` drives its intensity.

## Casting
Follow `characters.md`. For more than three people, mix hand-written main cast with `Andara.autoCast(n, seed, { z: [1,2,3] })` for the crowd.
Make sure `id`s are unique and every track key refers to an existing id.

## Check before the full render
Render a short test and look at frames: people distinct, nobody cut off, sky correct, the actions sit on the right words, no `PAGE ERROR`.
