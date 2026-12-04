# People

Same skeleton in 2D and 3D: black skin (#0F0F13), white eyes with pupils, brows and mouth, colored clothes. People differ by
body, clothes, hair, headwear and accessories, never by drawing style.

## Body types
| type | aliases | notes |
|---|---|---|
| `man` | `pria`, `cowok`, `bapak`, `ayah`, `dad`, `male` | adult male, tallest |
| `woman` | `wanita`, `cewek`, `ibu`, `mom`, `female` | slimmer shoulders, wider hips, lashes |
| `teen_m` | `remaja_cowok`, `remaja_laki`, `abg_cowok`, `teen_boy` | between child and adult, slightly bigger head |
| `teen_f` | `remaja_cewek`, `remaja_perempuan`, `abg_cewek`, `teen_girl` | between child and adult, female shape, lashes |
| `boy` | `anak_cowok`, `anak_laki` | big head, short legs and arms |
| `girl` | `anak_cewek`, `anak_perempuan` | child proportions, lashes |
| `elder_m` | `kakek`, `grandpa` | stooped, gray hair |
| `elder_f` | `nenek`, `grandma` | stooped, gray bun |

Height order: child < teen < adult. `build`: slim, avg, stocky. `scale`: .94 to 1.06.

## Clothes, hair, accessories
- `top: { style, color, accent }`: `tee`, `long`, `hoodie`, `dress` (covers the skirt too). `accent`: stripe color.
- `bottom: { style, color }`: `pants`, `shorts`, `skirt`, `longskirt` (to the ankles). `shoes: { color }`.
- `hair: { style, color }`: `short`, `crop`, `long`, `ponytail`, `bun`, `afro`, `elder`, `none`.
- `head`: one of `none`, `cap`, `beanie`, `peci`, `hijab` (or `{ style, color }`). One headwear per person.
- `acc`: `glasses`, `backpack`, `bag`, `scarf`, `tie`, `cane` (or `{ name, color }`). Glasses are rare: at most one person per
  video, and only when the story needs it (a professor, a grandparent who reads). The frame color is picked per person, or
  `{ name: 'glasses', color }`.
- `z`: 0 front, 1 to 4 further back (smaller and higher automatically).
- `role`: `main`, `family`, `support`, `npc`. Used only for women and girls without `head` (see Hijab).

```js
{ id: 'nenek', type: 'elder_f', role: 'family', top: { style: 'dress', color: '#B8A1E3' }, acc: ['cane'] }
{ id: 'adit', type: 'boy', top: { style: 'hoodie', color: '#F4A261' }, bottom: { style: 'shorts', color: '#355C9A' }, head: 'cap', acc: ['backpack'] }
{ id: 'rani', type: 'teen_f', top: { style: 'tee', color: '#4EA8DE' }, bottom: { style: 'pants', color: '#8C4A3A' }, hair: { style: 'ponytail', color: '#C98A3A' }, head: 'none' }
```

## Hijab
Applies to `girl`, `teen_f`, `woman`, `elder_f`. With hijab: `head: 'hijab'`. Without: `head: 'none'` or other headwear.

Which characters wear it, in priority order:
1. **User order.** "Tanpa hijab": nobody, main character and family included. "Semuanya hijab": every woman and girl, extras
   included. An order about one character changes only that character.
2. **Story premise.** "What if semua orang di bumi beragama Islam": every woman wears one, except characters the story portrays
   as sinners. "What if manusia tanpa agama": nobody. Other premises: follow the story's logic.
3. **Defaults** (no order, premise says nothing):
   - female main character: hijab
   - female family of the main character (ibu, nenek, kakak, adik, and others), for a female or male main character: hijab
   - female supporting characters outside the family (teman, guru, tetangga, and others): 50%, per character
   - female extras (figuran, passers-by, crowds): mixed, 50%

Orders and premises apply to the current video only.

In `scene.js`:
- Rule 1 or 2 decides: write `head: 'hijab'` or `head: 'none'` on every woman and girl, and `hijab: 1` or `hijab: 0` in
  `autoCast`.
- Defaults: give each woman and girl a `role` and leave `head` out. `main` and `family` get a hijab; `support` and `npc` get
  one with 50% chance, fixed per `id`. Or write `head` yourself.
- `Andara.autoCast(n, seed, { hijab })`: chance from 0 to 1 for every female, default .5. `hijab: 1` all, `hijab: 0` none.

What the engine does with a hijab:
- Hair is hidden; the hijab is the only headwear (no cap or beanie on top).
- Long sleeves, also on a dress. Legs covered: `tee` becomes `long`, `shorts` becomes `pants` (full length), `skirt` becomes
  `longskirt`, a `dress` reaches the ankles. Long skirts follow the legs when walking and running.
- Color: `{ style: 'hijab', color }`, or leave it out and a color that matches the clothes is picked per person.
- Cloth size follows the body. The face, glasses, backpack, bag and cane stay visible.

## Casting
1. Any two people differ in at least three of: type, top, bottom, hair, headwear, accessory.
2. No shared top color on screen. Use `Andara.COLORS` and `Andara.BOTTOMS`; no near-black clothes.
3. Hair in mid or light tones (`Andara.HAIR_YOUNG`, `Andara.HAIR_ELDER`), never black.
4. A new story gets a new cast and palette. Hijab colors differ between characters.
5. Crowds: `Andara.autoCast(n, seed, { types, z: [1,2,3], prefix: 'x', hijab: .5 })`, new seed per video. Default types: all
   eight.
6. One recognizable detail per main character (scarf, cap, bag, hijab color).

## Actions (`act`)
`idle`, `walk` and `run` (give `x` and `to`), `wave`, `talk`, `point` (`angle`: 0 down, 90 sideways, 180 up), `cheer`, `shield`
(arm over the eyes), `think`. Walk and run turn the body to profile while the face stays at three-quarter so it remains readable; the others face the
viewer unless `turn: 1`.
A key without `x` starts where the person is at that moment, also when it cuts a walk or run short.
Not available: sitting, lying down, carrying, hugging. Use the closest action and tell the user.

## Moods (`mood`)
`calm`, `happy`, `laugh`, `humor`, `sad`, `angry`, `surprise`, `alert`, `fear`, `shock`, `grim`, `deadpan`, `tired`,
`'beats'`. `humor`: amused grin with lifted brows, for comedy beats.
`look: [lx, ly]` (-1 to 1) aims the pupils.
