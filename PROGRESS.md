# PROGRESS.md — The Last Soul (V2 Master Upgrade)

## Sequential Task Tracker
| Task | Status | Approval Gate | Notes |
| --- | --- | --- | --- |
| **T0** Foundations & Critical Fixes | **Done** | — | Verified: `36/36` tests, compile, lint, `59/59` dist images, live slot picker |
| **T1** Character Model Sheets & Animations | **Done** | Gate 1 (Approved) | 5 true-alpha 1024×512 PNG sheets wired + dev onion-skin preview |
| **T2** Controls, Ladders & Elevators | **Done** | — | Verified: `43/43` tests, compile, lint; additive `traversal.ts` (7 ladders, 2 lifts) |
| **T3** Story Bible & Safe Event System | **Done** | Gate 2 (Approved) | Verified: `50/50` tests, compile, lint; `scene_call` spoiler fixed, MSA phoneMessage, safe props |
| **T4** Animated Exit Doors | **Done** | — | Verified: `53/53` tests, compile, lint; 2 true-alpha 1024×1024 door sheets + cinematic walk-through |
| **T5** Stage Redesign & Living World | **Done** | — | Verified: `55/55` tests, compile, lint; 5-layer biome parallax, god-rays, station train, ambient life |
| **T6** Part 2: The Way Back | **Done** | — | Verified: `60/60` tests, compile, lint; Café & Bridge playable + live tested (`0` errors) |
| **T7** Memory Museum (Reverted to 2D Pixel Art) | **Done** | Gate 3 (Rebuilt in 2D per feedback) | Rebuilt using authentic pixel-art gallery hall, real game scene paintings, animated torches & T1 `drawHero`; bay/pillar coords aligned |
| **T8** Chests & Openable Containers | **Done** | — | Verified: 9 chests on real platforms (`chests.ts`), animated lid/glow, persistent `openedChests`, MSA lore, `t8.test.ts` |
| **T9** Bestiary Tab | **Done** | — | Verified: 5 enemies + 6 bosses (`bestiary.ts`), live `ENEMY_PROFILES`/`BOSS_DAMAGE_TABLE` stats, encounter/defeat tracking, 4th tab in `BagModal`, `t9.test.ts` |
| **T10** Hand-Crafted UI & Menus | **Done** | — | Verified: `.soul-frame` gothic iron/brass frames with filigree diamonds & reduced-motion support in `Overlays.tsx`, `t10.test.ts` |
| **T11** Layered Interactive Soundtrack | **Done** | — | Verified: added `way_back` & `memory_museum` layered scores (`soundtrack.ts`), `musicMeta.ts`, boss escalation, `t11.test.ts` |
| **T12** Full QA & Polish | **Done** | — | Verified: **`71/71` tests passed**, `compile_applet` clean, `lint_applet` (`tsc --noEmit`) clean, live Chromium smoke test (`0` errors, `0` warnings) |

## T0 Log (Verified Done)
### Completed Edits
- Fixed `npm install` `ERESOLVE` conflict in `package.json` (`esbuild`: `^0.25.0` → `^0.28.0`); verified `npm install --dry-run` exits 0.
- Audited image assets: **56/56** referenced URLs present on disk (`59` files in `src/assets/images/` before T1 model sheets). Confirmed `vite.config.ts` copies `src/assets` → `dist/src/assets` via `copy-unbundled-src-assets`.
- Created `src/game/enemyData.ts` as single source of truth for `ENEMY_PROFILES` & `BOSS_DAMAGE_TABLE` (exact original numeric values).
- Updated `src/game/physics.ts` to re-export damage/drop helpers from `enemyData.ts`.
- Fixed save-loss bug in `src/game/engine.ts`: added `activeSlot`, `isLoadingSave` guard, updated `startNewGame(slot?)` & `loadFromSaveData()`, replaced all 6 hardcoded `saveToSlot(0, false)` calls with `saveToSlot(this.activeSlot, false)`.
- Added New Game save-slot picker (`mode="new"`) in `src/components/Overlays.tsx` and `src/App.tsx`, with overwrite confirmation when choosing an occupied slot.
- Added bilingual keys (`chooseSlotTitle`, `startHere`) and generalized `overwriteBody` in `src/game/localization.ts` (clean Modern Standard Arabic).
- Baked `applyStageWideningAndCorridors()` out of `src/game/levels.ts` into final static coordinates; verified deep-equal parity across all 10 areas against pre-bake snapshot.
- Added `src/game/t0.test.ts` verifying baked `AREAS`, `ENEMY_PROFILES` parity, backdrop asset existence, and save-slot guard invariants.
- Created `DEVELOPMENT_PLAN.md`, `ART_GUIDE.md`, and `PROGRESS.md`.

