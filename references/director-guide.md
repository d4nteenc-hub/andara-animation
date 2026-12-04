# Director guide: scene.js

Keep the template's shape: `window.SCENE = { ... }; Andara.start(SCENE);`.

## Fields
- `duration`, `beats`: written by `audio_timing.py --inject`, which looks for the first `duration:` and `beats: [...]`. Leave
  them as they are.
- `beats`: `[{ t, mood, i }]`, the global mood. People with `mood: 'beats'` follow it; shake and fx use `i` (0 to 1).
- `env`: `{ type, tod, seed, clouds, ash, light }`. `tod`: `dusk`, `day`, `night`, `overcast` (sky is locked per tod).
  `type`: `city` or `studio` (plain). `ash: true`: falling ash. `light: { kind: 'sun' | 'moon' | 'none', x, y }` (optional).
  `seed`: changes the city.
- `fx`: `{ shake, vignette, meteor }`. `meteor: { x: .2, y: .19 }`: glowing threat in the sky, in screen fractions.
- `camera`: `{ push, keys, shake }`. `keys: [{ t, x, zoom }]`, `x` 0 to 1, `zoom` 1 or more. `push`: slow zoom over the video
  (.03 to .06). `shake`: multiplier. Sideways movement needs a zoom above 1; `x` ranges from
  `.5 / zoom` to `1 - .5 / zoom`.
- `cast`: people, see `characters.md`.
- `tracks`: per person id, keys `{ t, act, mood, x, to, dur, face, turn, angle, look, seat, item, with }`. Actions and moods: `characters.md`.
  `x`, `to`: 0 left to 1 right. `face`: 1 right, -1 left (walking sets it).

## Timing from the audio
`timing.json` has `sentences: [{ text, start, end }]`. Put keys where the narrator says things.
- `talk` from the start of the sentence the narrator voices for that person, then back to `idle` or another action.
- Reactions on the sentence that causes them (`alert`, `surprise`, `fear`, with `look` toward the cause).
- `walk` with `x` and `to`; speed is automatic, or set `dur` to arrive at a sentence end. A later key without `x` continues
  from where the person is, even mid-walk.
- Moods match the story and the genre.

## Composition
- Main characters at `z: 0`, x between .12 and .88; background people at `z: 1-3`. Keep the speaker's face visible.
- `camera.keys` toward the person who matters, for example `{ t, x: .3, zoom: 1.25 }` (at zoom 1.25, `x` reaches .4 to .6).
- `tod` fits the story: `night` for night, `day` for morning, `dusk` for drama.
- Unique `id`s; every track refers to an existing id.

## Long videos (5 minutes and more)
One environment per video, so movement carries it: a key on almost every sentence, a camera key every 10 to 20 seconds,
changing focus between people, people walking across, moods following the story. Write a long `scene.js` in parts if needed and
run `node --check scene.js`.
