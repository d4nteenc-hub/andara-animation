# People

Same skeleton in 2D and 3D: black skin (#0F0F13), white eyes with pupils, brows and mouth, colored clothes. People differ by
body, clothes, hair, headwear and accessories, never by drawing style.

## Body types
| type | aliases | notes |
|---|---|---|
| `man` | `pria`, `cowok`, `bapak`, `ayah`, `dad`, `male` | adult male, tallest |
| `woman` | `wanita`, `cewek`, `ibu`, `mom`, `female` | slimmer shoulders, wider hips, lashes |
| `boy` | `anak_cowok`, `anak_laki` | big head, short legs and arms |
| `girl` | `anak_cewek`, `anak_perempuan` | child proportions, lashes |
| `elder_m` | `kakek`, `grandpa` | stooped, gray hair |
| `elder_f` | `nenek`, `grandma` | stooped, gray bun |

`build`: slim, avg, stocky. `scale`: .94 to 1.06.

## Clothes, hair, accessories
- `top: { style, color, accent }`: `tee`, `long`, `hoodie`, `dress` (covers the skirt too). `accent`: stripe color.
- `bottom: { style, color }`: `pants`, `shorts`, `skirt`. `shoes: { color }`.
- `hair: { style, color }`: `short`, `crop`, `long`, `ponytail`, `bun`, `afro`, `elder`, `none`.
- `head`: `cap`, `beanie`, `peci`, `hijab` (replaces hair; color via `{ style: 'hijab', color }`).
- `acc`: `glasses`, `backpack`, `bag`, `scarf`, `tie`, `cane` (or `{ name, color }`).
- `z`: 0 front, 1 to 4 further back (smaller and higher automatically).

```js
{ id: 'nenek', type: 'elder_f', top: { style: 'dress', color: '#B8A1E3' }, hair: { style: 'bun', color: '#D8D8D8' }, acc: ['cane', 'glasses'] }
{ id: 'adit', type: 'boy', top: { style: 'hoodie', color: '#F4A261' }, bottom: { style: 'shorts', color: '#355C9A' }, head: 'cap', acc: ['backpack'] }
```

## Casting
1. Any two people differ in at least three of: type, top, bottom, hair, headwear, accessory.
2. No shared top color on screen. Use `Andara.COLORS` and `Andara.BOTTOMS`; no near-black clothes.
3. Hair in mid or light tones (`Andara.HAIR_YOUNG`, `Andara.HAIR_ELDER`), never black.
4. A new story gets a new cast and palette.
5. Crowds: `Andara.autoCast(n, seed, { types, z: [1,2,3], prefix: 'x' })`, new seed per video.
6. One recognizable detail per main character (glasses, scarf, cap).

## Actions (`act`)
`idle`, `walk` and `run` (give `x` and `to`), `wave`, `talk`, `point` (`angle`: 0 down, 90 sideways, 180 up), `cheer`, `shield`
(arm over the eyes), `think`. Walk and run turn to profile; the others face the viewer unless `turn: 1`.
Not available: sitting, lying down, carrying, hugging. Use the closest action and tell the user.

## Moods (`mood`)
`calm`, `happy`, `laugh`, `sad`, `angry`, `surprise`, `alert`, `fear`, `shock`, `grim`, `deadpan`, `tired`, `'beats'`.
`look: [lx, ly]` (-1 to 1) aims the pupils.
