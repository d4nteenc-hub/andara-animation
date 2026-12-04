# Style guide

## Locked
- **People**: see `characters.md`. Slim stickman proportions.
- **Sky** (`Andara.TOD`): smooth many-stop gradient, long streak clouds with a thin warm underline, one light source with a soft
  glow, stars when dark, layered city with haze, vignette.
  - `dusk`: navy to violet to rose to orange horizon.
  - `day`: blue to pale blue, bright white streaks.
  - `night`: near-black navy, blue moon glow, soft halo behind people so black skin stays readable.
  - `overcast`: soft gray, no sun.
- **City**: three layers (far hazy, mid, near with lit windows), low middle corridor, street with a dashed lane line.
- **Motion**: everything is a function of time `t`; nothing random at render time.
- **Camera**: slow push-in, shake only at high intensity.

## Beyond the engine
Interiors, vehicles and the like are not drawable yet. Tell the user and offer the closest option. Extend the renderers
only if the user agrees, in both 2D and 3D, following the rules above.
