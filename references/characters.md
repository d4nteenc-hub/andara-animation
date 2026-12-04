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

`build`: slim, avg, stocky. `scale`: .94 to 1.06.

## Clothes, hair, accessories
- `top: { style, color, accent }`: `tee`, `long`, `hoodie`, `dress` (covers the skirt too). `accent`: stripe color.
- `bottom: { style, color }`: `pants`, `shorts`, `skirt`, `longskirt` (to the ankles). `shoes: { color }`.
- `hair: { style, color }`: `short`, `crop`, `long`, `ponytail`, `bun`, `afro`, `elder`, `none`.
- `head`: one of `none`, `cap`, `beanie`, `peci`, `hijab` (or `{ style, color }`).
- `acc`: `glasses`, `backpack`, `bag`, `scarf`, `tie`, `cane` (or `{ name, color }`). Glasses: at most one person per video,
  only when the story needs them. Frame color: `{ name: 'glasses', color }`.
- `z`: 0 front, 1 to 4 further back (smaller and higher automatically).
- `role`: `main`, `family`, `support`, `npc`. Used only for women and girls without `head` (see Hijab).

```js
{ id: 'nenek', type: 'elder_f', role: 'family', top: { style: 'dress', color: '#B8A1E3' }, acc: ['cane'] }
{ id: 'adit', type: 'boy', top: { style: 'hoodie', color: '#F4A261' }, bottom: { style: 'shorts', color: '#355C9A' }, head: 'cap', acc: ['backpack'] }
{ id: 'rani', type: 'teen_f', top: { style: 'tee', color: '#4EA8DE' }, bottom: { style: 'pants', color: '#8C4A3A' }, hair: { style: 'ponytail', color: '#C98A3A' }, head: 'none' }
```

## Hijab
Female types only. Follow the user's request, then the story's world. Otherwise the main character and family wear it, others
are mixed. In `scene.js`, give a `role` and leave `head` out for this default; `head` and `autoCast` `hijab` (0 to 1) override it.

## Casting
1. Any two people differ in at least three of: type, top, bottom, hair, headwear, accessory.
2. A different top color for each person on screen (`Andara.COLORS`, `Andara.BOTTOMS`).
3. Clothes and hair in mid or light tones (`Andara.HAIR_YOUNG`, `Andara.HAIR_ELDER`).
4. A new story gets a new cast and palette.
5. Crowds: `Andara.autoCast(n, seed, { types, z: [1,2,3], prefix: 'x', hijab: .5 })`, new seed per video. Default types: all
   eight.
6. One recognizable detail per main character (scarf, cap, bag, color).

## Actions (`act`)
`idle`, `walk` and `run` (give `x` and `to`), `wave`, `talk`, `point` (`angle`: 0 down, 90 sideways, 180 up), `cheer`, `shield`
(arm over the eyes), `think`, `sit`, `lie`, `hug`. Walk and run turn the body sideways; other actions face the viewer unless `turn: 1`.
A key without `x` starts where the person is at that moment, also when it cuts a walk or run short.
- `sit`: `seat: 'chair'` (default), `'stool'` or `'ground'`. Put `seat` on `talk`, `wave`, `point` or `think` to stay seated.
- `lie`: on the ground, head to the left with `face: 1`, asleep by default (eyes closed). Give another `mood` to lie awake. Keep `x` .2 to .8 with free space around (9:16: .5).
- `hug`: `with: '<id>'` turns and moves the person to that one. For a two-way hug give both a `hug` key. Same `z`.
- Carrying: `item: 'box'`, `'book'` or `'ball'` (or `{ name, color }`) on every `idle`, `walk`, `run` or `sit` key while held.

## Moods (`mood`)
`calm`, `happy`, `laugh`, `humor`, `sad`, `angry`, `surprise`, `alert`, `fear`, `shock`, `grim`, `deadpan`, `tired`,
`sleep`, `'beats'`. `humor`: amused grin with lifted brows, for comedy beats.
`look: [lx, ly]` (-1 to 1) aims the pupils.