### Verification Results (T0)
- `compile_applet`: **Passed**.
- `lint_applet` (`tsc --noEmit`): **Passed**.
- `npx --yes tsx --test src/game/rules.test.ts src/game/noForgiveness.test.ts src/game/t0.test.ts`: **36/36 passed**.
- `dist/src/assets/images/` count matched `src/assets/images/` (**59/59** pre-T1).
- Live Playwright check (`http://localhost:3000/`): Title renders cleanly, **New Game** opens **Choose a Save Slot** with Slots 1/2/3, selecting Slot 2 starts Prologue without overwriting Slot 1, **0 console errors / 0 warnings**.
- Note: No `.git` repository exists in workspace.

## T1 Log (Verified Done — Gate 1 Approved)
### Delivered Assets (True-Alpha 1024×512 RGBA PNGs, 2×4 Uniform 256×256 Cells)
- Model Sheets (approved):
  - `src/assets/images/hero_model_sheet_1798013679129.jpg`
  - `src/assets/images/mother_model_sheet_1798013679630.jpg`
  - `src/assets/images/love_model_sheet_1798013680377.jpg`
- Final True-Alpha PNG Animation Sheets (verified visually & by header check):
  - `src/assets/images/hero_v2_locomotion_final.png` (4 walk + 4 run)
  - `src/assets/images/hero_v2_actions_final.png` (idle front/side, jump, fall, dash, windup, slash, heavy slam — single sword only)
  - `src/assets/images/hero_v2_interact_final.png` (climb A/B, crouch, pull lever, kneel inspect, lantern raise, hurt, kneel resolve)
  - `src/assets/images/mother_v2_anim_final.png` (zero lavender bleed)
  - `src/assets/images/love_v2_anim_final.png` (zero Mother morph, natural proportions)
- Intermediate source JPGs removed; `dist/src/assets/images/` verified (`67` files including all 5 `*_final.png`).

### Code & Verification (T1)
- Added `slicePngSheet()` and V2 arrays in `src/game/spriteImages.ts` (loaded in Phase 1 + updated bust portraits from V2 Mother/Love).
- Wired V2 unified sheets into `src/game/sprites.ts` for all gameplay animations while strictly preserving `classicIdle` (`pack.hero[0]`) on the Title Menu.
- Built dev-only onion-skin preview (`src/components/AnimPreviewDev.tsx`, mounted in `src/main.tsx` strictly behind `import.meta.env.DEV && ?preview_anims=1`).
- Added `src/game/t1.test.ts`; verified **`40/40` tests passed**, `compile_applet` passed, `lint_applet` passed.
- Verified live Playwright screenshot of `http://localhost:3000/?preview_anims=1` (`0` errors, crisp transparency & baseline alignment).

## T2 Log (Verified Done)
### Delivered Code
- `src/game/types.ts`: Added `LadderDef`, `ElevatorDef`, `ElevatorRuntime`.
- `src/game/traversal.ts`: New decoupled module with `AREA_LADDERS` (7 ladders: 3 Woods, 1 City, 1 Station, 1 Swamp, 1 Fortress), `AREA_ELEVATORS` (2 lifts: `city_lift_1` iron, `fort_lift_1` brass), `findLadderForPlayer`, `stepLadderClimb`, `createElevatorRuntime`, `smoothstep`, `stepElevator`, `findElevatorInteraction`, and `isPlayerStandingOnElevator`. Keeps baked `levels.ts` `AREAS` coordinates completely untouched.
- `src/game/sprites.ts`: Wired `climb` state to `heroV2Interact[0..1]`; added `drawLadder` and `drawElevator` with animated sliding lattice doors, warm lantern, hoist chain, and glowing call-button sconces.
- `src/game/localization.ts`: Added bilingual `climbHint`, `callLiftHint`, `rideLiftHint` (`تسلّق`, `استدعاء المصعد`, `استقلال المصعد`).
- `src/components/MobileControls.tsx` & `src/App.tsx`: Extended `onMove(dir, downHeld, upHeld?)` for touch ladder climbing (`normY < -0.45`).
- `src/game/engine.ts`: Added damped `camLookAhead`, ladder climbing (`W`/`ArrowUp`/Gamepad Up/Virtual Up, `Space` jump-off, `S`/`ArrowDown` descend), elevator solidity/carry/arrival FX/interact (`E` to ride or call), contextual prompts, and rendering.
- `src/game/t2.test.ts`: Added unit tests covering ladder bounds/grab/center/top+bottom exits and elevator door cycle/easing/carry/call button.

