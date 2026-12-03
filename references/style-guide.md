# Style guide (what is locked)

The look is fixed in `assets/engine/`. This guide tells you what that look is, so you can judge results and describe them, and so you
never reinvent them.

## Locked
- **People**: see `characters.md`. Black skin, white face, colored clothes, slim stickman proportions, no kawaii or chubby shapes, no gore.
- **Sky (one look per time of day, defined in `Andara.TOD`)**: a smooth gradient with many stops, long streak clouds with a thin warm
  underline, one light source (sun, moon or a threat) with a soft glow, stars when dark, a layered city with haze between layers, and a
  vignette. Never flat bands, never a hand-drawn different sky.
  - `dusk`: deep navy to violet to rose to orange horizon.
  - `day`: blue to pale blue with bright white streaks.
  - `night`: near-black navy with a blue moon glow and a soft halo behind people so black skin stays readable.
  - `overcast`: soft gray, no sun.
- **City**: three procedural layers (far hazy, mid, near with lit windows), a low corridor in the middle, street with a dashed lane line.
- **Motion**: everything is a function of time `t` (breathing, trembling, camera shake, drifting clouds, ash). No random motion at render time.
- **Camera**: slow push-in over the video, shake only when the global intensity is high.

## Parity (2D and 3D are equally good)
2D is flat shapes with gradients and no fake depth. 3D has real volume, toon shading and a camera with depth. Both read the same spec,
the same skeleton, the same palettes and the same timeline, so the same `scene.js` works in both. Before delivering, compare one frame of
each: same sky mood, same city density, same people, same readability. If one is weaker, fix that renderer, not the story.

## Free (you decide per video, in scene.js only)
Cast, outfits, actions, moods, timing, positions, camera keys, time of day, `env.type` (`city` or `studio`), light position, ash, a meteor
or other glowing threat, depth rows, and the story itself.

## Extending the style
If a story needs something the engine cannot draw (an interior room, sitting people, a vehicle), do not improvise inside scene.js.
Tell the user, offer the closest supported alternative, and only extend the renderers when the user agrees. Any extension must follow the
rules above and be added to both 2D and 3D.
