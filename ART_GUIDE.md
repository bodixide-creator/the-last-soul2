# ART_GUIDE.md — The Last Soul Visual Bible

## 1. Visual Identity & Core Rules
- **Genre**: Dark-fantasy psychological pixel-art platformer about memory, grief, and confronting the six shadows of the self.
- **Pixel Scale**: Crisp nearest-neighbor rendering (`imageSmoothingEnabled = false` where drawing pixel sprites); consistent pixel density across foreground props, characters, and UI frames.
- **Hero Hitbox & Anchor**:
  - Logical collision box: **24 × 44 px** (single source of truth in `engine.ts`).
  - Feet anchor: Bottom-center of sprite frame aligned to `y + h` (ground plane baseline `GROUND_Y = 520`).
- **Light Direction**: Top-left cool ambient moonlight/fog key light with warm diegetic practical sources (torches, lanterns, windows, exit door runes).
- **Outline Thickness**: Consistent 1 px dark-tinted silhouette outline (deep charcoal/indigo `#0b0c12`, never harsh pure `#000000` inside lit areas).
- **Title Screen Rule**: Preserve the **classic calm hero silhouette** on the Title Menu (do not substitute new combat/walk action animations there).
- **Solo Credit Rule**: Sole creator credit displayed as **Abdulrahman Rady**.

## 2. Transparency & Asset Format Standards
- **Legacy JPG Assets**: Current sheets in `src/assets/images/` include `.jpg` sprites stripped via runtime chroma-keying. Keep existing working sheets intact until replaced by approved V2 sheets.
- **New V2 Character & Door Sprites (T1+)**: Deliver **true-alpha PNG** sprite sheets with clean transparent backgrounds, uniform cell grids, no background bleed, and consistent head-to-foot proportions verified on an onion-skin preview.
- **Backdrops**: Atmospheric `.jpg` environments stored in `src/assets/images/` and referenced with absolute `/src/assets/images/...` paths (copied into `dist/src/assets/images/` on build by `copy-unbundled-src-assets`).

## 3. Official Area Palettes (Extracted from `src/game/levels.ts`)

| Area | `skyTop` | `skyBottom` | `groundFill` | `groundTop` | `accent` | `lightColor` |
| --- | --- | --- | --- | --- | --- | --- |
| `prologue` | `#0b0d12` | `#151922` | `#1d1613` | `#362a23` | `#b4c6dc` | `#d9ccb2` |
| `woods` | `#0d1116` | `#1c242c` | `#121514` | `#313a34` | `#90a69c` | `#d9d4c2` |
| `city` | `#0e0e13` | `#1c1d26` | `#17171c` | `#3e3d47` | `#b8a57e` | `#d9c6a0` |
| `station` | `#0b0e15` | `#1c2432` | `#151821` | `#3e4454` | `#d8aa6a` | `#f2cb8a` |
| `valley` | `#16141f` | `#2d2838` | `#1d1a24` | `#4e4859` | `#b0a2c7` | `#dfd8f0` |
| `swamp` | `#0d1310` | `#1c241e` | `#141a15` | `#333d33` | `#7f967b` | `#c2d4bd` |
| `fortress` | `#160d0e` | `#2b1819` | `#1a1516` | `#473638` | `#b86259` | `#ebb196` |
| `rooftop` | `#242b42` | `#6a5968` | `#1a1a24` | `#564c5a` | `#f0bc88` | `#ffd6a4` |
| `void` | `#030305` | `#0a0b10` | `#0e1017` | `#3e4454` | `#e2e6ed` | `#f2f5fa` |
| `ending` | `#d7dce3` | `#f2f4f7` | `#cfd6de` | `#edf0f5` | `#ffffff` | `#ffffff` |

## 4. Character Identity Locks (Finalized in T1 Gate 1)
- **Hero**: Hooded shadowed cloak, subtle warm amber lantern glow at belt, dark scarf/tail silhouette, steel blade glint.
- **Mother**: Soft spectral pale ivory/blue veil, warm lantern/grief undertone, gentle outstretched hands silhouette.
- **Love**: Flowing muted lavender/silver dress silhouette, soft moonlit glow, expressive posture continuity across station/memory/ending scenes.