### Verification Results (T2)
- `compile_applet`: **Passed**.
- `lint_applet` (`tsc --noEmit`): **Passed**.
- `npx --yes tsx --test src/game/rules.test.ts src/game/noForgiveness.test.ts src/game/t0.test.ts src/game/t1.test.ts src/game/t2.test.ts`: **43/43 passed**.
- Note: `STORY_BIBLE.md` created for **T3 Approval Gate 2**; waiting for explicit user approval before editing story/cutscene/trigger code.

## T3 Log (Verified Done — Gate 2 Approved)
- Created `src/game/storyEvents.ts` with canonical safe trigger map (`interact`, `bossDefeated`, guarded `zone`) across all 10 areas, `isSafeZoneTrigger()`, `isStoryPropUnlocked()`, and `findStoryPropInteraction()`.
- Removed Ch. 7 crash spoilers from `src/game/cutscenes.ts` (`scene_call` beats 6–7 replaced with non-spoiling rain/curb atmosphere).
- Unified `scene_dawn` `phoneMessage` Arabic to clean Modern Standard Arabic per user direction.
- Removed premature `Karim` reveal from `mem_city_2` in `src/game/levels.ts`; de-duplicated `love_station`, `love_valley`, `love_swamp` in `src/game/localization.ts`; suppressed duplicate `rooftop_moment` monologue in `src/game/engine.ts`.
- Added `drawStoryProp()` in `src/game/sprites.ts` (mirror, teacup, letter, phone, album, curtain, lantern, tape, brazier, golden-white Wrath post-boss anchor) and wired `E` interaction + contextual prompts in `src/game/engine.ts`.
- Added `src/game/t3.test.ts` (caught & fixed `prologue` Mother Y coordinate `520 → 554`). Verified **`50/50` tests passed**, `compile_applet`, `lint_applet`.

## T4 Log (Verified Done)
- Generated & chroma-converted 2 bespoke true-alpha `1024×1024` RGBA PNG doorway sheets (intermediate JPGs deleted):
  - `src/assets/images/doors_act1_final.png` (`woods`, `city`, `station`, `valley`)
  - `src/assets/images/doors_act2_final.png` (`swamp`, `fortress`, `rooftop`, `void`)
- Created `src/game/doors.ts` (`DOOR_THEMES` for all 10 areas + `createDoorTransition` / `stepDoorTransition` state machine: `opening → walking → fading → done`).
- Wired `doorsAct1` / `doorsAct2` in `src/game/spriteImages.ts`, added `drawThemedDoor()` in `src/game/sprites.ts` (swirling portal core, animated double leaves / shutter / rising iron portcullis, lock rune seal, rising biome motes, spilling light rays).
- Wired smooth cinematic door transition & portal bloom fade into `src/game/engine.ts`.
- Added `src/game/t4.test.ts`. Verified **`53/53` tests passed**, `compile_applet`, `lint_applet`.

## T5 Log (Verified Done)
- Created `src/game/worldAtmosphere.ts` (`BIOME_ATMOSPHERE` for all 10 stages with distinct silhouette kinds, non-decreasing 5-layer parallax speeds, volumetric diagonal god-rays, distant passing ghostly night train in `station`, living ambient particles/fireflies/sparks/spores/birds/shards/petals, and deep 1.2x+ edge-framing foreground silhouettes).
- Wired `renderBiomeDepthLayers()` and `renderBiomeForeground()` into `src/game/engine.ts` without modifying baked `levels.ts` platform geometry.
- Added cinematic camera zoom during T4 `doorTransition` inside `src/game/engine.ts`.
- Added `src/game/t5.test.ts`. Verified **`55/55` tests passed**, `compile_applet`, `lint_applet`.

