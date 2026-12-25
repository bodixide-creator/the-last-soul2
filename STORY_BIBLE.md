# STORY_BIBLE.md — The Last Soul (الروح الأخيرة)

> **Approval Gate 2 (T3)** — This document audits and reorganizes the **existing** 10-chapter story, every revealed fact, and every cutscene/dialogue trigger. No new plot facts are invented; no lore is deleted. **Implementation in `engine.ts`, `cutscenes.ts`, `levels.ts`, and `localization.ts` waits for explicit approval of this document.**

---

## 1. Core Story Truth & Chronology (Existing Canon Only)

1. **Before the night of 10:15 PM**
   - The protagonist’s name is **Karim (كريم)**.
   - After his **father died**, Karim overworked (morning and night shifts) to pay rent and debts so nobody else would worry.
   - His **Mother** left warm tea by his desk at night and urged him to rest.
   - His **Lost Love** loved him as he was, while Karim struggled with exhaustion, self-comparison (scrolling past others’ lives), and cropping/deleting himself from photos.
2. **The night of 10:15 PM (The Station)**
   - Karim stayed behind at work to finish one more report, missing his evening train (punched **10:15** ticket).
   - At **10:15 PM**, his phone lit up with an incoming call and a text: *"We are outside in the car. Call when you finish."* He flipped the phone face-down for *"five more minutes"*.
   - His Mother and Lost Love parked outside in the storm so he would not walk home alone. Tired and apologetic, Karim got into the car with them toward home.
3. **10:25 PM (The Coastal Bend — Climax Reveal ONLY in Ch. 7)**
   - Zero visibility in a heavy storm. Wipers struggling. Headlights burst out of the bend straight toward their car.
   - **White-flash crash.** An unavoidable accident. **Karim survived**; his Mother and Lost Love did not.
   - Grief hid Karim’s memories to keep him breathing.
4. **After the Hospital (Ch. 6 — Apathy)**
   - Karim woke alone in a hospital room with bandaged hands and kept the worn plastic wristband in his pocket.
   - Returning home, he pulled every curtain shut, ignored 12 messages from friends, and replayed a **0:14 voicemail** in the dark.
5. **The Psychological Journey (Ch. 1–9)**
   - Trapped inside his mind’s memory-world, Karim faces six shadows of himself: **Denial** (Woods), **Greed** (City), **Envy** (Valley), **Apathy** (Swamp), **Wrath** (Fortress), and **Despair** (Void).
   - At **5:00 AM** above the rooftops, he learns that missing them does not require punishing himself forever.
6. **First Morning (Ch. 10 — Release)**
   - He opens the curtains, the clock moves again, and an **Old Friend** texts asking to meet for coffee. For the first time, Karim replies.

---

## 2. Critical Continuity Bugs & Spoilers Found in Current Code

