# People system (locked look, endless variety)

Every person is drawn from the same skeleton in 2D and 3D: black skin (#0F0F13), white face features (eyes with pupils, brows, mouth),
colored clothes. People differ by body, clothes, hair, headwear and accessories, never by drawing style.

## Body types
| type | aliases | notes |
|---|---|---|
| `man` | pria, cowok, bapak, ayah, dad | adult male, tallest |
| `woman` | wanita, cewek, ibu, mom | slimmer shoulders, wider hips, lashes |
| `boy` | anak_cowok | child proportions: big head, short legs and arms |
| `girl` | anak_cewek | child proportions, lashes |
| `elder_m` | kakek, grandpa | stooped, gray hair, often cane or glasses |
| `elder_f` | nenek, grandma | stooped, gray bun, often cane, glasses or hijab |
`build`: slim, avg, stocky (width). `scale`: .94 to 1.06 for natural height variety.

## Clothes, hair, accessories
- `top: { style, color, accent }` style: `tee` (short sleeves), `long` (long sleeves), `hoodie`, `dress` (covers the skirt part too). `accent` = stripe color.
- `bottom: { style, color }` style: `pants`, `shorts`, `skirt`. `shoes: { color }`.
- `hair: { style, color }` style: `short`, `crop`, `long`, `ponytail`, `bun`, `afro`, `elder`, `none`.
- `head`: `cap`, `beanie`, `peci`, `hijab` (hijab replaces hair; color via `head: { style: 'hijab', color: '#...' }`).
- `acc`: any of `glasses`, `backpack`, `bag`, `scarf`, `tie`, `cane` (or `{ name, color }`).
- `z`: depth row, 0 front, 1 to 4 further back (smaller and higher on screen automatically).

Example:
```js
{ id: 'nenek', type: 'elder_f', top: { style: 'dress', color: '#B8A1E3' }, hair: { style: 'bun', color: '#D8D8D8' }, acc: ['cane', 'glasses'] }
{ id: 'adit', type: 'boy', top: { style: 'hoodie', color: '#F4A261' }, bottom: { style: 'shorts', color: '#355C9A' }, head: 'cap', acc: ['backpack'] }
```

## Casting rules (every video)
1. No two people look alike. They must differ in at least three of: type, top style/color, bottom style/color, hair, headwear, accessory.
2. No two people on screen share a top color. Use `Andara.COLORS` and `Andara.BOTTOMS`; avoid near-black clothes (black skin must stay readable).
3. Hair color must contrast with the skin: use mid or light tones (`Andara.HAIR_YOUNG`, `Andara.HAIR_ELDER`), never black.
4. Variety across videos too: change the palette, types and accessories for a new story instead of reusing the previous cast.
5. Crowds and background people: `Andara.autoCast(n, seed, { types, z: [1,2,3], prefix: 'x' })` returns distinct specs; change the seed per video.
6. Keep one recognizable detail per main character (glasses, a scarf, a cap) so the viewer can tell them apart at a glance.

## Actions (`act` in a track key)
`idle`, `walk` (give `x` and `to`; speed and foot cadence are automatic), `run`, `wave`, `talk` (use when the narrator voices that person),
`point` (`angle`: 0 down, 90 sideways, 180 up), `cheer` (jumps), `shield` (arm over the eyes), `think`. Walk and run turn the body to profile,
the others face the viewer unless `turn: 1` is given. Not supported yet: sitting, lying down, carrying objects, hugging (tell the user and use
the closest supported action, or ask if they accept it).

## Moods (`mood`)
`calm`, `happy`, `laugh`, `sad`, `angry`, `surprise`, `alert`, `fear`, `shock`, `grim`, `deadpan`, `tired`, or `'beats'` (follow the global audio mood).
Moods change eyes, brows, mouth, sweat, trembling and slump. Use `look: [lx, ly]` (-1 to 1) to aim the pupils.