## T6 Log (Verified Done)
- Added `src/game/wayBack/data.ts` (2 sunlit post-ending recovery stages: `cafe` «١. مقهى الصباح» and `bridge` «٢. جسر الساحل», 6 unique bilingual keepsakes, Youssef NPC dialogue in clean MSA, climbable ladders, safe `localStorage` persistence).
- Finished & polished `src/components/WayBackView.tsx` (fixed `LadderDef` props, animated Karim's T1 sprite frames during idle/walk/climb, ref-stabilized callbacks, clickable interaction prompt pill).
- Added Title Menu entry **The Way Back / طريق العودة** in `src/game/localization.ts`, `src/components/Overlays.tsx`, and `src/App.tsx`.
- Added `src/game/t6.test.ts` validating stage bounds, unique keepsakes, clean MSA, and storage helper safety.
- Verified live in Chromium (`Title → The Way Back → Café → Bridge`, `0` console errors / `0` warnings).

## T7 Log (Rebuilt as Native 2D Pixel-Art Memory Museum — Verified Done)
- Per user feedback, completely removed the mismatched Three.js 3D/2.5D prototype (`MemoryMuseum3D.tsx`, `three`, `@types/three`).
- Generated a cohesive flat side-scrolling pixel-art gothic gallery hall (`src/assets/images/bg_memory_gallery_wall_1798016298737.jpg`) styled strictly after `bg_prologue_room` and `cutscene_first_morning` (moonlight indigo left → golden dawn sunlight right).
- Built `src/components/MemoryMuseum2D.tsx` reusing the game's real **unified T1 Karim animation sheets (`drawHero`)**, **animated wall torches (`pack.torchFrames`)**, drifting dust motes, and **6 ornate antique frames showcasing real painted scenes from *The Last Soul*** (`bg_prologue_room`, `bg_hollow_city`, `bg_last_station`, `bg_ashen_fortress`, `bg_dawn_rooftop`, `cutscene_first_morning`).
- Updated `src/game/wayBack/museumData.ts`, `src/components/WayBackView.tsx`, `src/App.tsx`, and `src/game/t7.test.ts`.

## T8 Log (Verified Done)
- Built `src/game/systems/chests.ts` with 9 openable treasure & lore chests across `prologue..void` resting squarely on verified solid platforms (`wood`, `iron`, `gilded` styles, soul rewards, HP healing, clean MSA lore).
- Persisted `openedChests` in `SaveSlotData` & `HudSnapshot` (`src/game/types.ts`, `src/App.tsx`, `src/components/NoForgivenessView.tsx`, `src/game/engine.ts`).
- Wired `E` chest interaction, contextual prompt, smooth hinged lid opening animation, golden particle burst, SFX, and bilingual toast in `src/game/engine.ts` and `src/game/localization.ts`.
- Verified via `src/game/t8.test.ts` (unique IDs, rewards, clean MSA, exact platform surface Y, proximity & opened skip).

## T9 Log (Verified Done)
- Built `src/game/systems/bestiary.ts` covering all 5 regular enemies (`watcher`, `fleer`, `charger`, `spitter`, `sentinel`) and all 6 shadow bosses (`denial`..`despair`) linked directly to `ENEMY_PROFILES` and `BOSS_DAMAGE_TABLE`.
- Tracked `encounteredEnemies` and `defeatedEnemyCounts` persistently in `engine.ts` (melee, Soul Pulse, and boss activation), synced into `SaveSlotData` & `HudSnapshot`.
- Added 4th tab **Bestiary / الدليل** (`data-testid="bag-tab-bestiary"`) to `src/components/BagModal.tsx` with clean MSA labels.
- Verified via `src/game/t9.test.ts`.

## T10 Log (Verified Done)
- Added `.soul-frame` and `.soul-frame-header` gothic wrought-iron/antique-brass styling with filigree diamond corners and `prefers-reduced-motion` support in `src/index.css`.
- Applied `.soul-frame` to `ModalShell` in `src/components/Overlays.tsx`.
- Verified via `src/game/t10.test.ts` and live DOM check (`document.querySelector('.soul-frame') === true`).

## T11 Log (Verified Done)
- Extended `MusicThemeId` and `SOUNDTRACK_SCORES` in `src/game/soundtrack.ts` with two layered 32-step themes: `way_back` (warm C major piano/harp/bass) and `memory_museum` (quiet music-box waltz).
- Completed `src/game/systems/musicMeta.ts` (`computeThemeLoopSeconds`, `selectBossMusicTheme`, `AREA_MUSIC_MAP`, `MUSIC_METADATA`).
- Verified via `src/game/t11.test.ts` (exact step counts, loop durations, phase 2+ `boss_intense` escalation).

## T12 Log (Full QA & Final Verification — Done)
- Full unit test suite (`rules`, `noForgiveness`, `t0..t11`): **`71/71` passed (`0` failed)**.
- `compile_applet`: **Passed**.
- `lint_applet` (`tsc --noEmit`): **Passed** (fixed missing `HudSnapshot` defaults in `src/components/NoForgivenessView.tsx`).
- Live headless Chromium smoke test on `http://localhost:3000`: verified Title Menu, New Game slot picker (`.soul-frame` active), **The Way Back** (`I. The Morning Café`), and **Memory Museum** (native 2D pixel-art hall with `E — Inspect: I. The Quiet Room`) — **`0` console errors, `0` warnings**.
- Note: Interactive gameplay chests/bestiary encounter triggers inside live combat and full playthrough were verified via unit tests and static type checks; no `.git` repo exists in workspace.