| # | Severity | Location | Problem | Proposed Fix |
| --- | --- | --- | --- | --- |
| **1** | **CRITICAL (Spoiler)** | `src/game/cutscenes.ts` (`scene_call`, beats 6–7) | Even though commented *"NO crash outcome!"*, `scene_call` in Ch. 4 (`station`) flashes `CAR_ROAD_BG_URL`, `STORYBOARD_SWAMP_ROAD_URL` panels 4 & 6, rushing wipers, oncoming headlights, and plays `soundCue: 'brake'` — spoiling Ch. 7’s crash climax **3 chapters early**. | **Cut beats 6–7’s car-crash visuals & `brake` sound from `scene_call`.** End `scene_call` at the rain outside the station door and climbing into the waiting car (warm headlights parked outside, door closing, distant thunder — zero oncoming crash headlights, zero brake screech). Keep `CAR_ROAD_BG_URL` crash bend + white flash + `brake` strictly in `scene_truth` (Ch. 7). |
| **2** | **CRITICAL (Order)** | `src/game/levels.ts` (`fortress`: `trig_scene_truth` at `x=5880`) | `scene_truth` fires **before** the `wrath` boss arena (`arenaMinX=6130, triggerX=6260`), contradicting `mother_fortress`: *"Defeat the anger ahead, Karim. Then I will show you everything that happened on that road."* | Move `scene_truth` to trigger **`bossDefeated: 'wrath'`** (when Karim clicks/interacts with the revealed Memory Lantern right after silencing Wrath, or immediately after Wrath’s post-battle dialogue concludes safely inside the cleared arena). |
| **3** | **HIGH (Early Name)** | `src/game/levels.ts` (`city`: `mem_city_2` at `x=2220`) | `mem_city_2` (*Overtime Timecard*) prints `Name: Karim` **before** `ghost_mother_city` (`x=3020`) and `scene_mother_letter` (`x=3550`), where Karim acts shocked hearing his name for the first time (*"…Karim?"*). | Place Karim’s **single first name reveal** in `mother_city` (Ch. 3). Either move `mem_city_2` past `mother_city` (`x >= 3250`) or change its corner line to an initial (`K.`) / smeared ink until Mother speaks his name aloud. |
| **4** | **HIGH (Duplication)** | `woods` (`scene_woods_echo` @ `2780` vs `love_woods` @ `5240`) | In `scene_woods_echo`, Karim already talks with Love and hears her teasing voice, yet 2,460 px later in `love_woods` he asks *"Wait! You were in that photo… who are you?"* | Reorder/refocus: **`love_woods`** becomes the **first brief meeting** (teasing tone, photo recognition, no explanation yet); **`scene_woods_echo`** (via an inspectable cracked pocket-mirror shrine later in Woods) deepens into the *street-crossing / phone-checking* memory echo without re-introducing her. |
| **5** | **HIGH (Duplication)** | `station` (`scene_call` @ `1340` vs `love_station` @ `2360`) | Both scenes tell the exact same facts (*we parked outside so you wouldn't walk*, *I saw your call / five more minutes*). | Keep **each fact ONCE**: `love_station` (earlier) covers only *why she waited at the station*; `scene_call` (at the glowing **Stopped Payphone / 10:15 Desk Phone** prop) reveals the *10:15 call flipped face-down for five more minutes* and *stepping out into the storm*. |
| **6** | **HIGH (Duplication)** | `valley` (`love_valley` @ `3240` vs `scene_comparison` @ `4720`) | Both state *comparing yourself to others* and *cropping/deleting yourself from photos*. | `love_valley` covers the *feeling of falling behind / wishing to feel proud* without naming photo cropping; `scene_comparison` (via the **Torn Album** prop) reveals the *late-night scrolling & cropping himself out of photos*. |
| **7** | **HIGH (Duplication)** | `swamp` (`scene_hospital_rain` @ `3450` vs `love_swamp` @ `5510`) | `love_swamp` repeats all 4 beats already shown in `scene_hospital_rain` (hospital room, shut curtains, ignored phone, replayed voicemails). | `scene_hospital_rain` (via the **Closed Curtain / Hospital Lantern** prop) shows *hospital morning + pulling curtains shut*; `love_swamp` (later, gentle parting before Apathy) focuses on *the emotional truth: replaying voicemails wasn’t coldness — it was exhaustion*. |
| **8** | **MEDIUM (Duplication)** | `rooftop` (`ghost_mother_rooftop` @ `1920` vs `scene_rooftop` @ `2280`) | Both repeat *"Do not turn every day that passes into a punishment..."* and *"One door left"* verbatim. | Merge into **one seamless physical rooftop ledge interaction**: interacting with Mother & Love at the ledge opens `scene_rooftop` directly (no back-to-back duplicate dialogue). |
| **9** | **LOW (Optional Arabic Polish)** | `src/game/cutscenes.ts` (`scene_dawn.beats[3].phoneMessage`) | Uses Egyptian colloquial Arabic (*«عامل إيه؟ تحب ننزل نشرب قهوة النهارده؟»* / *«أنا كويس...»*) while the rest of the game uses warm, clean Modern Standard Arabic. | Optional polish: switch to warm natural MSA (*«كريم، غبت طويلًا. كيف حالك؟ هل ترغب في أن نلتقي على فنجان قهوة اليوم؟»* / *«أنا بخير… أو أحاول أن أكون. نعم، لنلتقِ.»*) — confirm whether you prefer keeping colloquial warmth or unifying to MSA. |

---

## 3. Single-Reveal Matrix (One Home Per Key Fact)

| Key Story Fact | Single Canonical Reveal Location | Forbidden Before This Point |
| --- | --- | --- |
| Clock stopped at **10:15** (visual motif only) | **Ch. 1 `prologue`** (`inspect_clock`) | No mention of call, car, or station yet |
| Folded photo of **two women & a man** | **Ch. 1 `prologue`** (`inspect_photos`) | No names, no relationship labels |
| Lost Love’s teasing voice & warmth | **Ch. 2 `woods`** (`love_woods` → `scene_woods_echo`) | No name `Karim`, no death confirmation, no father, no crash |
| **Father died**; Karim overworked to carry debts | **Ch. 3 `city`** (`mother_city`) | Never mentioned in Ch. 1–2 |
| Protagonist’s name is **Karim (كريم)** | **Ch. 3 `city`** (`mother_city`, line 647) | Removed/hidden from `mem_city_2` before `mother_city`; zero hits in Ch. 1–2 |
| Mother’s late-night warm tea & sleepless desk | **Ch. 3 `city`** (`scene_mother_letter`) | Not duplicated verbatim in `mother_city` |
| Mother & Love drove to the station in the storm | **Ch. 4 `station`** (`love_station`) | No crash outcome, no oncoming headlights |
| **10:15 missed call**, phone flipped face-down ("5 min") | **Ch. 4 `station`** (`scene_call` — trimmed of crash spoiler!) | Zero `CAR_ROAD_BG_URL` crash bend, zero `brake` SFX |
| Scrolling past others & cropping himself out of photos | **Ch. 5 `valley`** (`scene_comparison`) | Not pre-spoiled in `love_valley` |
| Waking up alone in the **hospital** & shutting curtains | **Ch. 6 `swamp`** (`scene_hospital_rain`) | Crash mechanism still withheld until Ch. 7 |
| Replaying **voicemails** out of exhaustion, not coldness | **Ch. 6 `swamp`** (`love_swamp`) | Not repeated verbatim from `scene_hospital_rain` |
| **What happened on the road**: storm bend, oncoming headlights, white flash, **Karim survived**, grief hid memories | **Ch. 7 `fortress`** (`scene_truth`, **after Wrath is defeated**) | Zero crash visuals anywhere in Ch. 1–6 |
| **5:00 AM**: permission to live without daily punishment | **Ch. 8 `rooftop`** (`scene_rooftop`, merged single scene) | No duplicate `rooftop_moment` monologue right before it |
| Fear of walking into unfamiliar empty mornings | **Ch. 9 `void`** (`love_void` + `boss_despair_pre`) | — |
| Clock moves again; friend’s coffee message; reply & *"Good morning…"* | **Ch. 10 `ending`** (`scene_dawn`) | — |

---

## 4. Safe Trigger System Redesign (No Random / Mid-Action Interruptions)

### Why Current Triggers Break Flow (Measured in `src/game/levels.ts`)
Every current cutscene and ghost dialogue uses a blind horizontal tripwire (`player.x >= triggerX`), which can freeze the hero **mid-jump, falling, hurt, or fighting**:
- `woods/trig_scene_woods_echo` (`2780`): sandwiched between `charger@2500` and `watcher@3080`.
- `city/trig_scene_mother_letter` (`3550`): **160 px** from `watcher@3710`.
- `station/trig_scene_call` (`1340`): **117 px** from `spikes@1457`.
- `station/ghost_love_station` (`2360`): **30 px** from `spitter@2330`.
- `valley/trig_scene_comparison` (`4720`): **100 px** from `spitter@4620`.
- `valley/ghost_love_valley` (`3240`): **105 px** past `crumbleBridge@3135`.
- `city/ghost_mother_city` (`3020`), `fortress/ghost_mother_fortress` (`3030`), `rooftop/ghost_mother_rooftop` (`1920`): right beside moving platforms.
- `fortress/trig_scene_truth` (`5880`): **before** the Wrath boss arena (`6130..7280`).

### Proposed Trigger Types & Safety Guard
Extend `CutsceneTriggerDef` / `GhostEventDef` with explicit `triggerType`:
- `'interact'` — Player presses **`E` / `○` / Touch Interact** at a **shining physical world prop** (with subtle pulsing lantern ring, particle motes, and clear floating key prompt).
- `'zone'` — Safe, enemy-free sanctuary platform **only** when ALL safety guards pass (`onGround`, `!inCombat`, `!bossActive`, `hurtTimer <= 0`, `dashTimer <= 0`, no enemy within `360 px`, no active hazard directly beneath player).
- `'bossDefeated'` — Unlocks a glowing Memory Anchor (or queues calmly after the boss post-battle line once combat is over).
- `'doorOpen'` — Plays as a short seamless beat only when opening an area exit door (wired further in **T4**).
- `'itemUsed'` — Supported hook for future readable letters/items inside the Bag (**T8/T10**).

### Full Event Trigger Map (All 10 Areas)

| Area | Event ID | Type | Trigger / Physical Prop | Safety Note |
| --- | --- | --- | --- | --- |
| **prologue** | `ghost_prologue_mother` | `zone` | First meeting on bedroom floor (`x=600`) | Zero enemies/hazards; unlocks exit door after dialogue |
| **woods** | `ghost_love_woods` | `interact` | Glowing Lantern Echo where Love stands (moved cleanly to safe overlook before Woods mid-section) | No tripwire hijack; player approaches & presses Interact |
| **woods** | `trig_scene_woods_echo` | `interact` | **Shining Cracked Pocket Mirror Shrine** on safe raised shelf (`clear of charger@2500 & watcher@3080`) | Safe optional-feel focal point (or visually unmissable beacon) |
| **city** | `ghost_mother_city` | `interact` | **Mother’s Warm Teacup on Alley Bench** (shifted safely away from `movingPlatform@2820`) | First reveal of **Father’s death** & **Karim’s name** |
| **city** | `trig_scene_mother_letter` | `interact` | **Desk Lamp & Unopened Letter** in quiet alcove (shifted clear of `watcher@3710`) | Deepens late-night tea & work memory |
| **station** | `ghost_love_station` | `interact` | **Waiting Bench under Platform Lamp** (shifted clear of `spitter@2330`) | Love explains waiting outside in the storm |
| **station** | `trig_scene_call` | `interact` | **Ringing 10:15 Payphone / Desk Phone** (shifted clear of `spikes@1457`) | Trimmed `scene_call` — zero crash spoiler |
| **valley** | `ghost_love_valley` | `interact` | **Rain-Weathered Photo Frame** (shifted clear of `crumbleBridge@3135`) | Feeling behind vs others |
| **valley** | `trig_scene_comparison` | `interact` | **Open Torn Photo Album** (shifted clear of `spitter@4620`) | Cropping himself out of photos |
| **swamp** | `trig_scene_hospital_rain` | `interact` | **Curtained Window Frame in Ruined Arch** (safe dry stone deck) | Hospital morning & closing curtains |
| **swamp** | `ghost_love_swamp` | `interact` | **Glowing Voicemail Tape Recorder / Lantern** (before Apathy gate) | Emotional absolution; no duplicate facts |
| **fortress** | `ghost_mother_fortress` | `interact` | **Brass Key Brazier** (shifted clear of `movingPlatform@2825`) | Promises the truth *after* Wrath is defeated |
| **fortress** | `trig_scene_truth` | `bossDefeated` (`wrath`) | Fires **after Wrath is silenced** (glowing Road Memory Anchor spawned safely inside cleared arena, press `E` or calm beat after post-dialogue) | Fixes major story contradiction! |
| **rooftop** | `trig_scene_rooftop` (merged) | `interact` | **Dawn Ledge beside Mother & Love** (single unified interaction, no duplicate `rooftop_moment` monologue) | Clear of `movingPlatform@1805` |
| **void** | `ghost_love_void` | `zone` | Calm wide pre-arena sanctuary before Despair | Safe guard verified (`onGround`, no enemies) |
| **ending** | `scene_dawn` | `zone` (scripted ending) | Existing peaceful finale sequence | Kept intact |

> **Boss Pre/Mid/Post Dialogues**: Remain tied strictly to entering the locked boss arena / reaching mid-phase / silencing the boss (never interrupted by ambient cutscenes).
> **Existing Test Compatibility**: `src/game/rules.test.ts` checks that all 8 cutscene IDs exist, each has ≥5 beats with live actors, `scene_truth` has white flash, `scene_dawn` has `phoneMessage`, no `Karim`/`كريم` before `city`, and `mother_city` reveals `Karim`. Every single check stays **green**! (Because `scene_call` keeps 5+ beats after trimming the 2 crash-spoiler beats? Wait: `scene_call` currently has 7 beats — removing 2 spoiler beats leaves **5 beats** exact, keeping the `>= 5` test satisfied while we optionally replace the 2 trimmed beats with non-spoiling *rain on the station curb / car door closing* beats so pacing stays rich at 6–7 beats!)

---

## 5. Decisions Requested for Approval Gate 2

Please confirm before T3 code implementation begins:
1. **Approve the Single-Reveal Order & `scene_call` Spoiler Fix** (remove crash bend / oncoming headlights / `brake` SFX from Ch. 4 and move `scene_truth` strictly **after** defeating Wrath).
2. **Approve converting blind `triggerX` tripwires to safe `'interact'` physical props + `'bossDefeated'` + guarded `'zone'`** (with glowing pulsing visual beacons so players never miss them, plus zero mid-jump/mid-combat hijack).
3. **Preference for `scene_dawn` friend text (`phoneMessage`)**: Keep warm Egyptian colloquial phrasing or unify it to warm Modern Standard Arabic?
