# DEVELOPMENT_PLAN.md — The Last Soul (V2 Roadmap)

## 1. Architecture & Systems Map

| Module | Responsibility |
| --- | --- |
| `src/game/engine.ts` | Main game loop, Canvas 2D renderer, player physics/combat, AI, boss fights, cutscenes, save/load, particles |
| `src/game/levels.ts` | Final baked static area definitions (`AREAS`, 10 areas), `BACKDROP_PATHS`, `ALL_MEMORIES`, `GROUND_Y = 520` |
| `src/game/enemyData.ts` | **Single source of truth** for regular enemy profiles (`ENEMY_PROFILES`) & `BOSS_DAMAGE_TABLE` (added in T0) |
| `src/game/physics.ts` | Combat math, jump/reach helpers, boss/enemy damage re-exports from `enemyData.ts` |
| `src/game/sprites.ts` & `spriteImages.ts` | Sprite sheet loading, chroma stripping, animation frame slicing, character/prop/FX drawing |
| `src/game/cutscenes.ts` | Scripted narrative sequences and triggers |
| `src/game/localization.ts` | Bilingual EN (default) & AR (clean MSA) UI strings, dialogues, memories, credits |
| `src/game/audio.ts` & `soundtrack.ts` | Web Audio API synthesized retro dark-fantasy music & SFX |
| `src/game/storage.ts` | `localStorage` persistence for 3 save slots + settings + touch layout |
| `src/game/noForgiveness*.ts` | Secret post-ending chapter (`NO FORGIVENESS`, 8 stages, password keypad `10150724`) |
| `src/components/Overlays.tsx` | Title, pause, settings, credits, save/load/new-game slot modals |
| `src/components/BagModal.tsx` | Inventory, weapons, clues, memories (future Bestiary tab in T9) |
| `src/components/GameHud.tsx` | Minimal diegetic HUD (HP, soul/echo, weapons, boss bar) |
| `src/components/MobileControls.tsx` | Customizable touch joystick & buttons with live layout editor |
| `src/components/NoForgivenessOverlay.tsx` | Redesigned gothic keypad modal & chapter UI |

## 2. Key Extension Points
- **Area definitions (`AreaDef`)**: Extend in `src/game/types.ts` for `ladders`, `elevators`, `chests`, `events`, and `exitDoorStyle` without breaking baked coordinates.
- **Enemy stats (`src/game/enemyData.ts`)**: Bestiary (T9) and balance tuning will read directly from `ENEMY_PROFILES` and `BOSS_DAMAGE_TABLE`.
- **Save slots (`src/game/engine.ts` + `storage.ts`)**: `activeSlot` + `isLoadingSave` guard ensure isolated per-slot persistence for chests (T8), events (T3), and bestiary unlocks (T9).
- **Rendering**: Add lazy-loaded `three.js` scene wrapper in T7 only for the 2.5D HD-2D stages, keeping Canvas 2D fallback intact.

## 3. Sequential Task Roadmap (T0 → T12)
- **T0 (Foundations & Fixes)**: Fix `npm install` `ERESOLVE`, audit/bundle production images, fix save-slot loss bug, unify enemy stats into `enemyData.ts`, bake `levels.ts`, write core docs, verify tests & build.
- **T1 (Character Model Sheets & Animation — Approval Gate 1)**: Audit Hero/Mother/Love sheets, generate unified Model Sheets, await approval, then regenerate consistent true-alpha PNG animation sheets + dev onion-skin preview.
- **T2 (Controls & Traversal)**: Real climbable ladders, vertical/horizontal elevators with doors/call buttons, transition zones, hit-stop, landing dust, camera look-ahead.
- **T3 (Story Bible & Event System — Approval Gate 2)**: Write `STORY_BIBLE.md` (single reveal per fact, fix `scene_call` spoiler), safe event triggers (`interact | zone | itemUsed | bossDefeated | doorOpen`), shining interactable props.
- **T4 (Cinematic Exit Doors)**: Distinct animated exit door assets per stage transition (12+ open / 10+ close / 6+ glow frames) with smooth cinematic transitions.
- **T5 (Stage Redesign)**: Unique silhouette, mechanic, secret area, 5-layer parallax, living world per stage (`LEVEL_DESIGN.md`).
- **T6 (Part 2: The Way Back)**: 6 post-ending stages (starting with first 2 complete).
- **T7 (2.5D HD-2D Stages — Approval Gate 3)**: Lazy-loaded `three.js` prototype (Memory Museum), await approval, then Road of That Night + WebGL fallback.
- **T8 (Chests & Containers)**: Openable chests, drawers, mailboxes with lore items and per-slot persistence.
- **T9 (Bestiary)**: New Bestiary tab in `BagModal` driven by `ENEMY_PROFILES` & Shadow Bosses, encounter/defeat unlocks, legacy save migration.
- **T10 (Hand-Crafted UI & Menus)**: 9-slice iron/parchment assets, book-opening bag, animated lantern cursor, live save-card thumbnails.
- **T11 (Layered Interactive Soundtrack)**: 90s+ layered themes per stage, character leitmotifs, boss phase escalation, footsteps, dialogue ducking, dev listener page.
- **T12 (QA & Polish)**: Full checklist, automated tests covering ladders/elevators/events/chests/bestiary/save migration, dev-only stage jump excluded from prod.

## 4. Risks & Mitigations
- **Save corruption / slot cross-write**: Mitigated by `activeSlot` tracking, `isLoadingSave` guard, and overwrite confirmation (T0). Future schema additions will include explicit migration defaults.
- **Unbundled dynamic asset paths**: Mitigated by `vite.config.ts` `copy-unbundled-src-assets` plugin copying `src/assets` → `dist/src/assets`, verified via `npm run build`.
- **Huge `engine.ts` (~4.5k lines)**: Mitigated by extracting cohesive modules (`enemyData.ts`, future `ladders.ts`, `elevators.ts`, `events.ts`, `bestiary.ts`) incrementally with unit tests before and after each change.
- **Coordinate regressions**: Mitigated by baking `levels.ts` statically and asserting parity in `t0.test.ts`.
