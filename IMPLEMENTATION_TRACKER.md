# Implementation Tracker — Lookout Cabin 3D Portfolio

> **Master Plan:** [docs/implementation-plan.md](./docs/implementation-plan.md)  
> **Setup Spec:** [docs/project-setup-plan.md](./docs/project-setup-plan.md)  
> **Tracker Rules:** [docs/tracker-plan.md](./docs/tracker-plan.md)  
> **Last Updated:** 2026-12-29

---

## A. Live Dashboard & Current Focus

- **Current Phase:** Phase 6 (`IN_PROGRESS`) — intro, quality settings, HUD and sound built; device testing and the live deploy remain
- **Next Up:** Replace the placeholder content (email, links, resume, projects, employers), test on a real phone and in Safari and Firefox, then deploy to Vercel (`6.6`)
- **Overall Progress:** `16 / 32` sub-phases `DONE` · `13` built and in `NEEDS_REVIEW` · `4.6` removed · `6.5` `IN_PROGRESS` · `6.6` `TODO`

| Phase | Progress | Status |
| --- | --- | --- |
| **Phase 0:** Project Setup & Tracker | `4 / 4` | `DONE` |
| **Phase 1:** Cabin Greybox & Seated Camera | `4 / 4` | `DONE` |
| **Phase 2:** Outdoors, Sky & Day/Night Cycle | `4 / 4` | `DONE` |
| **Phase 3:** Interaction & Camera Transitions | `4 / 4` built | `NEEDS_REVIEW` |
| **Phase 4:** Portfolio Content & UI Systems | `6 / 6` built | `NEEDS_REVIEW` |
| **Phase 5:** Art Pass & Visual Cohesion | `4 / 4` | `DONE` |
| **Phase 6:** Loading Intro, Audio & Launch | `4 / 6` built | `IN_PROGRESS` |

---

## B. Status Legend

`TODO` · `IN_PROGRESS` · `NEEDS_REVIEW` · `CHANGED` · `BLOCKED` · `DONE`

---

## C. Change Requests & Ideas Inbox (`CR-xx`)

*Add new ideas, scope adjustments, or visual tweaks here anytime (or tell me in chat) and we will sync them into the active phases.*

| ID | Date | Requested Change | Target Phase | Status | Notes / Resolution |
| --- | --- | --- | --- | --- | --- |
| `CR-01` | 2026-12-14 | Pinboard styled as an Obsidian-style graph where **pushpins** are nodes connected by **strings**, with **sticky notes, images, and links** attached to pins | Phase 4 (`4.2`) | `APPROVED` | Incorporated into `implementation-plan.md` & `DEC-01` |
| `CR-02` | 2026-12-14 | Watchtower loading screen zooming into the cabin window into the seated camera view | Phase 6 (`6.1`) | `APPROVED` | Using instant-load 2D layered parallax SVG watchtower zooming into the 3D window (`DEC-02`) |
| `CR-03` | 2026-12-14 | Corner HUD time-of-day control so visitors can preview Morning, Afternoon, Evening, Night immediately | Phase 6 (`6.3`) | `APPROVED` | Incorporated (`DEC-03`) |
| `CR-04` | 2026-12-14 | Live `/tracker` dashboard route reading `IMPLEMENTATION_TRACKER.md` in real time | Phase 0 (`0.4`) | `DONE` | Built lazy-loaded `TrackerDashboard` + `parseTrackerMarkdown` with Vite `?raw` HMR |
| `CR-05` | 2026-12-14 | 2-pane front window (75% height), windows on right & back walls, desk flush to front wall, Experience Map moved to front-right pier, Pinboard connecting strings, and first-person right-hand pointer | Phase 1 (`1.1–1.3`) | `DONE` | Implemented in `CabinShell`, `GreyboxProps`, `VisitorHand`, and `cameraPresets` |
| `CR-06` | 2026-12-14 | Left-wall cabin door before Pinboard, desk anchored to left-front corner, horizontal stacked Project Books, and back-right corner bed | Phase 1 (`1.1–1.3`) | `DONE` | Implemented and expanded under `CR-07` |
| `CR-07` | 2026-12-14 | Double cabin size (`7.6m × 6.4m × 3.1m`), scale desk/props and both boards to `0.68x` | Phase 1 (`1.1–1.3`) | `DONE` | Superseded/refined by `CR-08` |
| `CR-08` | 2026-12-14 | Resize cabin to `0.7x` (`5.4m × 4.5m × 2.75m`), move door to front-right wall, halve window widths, front wall layout `2-pane window → board → window`, add left-wall window where door was | Phase 1 (`1.1–1.3`) | `DONE` | Implemented across `CabinShell`, `GreyboxProps`, and `cameraPresets` |
| `CR-09` | 2026-12-14 | Add back-wall kitchenette/stove, small couch beside desk (with door swing clearance), bed corner shelf, bedside chair, and lock eyeHeight `1.19` / maxYaw `115°` | Phase 1 (`1.1–1.3`) | `DONE` | Refined under `CR-10` |
| `CR-10` | 2026-12-14 | Move chair to space next to right-wall door, lengthen couch (`1.8m`), build Firewatch-style kitchen (potbelly stove + flue, white stove, cream counter/sink, water jug, high window shelf) + center wooden table (`[0, 0, 0.05]`) | Phase 1 (`1.1–1.3`) | `DONE` | Updated `CabinFurniture.tsx` and centered rug under table in `CabinShell.tsx` |
| `CR-11` | 2026-12-14 | Limit close tall trees to max 3 on right/back windows, shrink distant trees along bottom/sides of 4-layer mountains, drive sun & moon position + intensity by time, and use smooth linear 4-phase transitions | Phase 2 (`2.1–2.4`) | `DONE` | Superseded and expanded into modular components under `CR-12` |
| `CR-12` | 2026-12-14 | Modularize outdoors into `MountainLayers`, `SmallTrees`, `BigTrees`, size-varying Sun/Moon (`SkySystem`), `Animals` (stag, wolf, gliding birds), `OutdoorsObjects` (distant watchtower, utility poles/lines, rocks), and a big animated `Wildfire` outside the left window | Phase 2 (`2.1–2.4`) | `DONE` | Split cleanly into `src/scene/outdoors/*` |
| `CR-13` | 2026-12-14 | Move Wildfire far behind Layer 1 ridge (`[-44.6, 1.5, 59.3]`, `R ≈ 74m`) with warm fire-glow halo + towering smoke plume, reduce mountains to 1–2 primary layers with partial 3rd-layer peaks, and boost `SmallTrees` to ~960 instanced pines | Phase 2 (`2.3`) | `DONE` | Refined under `CR-14` |
| `CR-14` | 2026-12-14 | Optimize `SmallTrees` from ~30k triangles down to ~192 triangles using 2 seamless 360° procedural pine-silhouette `CanvasTexture` bands, and reduce `Wildfire` scale & particle counts | Phase 2 (`2.3`) | `DONE` | Updated `SmallTrees.tsx` & `Wildfire.tsx` |
| `CR-15` | 2026-12-14 | Add tree variety (Christmas spruce, slender fir, windswept pine, dead snag + far zig-zag ridge line), sculpt 3D faceted Firewatch mountain massifs + detailed overhanging wolf/stag rock cliffs, and hide birds at Night | Phase 2 (`2.3`) | `DONE` | Refined mountain layering under `CR-16` |
| `CR-16` | 2026-12-14 | Replace isolated mountain pyramids with 2 smooth sculpted Firewatch ridge silhouette layers (`R = 58m, 92m`) featuring painted sunlit/shaded ridge facets and intentional side peaks with open center valley saddles | Phase 2 (`2.3`) | `DONE` | Superseded by true 3D connected painterly terrain under `CR-17` |
| `CR-17` | 2026-12-14 | Redesign mountains as 3 connected 3D faceted Firewatch mountain range bands with asymmetrical massifs, sharp ridgelines, deep valleys, and a custom painterly atmospheric perspective + valley-mist GLSL shader (`mountainShader.ts`) | Phase 2 (`2.3`) | `DONE` | Optimized & refined under `CR-18` |
| `CR-18` | 2026-12-14 | Cut `MountainLayers` triangles by ~80% (~912 tris across 3 ranges), replace distant watchtower with an animated cascading cliff `Waterfall`, and fix `SmallTrees` aspect ratio + day/night `MeshBasicMaterial` tinting | Phase 2 (`2.3`) | `NEEDS_REVIEW` | Updated `MountainLayers.tsx`, `OutdoorsObjects.tsx`, `SmallTrees.tsx`, `Landscape.tsx` |
| `CR-19` | 2026-12-14 | Make `ProjectBooks` dynamic & individually clickable with printed project spines + right-hand grab/lift/open animation + `BookReaderOverlay`; add live 3D quill writing animation + `ContactPaperOverlay` + Enter/Send parchment-to-envelope fold & red wax seal | Phase 3 (`3.4`) | `DONE` | Refined under `CR-20` |
| `CR-20` | 2026-12-14 | Keep contact paper flat & seamless from start, add graybox open envelope + wooden/brass rubber stamp + Enter-triggered fold -> insert into envelope -> close -> stamp animation; move `projectBooks` toward wall & eliminate forward-slide hover jitter; replace oversized `<Html>` tooltips with compact top-middle HUD pill | Phase 3 (`3.4`) | `DONE` | Updated `ContactDeskSet.tsx`, `ContactPaperOverlay.tsx`, `ProjectBooks.tsx`, `InteractiveWrapper.tsx`, `FocusHud.tsx`, `cabinConfig.ts`, `cameraPresets.ts`, `usePortfolioStore.ts` |
| `CR-21` | 2026-12-14 | End-of-day Phase 3 Part 1 refactor: centralize cursor management in `FocusHud.tsx`, convert `VisitorHand.tsx` to zero-render transient `useFrame` reads, remove dead `hintPosition` props, modularize `ProjectBooks` (`objects/books/*`) & `ContactDeskSet` (`objects/contact/*`), and share `CONTACT_FOLD_DURATION_MS` | Phase 3 (`3.4`) | `NEEDS_REVIEW` | Modularized `src/scene/objects/books/*` and `src/scene/objects/contact/*`; optimized `VisitorHand.tsx` & `InteractiveWrapper.tsx` |
| `CR-22` | 2026-12-29 | Exterior does not look like Firewatch; waterfall looks artificial | Phase 5 | `NEEDS_REVIEW` | Rebuilt the vista: five haze-stepped ranges (`ridges.ts`), geometry pines (`PineBatch.tsx`), two-tier shader waterfall on a carved cliff (`fallsCliff.ts`, `waterfallShader.ts`), painted clouds, soft wildfire smoke, and one shared palette ramp (`atmosphere.ts` + `timeKeyframes.ts`). Sunset moved to `t = 0.56` so the sun is visible at Evening |
| `CR-23` | 2026-12-29 | Match Firewatch reference art: small waterfall at the right window edge, dense 2D far forest with 3D pines only up close, realistic sun and wildfire | Phase 5 | `NEEDS_REVIEW` | Drawn treelines and tree cards (`treeArt.ts`, `treelines.ts`, `TreeCards.tsx`), river (`river.ts`), corner stream on a bluff (`fallsCliff.ts`), sun and moon in `skyShader.ts`, flames and smoke in `fireShader.ts`, green Afternoon palette. Dead tree, stump and campfire GLBs are no longer used |
| `CR-24` | 2026-12-29 | Windows too tall, open the right half of the front window; empty meadow left of the river with animals visiting to drink; denser forest on the right; clouds in the sky | Phase 5 | `NEEDS_REVIEW` | Window height cut to 80% (`cabinConfig.ts`), hinged front window (`CasementWindow.tsx`), random stag/doe/bear/fox visits (`Riverbank.tsx`, `animalArt.ts`), 680 more tree cards right of the river, painted cumulus (`Clouds.tsx`, `cloudShader.ts`). Binoculars moved left so they do not cover the falls |
| `CR-25` | 2026-12-29 | Bare terrain left of the river; only deer and rabbits as land animals, moving naturally; right half of the front window opened from its middle; more clouds | Phase 5 | `NEEDS_REVIEW` | Grassy hillside with instanced tufts and stones (`meadowField.ts`, `MeadowSlope.tsx`, `meadowShader.ts`), 24-frame jointed deer walk tied to distance and hopping rabbits (`animalArt.ts`, `Riverbank.tsx`), pair of window leaves (`CasementWindow.tsx`), 57 CPU-baked clouds in three layers lit from the sun side (`cloudShader.ts`, `Clouds.tsx`). `WolfCliff.tsx` and `StagBluff.tsx` removed |
| `CR-26` | 2026-12-29 | Calmer meadow and animals, wildfire mostly behind a hill, lighter painted clouds; then the interior: more realistic lighting and textures in the Firewatch style | Phase 5 | `NEEDS_REVIEW` | Outdoors: `meadowField.ts`, `treeCardShader.ts`, `ridges.ts`, `cloudShader.ts`; clouds no longer vanish on hot reload (`instancing.ts`). Indoors: daylight from the five windows with bounce and corner shading (`cabinLighting.ts`), sun beams and dust (`SunShafts.tsx`), painted and worn board textures (`woodSurfaces.ts`, `BoardPanel.tsx`), wood grain and cloth on furniture (`surfaceDetail.ts`), lantern light at night, bed with red blanket and pale bedding. Shaders compile in parallel before the first frame (`SceneWarmup.tsx`) |
| `CR-27` | 2026-12-29 | Clouds still too realistic: soft, light and completely thin, as in the sunset reference image | Phase 5 | `NEEDS_REVIEW` | Puffy clouds and the horizon cloud bank replaced by thin, see-through streaks in flat sky colors (`cloudShader.ts`, `Clouds.tsx`, `skyShader.ts`); the CPU-built cloud atlas is gone |
| `CR-28` | 2026-12-29 | Cabin interior closer to the Firewatch reference images: better letter, lamp, couch and props; the hand looks thin and bad; evening and night too dark inside | Phase 5 | `NEEDS_REVIEW` | Modelling kit (`room/kit.ts`, `KitMesh.tsx`) for a cushioned couch and armchair (`seating.ts`), red task lamp (`DeskLamp.tsx`), fire finder stand replacing the coffee table (`FireFinder.tsx`, `CenterTable.tsx` removed), green kitchen with a full shelf (`Kitchenette.tsx`), wall decor (`WallDecor.tsx`), curled letter and airmail envelopes (`contact/Stationery.tsx`), checked quilt and throw, striped rug. New sculpted hand with watch and flannel sleeve (`scripts/build-visitor-hand.mjs`, `VisitorArm.tsx`). Pale wainscot, more window light and a ceiling bulb from dusk to dawn (`CeilingBulb.tsx`) |
| `CR-29` | 2026-12-29 | Remove the yellow shield-and-tree logo everywhere; fewer triangles inside and outside without losing quality | Phase 5 | `NEEDS_REVIEW` | Logo removed from the fire finder, letterhead and pennant (`FireFinder.tsx`, `paperTextures.ts`). Outdoor geometry that no cabin window can see, or that a nearer hill hides, is dropped at build time (`visibility.ts`, `ridges.ts`, `MountainLayers.tsx`, `treelines.ts`, `SmallTrees.tsx`, `BigTrees.tsx`, `meadowField.ts`). Fewer segments on cabin props with exact cushion normals (`room/kit.ts`), lighter hand model, board walls merged per finish (`BoardPanels.tsx` replaces `BoardPanel.tsx`) |
| `CR-30` | 2026-12-29 | Delete the 25 unused models; lamp faces the visitor; smaller deer and rabbits; remove the station shortcut buttons | Phase 5 | `NEEDS_REVIEW` | 25 `.glb` files removed from `public/models`; `DeskLamp.tsx` turned toward the seated camera; `Riverbank.tsx` deer 36% and rabbits 48% smaller; numbered buttons removed from `FocusHud.tsx` (keys 1–4 and clicking the objects still work) |
| `CR-31` | 2026-12-29 | Use `public/loading.jpg` as the loading screen instead of the drawn watchtower | Phase 6 (`6.1`) | `NEEDS_REVIEW` | `LoadingOverlay.tsx` zooms into a window of the picture. It appears to be Firewatch artwork, which conflicts with `DEC-05`: get permission or swap it before launch. The drawn version is kept, unused, in `src/ui/intro` |
| `CR-32` | 2026-12-29 | Remove the Quick View and quality buttons; `/tracker` in development only | Phase 6 (`6.3`) | `NEEDS_REVIEW` | Both buttons removed from `Hud.tsx` (`Q` and "Read without 3D" still open Quick View; low quality is still picked automatically). `/tracker` and its chunk are left out of production builds |
| `CR-33` | 2026-12-29 | Remove Quick View completely; loading screen shows only the name, in Poppins; open in the afternoon | Phase 6 | `NEEDS_REVIEW` | `QuickViewDrawer.tsx`, its key and buttons removed, which retires `4.6`. Browsers without WebGL now see the name and an email link. Poppins is self-hosted (`@fontsource/poppins`). The clock starts at 0.27 (`dayClock.ts`) |
| `CR-34` | 2026-12-29 | Wider field of view on phones | Phase 6 (`6.5`) | `NEEDS_REVIEW` | Upright screens now see about 51° across instead of 38° (`MIN_HORIZONTAL_FOV`, `MAX_FOV` in `CameraRig.tsx`); desktop unchanged |

---

## D. Locked Design & Architecture Decisions (`DEC-xx`)

| ID | Topic | Decision | Rationale |
| --- | --- | --- | --- |
| `DEC-01` | Pinboard Graph | Physical corkboard on wall; focused mode renders interactive `d3-force` graph with **pushpins as nodes**, **yarn/string edges**, and **sticky notes / Polaroid photo / link cards** attached | Matches user vision of tactile Obsidian-style corkboard |
| `DEC-02` | Loading Intro | Instant-load **2D layered parallax SVG watchtower** (Firewatch twilight palette) tracking real asset progress, zooming through glowing tower window into 3D seated camera (with Skip button) | Zero 3D asset wait before loader renders; crisp at any DPR; avoids game-rip/model-wall rework |
| `DEC-03` | Time Control | Single 240s continuous clock (`t ∈ [0, 1)`) + subtle corner HUD time scrubber / phase pills | Lets recruiters test Sunset & Night without waiting 4 minutes |
| `DEC-04` | Contact Backend | Vercel serverless `/api/contact.ts` + **Resend** + honeypot field + server-side env keys | Clean code, zero client email SDK bloat, secure key handling |
| `DEC-05` | Asset Licensing | Original code geometry + CC0/CC-BY models (Quaternius, Kenney, Poly Haven, Poly Pizza) recolored to one Firewatch palette; zero ripped game files | Respects Campo Santo / Valve IP and demonstrates clean portfolio ethics |

---

## E. Phase & Sub-Phase Checklist

### Phase 0: Project Setup & Tracker
| ID | Sub-Phase | Status | Files / Artifacts | Done When |
| --- | --- | --- | --- | --- |
| `0.1` | Repo, Vite, React 19, TS, Tailwind, Git | `DONE` | `package.json`, `vite.config.ts`, `tsconfig.app.json`, `src/index.css`, `.gitignore` | `tsc -b && vite build` and `oxlint` pass with 0 errors |
| `0.2` | Core 3D & App Dependencies | `DONE` | `package.json` | R3F 9, Drei 10, Three, GSAP, Zustand, d3-force, Resend, Leva, r3f-perf installed |
| `0.3` | Folder Scaffold & Verification Canvas | `DONE` | `src/App.tsx`, `src/scene/LookoutScene.tsx`, `src/stores/usePortfolioStore.ts`, `api/contact.ts`, `.env.example` | Clean build & starter R3F canvas runs locally |
| `0.4` | Implementation Tracker Creation | `DONE` | `IMPLEMENTATION_TRACKER.md` | Living tracker created & synced with decisions |

### Phase 1: Cabin Greybox & Seated Camera
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `1.1` | Cabin Shell & Proportions | `DONE` | `src/scene/cabinConfig.ts`, `src/scene/room/*` | Modularized `CabinShell`, `WindowOpening`, `CabinDoor`, `ExteriorBalcony` |
| `1.2` | Prop Greybox Layout | `DONE` | `src/scene/furniture/*`, `src/scene/objects/*` | Split into modular furniture (`Couch`, `BedCorner`, `ArmChair`, `Kitchenette`, `CenterTable`) & station props (`Pinboard`, `ExperienceMap`, `ProjectBooks`, `DeskLamp`, `ContactDeskSet`) |
| `1.3` | Seated Mouse-Look Camera Rig | `DONE` | `src/systems/CameraRig.tsx` | Smooth damped ~180°+ yaw (`115°`), clamped pitch, plus mobile touch drag |
| `1.4` | Baseline Lighting & Iris Xe FPS Check | `DONE` | `src/scene/LookoutScene.tsx` | Verified in-browser with clean modular layout |

### Phase 2: Outdoors, Sky & Continuous Day/Night Cycle
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `2.1` | Centralized 240s Clock & Keyframes | `DONE` | `src/systems/dayNightClock.ts`, `src/content/timeKeyframes.ts` | Zero-allocation linear 4-phase `sampleDayNightState(t)` wraps seamlessly |
| `2.2` | Procedural Sky Dome, Sun & Stars | `DONE` | `src/shaders/skyShader.ts`, `src/scene/outdoors/SkySystem.tsx` | Smooth gradient sky, size-varying sun & moon, fading stars |
| `2.3` | Layered Firewatch Mountains, Trees & Landmarks | `DONE` | `src/shaders/mountainShader.ts`, `src/scene/outdoors/*` | Modularized `MountainLayers`, `SmallTrees`, `BigTrees`, `Animals`, `Waterfall`, `UtilityLine`, `Wildfire` |
| `2.4` | Hybrid Dynamic Lighting Sync | `DONE` | `src/systems/SceneLighting.tsx` | Morning/Afternoon/Evening/Night flood cabin smoothly with zero jumps |

### Phase 3: Interaction System & Camera Transitions
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `3.1` | Interaction State Machine | `NEEDS_REVIEW` | `src/stores/usePortfolioStore.ts` | `idle / flying / focused / returning` prevents input conflicts |
| `3.2` | GSAP Focus & Return Camera Flights | `NEEDS_REVIEW` | `src/systems/CameraRig.tsx`, `src/content/cameraPresets.ts` | Smooth ~1.05s position + slerp transitions on click & `Esc` return |
| `3.3` | Hover Cues & Keyboard Navigation | `NEEDS_REVIEW` | `src/scene/objects/InteractiveWrapper.tsx`, `src/ui/FocusHud.tsx` | Pointer cursor, damped hover scale, floating label pill, and `1–4` / `Esc` / `L` keys |
| `3.4` | Interactive Desk Lamp | `NEEDS_REVIEW` | `src/scene/objects/DeskLamp.tsx` | Always-mounted PointLight smoothly damps warm pool illumination & bulb glow on click or `L` |

### Phase 4: Portfolio Content & UI Systems
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `4.1` | Portfolio Content Data Layer | `NEEDS_REVIEW` | `src/content/profile.ts`, `experience.ts`, `projects.ts`, `credits.ts` | All text/links decoupled from 3D components |
| `4.2` | Pinboard (Obsidian Pushpin & Sticky-Note Graph) | `NEEDS_REVIEW` | `src/scene/objects/Pinboard.tsx`, `src/ui/PinboardOverlay.tsx` | 3D corkboard + interactive `d3-force` pushpin/string/sticky-note view |
| `4.3` | Experience Map (Career Trail) | `NEEDS_REVIEW` | `src/scene/objects/ExperienceMap.tsx`, `src/ui/MapOverlay.tsx` | Topographic trail map with clickable career milestones |
| `4.4` | Project Books (Hinged Open Animation + Reader) | `NEEDS_REVIEW` | `src/scene/objects/ProjectBooks.tsx`, `src/ui/BookReaderOverlay.tsx` | Slide-out, cover-open animation + two-page project reader |
| `4.5` | Quill, Contact Paper & Resend Email API | `NEEDS_REVIEW` | `src/scene/objects/ContactDeskSet.tsx`, `src/ui/ContactPaperOverlay.tsx`, `api/contact.ts` | Paper-integrated form delivers real email via `/api/contact` |
| `4.6` | Accessible "Quick View" 2D Fallback | `CHANGED` | Removed (`CR-33`) | Full portfolio readable for recruiters in a hurry / screen readers |

### Phase 5: Art Pass & Visual Cohesion
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `5.1` | Asset Sourcing, Auditing & GLB Optimization | `DONE` | `public/models/*`, `src/content/credits.ts` | 29 CC0/CC-BY GLBs welded & simplified (`537.5 KB → 346.3 KB`, `7,241 → 5,181` 1x tris) |
| `5.2` | Unified Wood Textures & Palette Recolor | `DONE` | `src/scene/materials/cabinTextures.ts`, `src/scene/objects/RecoloredModel.tsx`, `src/scene/*` | Two-tone blue & cedar walls, framed windows, wood door & GLB props recolored to Firewatch palette + contact shadows |
| `5.3` | Cozy Atmospheric Cabin Props | `DONE` | `src/scene/objects/DeskAtmosphere.tsx`, `src/scene/objects/ContactDeskSet.tsx`, `src/scene/objects/DeskLamp.tsx`, `src/scene/objects/VisitorHand.tsx`, `src/scene/furniture/*`, `src/scene/room/*` | Sofa + pillows, center table + plant, desk lamp, inkwell/quill/paper/envelope, retro radio, mug, binoculars, armchair, cot, visitor hand, wood door, framed windows & pines integrated |
| `5.4` | Final Lighting & Keyframe Color Grading | `DONE` | `src/content/timeKeyframes.ts` | Sunset & Night look cinematic across final textured materials |

### Phase 6: Watchtower Loading Flight, Audio, Mobile & Launch
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `6.1` | Watchtower Parallax Loading & Window Zoom | `NEEDS_REVIEW` | `src/ui/LoadingOverlay.tsx`, `src/ui/intro/*`, `src/systems/CameraRig.tsx`, `src/scene/CabinCanvas.tsx` | Real asset progress + smooth zoom into cabin + Skip button |
| `6.2` | Subtle Postprocessing & Quality Toggle | `NEEDS_REVIEW` | `src/systems/Effects.tsx`, `src/systems/preferences.ts` | Bloom + Vignette in High mode; clean fallback in Low mode |
| `6.3` | Corner HUD (Time Scrubber, Mute, Credits, Quick View) | `NEEDS_REVIEW` | `src/ui/Hud.tsx`, `src/ui/TimeControl.tsx`, `src/ui/CreditsModal.tsx`, `src/systems/dayClock.ts` | Clean unobtrusive HUD working on desktop & mobile |
| `6.4` | Optional Ambient & Interaction Audio | `NEEDS_REVIEW` | `src/systems/audioManager.ts`, `src/systems/AudioDirector.tsx` (synthesized, no audio files) | Day/night crossfade + subtle SFX (muted/opt-in safely) |
| `6.5` | Mobile Touch, Cross-Browser & Iris Xe QA | `IN_PROGRESS` | All | 60 FPS desktop / 30–60 FPS mobile; responsive overlays. Checked in emulated phone sizes in Chrome only; real phones, Safari, Firefox and Iris Xe still to do |
| `6.6` | Vercel Production Deploy & Live Smoke Test | `TODO` | `vercel.json`, `.env` (Vercel) | Live URL + working `/api/contact` verified |

---

## F. Asset & Attribution Registry

*Record every external 3D model, texture, and audio file here as soon as downloaded.*

| Asset Name | Usage | Source URL | Author | License | Tris / Size | In `credits.ts`? |
| --- | --- | --- | --- | --- | --- | --- |
| `photo_frame.glb` | Study desk photo frame (`DeskAtmosphere.tsx`) | https://poly.pizza/m/89xZIizrRZ0 | Jarlan Perez | CC-BY 3.0 | 102 tris / 9.3 KB | Yes |
| `pencil_cup.glb` | Study desk pen/tool holder (`DeskAtmosphere.tsx`) | https://poly.pizza/m/4jSgnM5WWk | CreativeTrio | CC0 1.0 | 610 tris / 55.0 KB | Yes |
| `desk_clock.glb` | Study desk alarm clock (`DeskAtmosphere.tsx`) | https://poly.pizza/m/y5f363OS9C | CreativeTrio | CC0 1.0 | 458 tris / 43.1 KB | Yes |
| `coffee_cup.glb` | Center table coffee cup (`CenterTable.tsx`) | https://poly.pizza/m/fXHSaZrKxiI | Aaron Clifford | CC-BY 3.0 | 128 tris / 11.3 KB | Yes |
| `pushpin.glb` | 3D pushpins on Pinboard & Map (`Pinboard.tsx`, `ExperienceMap.tsx`) | https://poly.pizza/m/dZpKQs9NgKE | Kevin Lim | CC-BY 3.0 | 326 tris / 24.8 KB | Yes |
| `bed_cot.glb` | Corner lookout cot (`BedCorner.tsx`) | https://opengameart.org/content/furniture-low-poly | Quaternius | CC0 1.0 | 528 tris / 43.6 KB | Yes |
| `potted_plant.glb` | Corner potted cabin plant (`CabinFurniture.tsx`) | https://opengameart.org/content/furniture-kit | Kenney | CC0 1.0 | 60 tris / 9.0 KB | Yes |
| `radio_retro.glb` | Desk Two Forks field radio (`DeskAtmosphere.tsx`) | https://opengameart.org/content/furniture-kit | Kenney | CC0 1.0 | 432 tris / 46.3 KB | Yes |
| `visitor_hand_v4.glb` | Right hand (`VisitorArm.tsx`), built by `scripts/build-visitor-hand.mjs`; replaces `visitor_hand_v3.glb` | — | Ayush Bangar | Original | 2,559 tris / 47.8 KB | Yes (procedural geometry) |
| `inkwell.glb` & `quill_pen.glb` | Contact inkwell & feather quill (`DeskQuill.tsx`) | https://poly.pizza/m/mvIEvKJnmZ | scaranto | CC0 1.0 | 180 tris / 17.9 KB | Yes |
| `window_large.glb` | Multi-pane framed cabin windows (`primitives.tsx`) | https://poly.pizza/m/EipzkrS9nG | Quaternius | CC0 1.0 | 372 tris / 20.2 KB | Yes |
| `door_wood.glb` | Solid wood cabin door (`CabinDoor.tsx`) | https://opengameart.org/content/furniture-kit | Kenney | CC0 1.0 | 184 tris / 21.3 KB | Yes |
| `rock_largeA.glb`, `rock_tallA.glb`, `log_stackLarge.glb` | Valley cliff boulders & balcony firewood (`OutdoorsObjects.tsx`, `Waterfall.tsx`) | https://opengameart.org/content/nature-kit | Kenney | CC0 1.0 | 526 tris / 37.2 KB | Yes |
| Painterly Landscape Shaders & Feathered Pine Cards | Rolling valley heightfield, atmospheric mountain haze, backlit pines, waterfall (`src/shaders/*`, `src/scene/outdoors/*`) | — | Ayush Bangar | Original GLSL / Canvas | 0 MB external | Yes |
| Procedural Cabin & Prop Textures | Floor planks, wall paneling, desk oak, woven rug, cork, topo map, contact shadows | `src/scene/materials/cabinTextures.ts` | Ayush Bangar | Original Procedural Canvas | 0 MB external | Yes |

---

## G. Performance Benchmark Log (Intel Core i5-12500H / Iris Xe)

| Milestone | Date | FPS (Iris Xe) | Draw Calls | Triangles | Payload (MB) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Phase 0 Starter | 2026-12-14 | *Run `npm run dev` to check* | — | — | — | Production JS gzip ~454 kB |
| Phase 1 Greybox | — | — | — | — | — | Target: 60 FPS |
| Phase 2 Outdoors + Cycle | — | — | — | — | — | Target: 60 FPS |
| Phase 5 Art Pass | 2026-12-15 | *Check `r3f-perf` in dev* | ~215 (-39 instanced) | ~9,000 (-5.7k opt) | 0.35 MB GLBs | `InstancedPushpins`, `ExteriorBalcony` instancing & `@gltf-transform` weld/simplify |
| Exterior Nature Pass | 2026-12-15 | *Check `r3f-perf` in dev* | ~218 | ~16,500 | 0.42 MB GLBs | Rolling heightfield terrain, feathered alpha-card pine groves (`foliageShader`), fractured mountain haze (`mountainShader`), HDR `Bloom` + ACES `ToneMapping` |
| Exterior Rebuild (`CR-22`) | 2026-12-29 | ~89 uncapped vs ~81 before (1920x1050, AMD Radeon iGPU; Iris Xe not measured) | ~280 | ~107,000 | No new assets | Outdoors drawn after the cabin, near to far, sky last (`DRAW_ORDER`) |
| 2D Forest Pass (`CR-23`) | 2026-12-29 | ~83 uncapped vs ~89 for the pre-`CR-22` build in the same run (1920x1050, AMD Radeon iGPU) | ~285 | ~45,000 | No new assets | Far forest is 10 treeline strips plus tree cards |
| Windows, Riverbank & Clouds (`CR-24`) | 2026-12-29 | ~88 uncapped vs ~101 for the pre-`CR-22` build in the same run (1920x1050, AMD Radeon iGPU) | ~301 | ~49,000 | No new assets | Cloud atlas is blurred once per layer; blurring every puff froze start-up for ~6 s |
| Meadow, Animals & Clouds (`CR-25`) | 2026-12-29 | ~74 uncapped vs ~88 for the pre-`CR-22` build in the same run (1920x1050, AMD Radeon iGPU) | ~296 | ~70,500 | No new assets | Ridge vertices are computed once and reused (`ridgeVertices`); re-deriving them per grass tuft blocked start-up for ~8 s in dev |
| Interior Lighting & Textures (`CR-26`) | 2026-12-29 | ~141 uncapped vs ~168 for the pre-`CR-22` build in the same run (1920x1050, AMD Radeon iGPU) | ~172–335 | ~50,000–60,000 | No new assets | Shadows redraw every third frame; longest start-up freeze ~0.5 s, was ~4.5 s before `SceneWarmup` and ~1.4 s in the pre-`CR-22` build |
| Cabin Props, Hand & Evening Light (`CR-28`) | 2026-12-29 | ~67 uncapped vs ~59 for the `CR-27` build, alternating runs on a busy machine (1920x1050, AMD Radeon iGPU) | ~150–332 | ~53,000–114,000 | +84 KB (hand) | Props merge into one draw call per surface type |
| Triangle Reduction (`CR-29`) | 2026-12-29 | ~86 uncapped vs ~84 for the `CR-28` build, within noise; measured before the board walls were merged (1920x1050, AMD Radeon iGPU) | ~94–292 | ~27,500–62,000 | −36 KB (hand) | Whole scene 90,980 → 57,688 triangles, shadow casters 32,337 → 19,293, meshes 305 → 284 |
| Phase 6 Intro, HUD & Audio | 2026-12-29 | ~57–62 uncapped vs ~53–55 for the build before it, alternating runs on a busy machine (1920x1050, AMD Radeon iGPU) | unchanged | unchanged | First script 623 KB → 103 KB gzip; the 3D code (~460 KB) loads behind the intro | Cabin still takes about as long to appear (~8 s vs ~6.5 s in the same runs), now with the intro on screen in under 1 s |

---

## H. Session Handoff & Communication Log

- **2026-12-14 (Session 1):**
  - Created master plans (`docs/implementation-plan.md`, `docs/project-setup-plan.md`, `docs/tracker-plan.md`).
  - Locked design decisions `DEC-01` through `DEC-05` based on user input.
  - Executed **Phase 0**: Scaffolded Vite + React 19 + TypeScript + Tailwind v4 + R3F 9 + Drei 10 + GSAP + Zustand + `d3-force` + Resend + `leva` + `r3f-perf`; created folder architecture, `.env.example`, `api/contact.ts` stub, `vercel.json`, and verified `npm run build` + `npm run lint` pass with 0 errors.
- **2026-12-14 (Session 4 — Phase 3 Interaction System & Camera Transitions):**
  - Implemented `usePortfolioStore.ts` interaction state machine (`idle`, `flying`, `focused`, `returning`), `cameraPresets.ts` focus views for Pinboard, Experience Map, Project Books, and Contact Paper, and GSAP position + quaternion slerp transitions in `CameraRig.tsx`.
  - Built `InteractiveWrapper.tsx` (unified hover tracking + subtle damped scale) + `FocusHud.tsx` (centralized cursor state, top-middle compact hover/focus pill, `Esc` return, `1–4` quick-focus, `L` lamp) and upgraded `DeskLamp.tsx` with an always-mounted damped warm `PointLight` + emissive bulb.
  - Modularized data-driven individually clickable `ProjectBooks` (`src/content/projects.ts` + `src/scene/objects/books/*`) with printed spine titles, right-hand reach (`VisitorHand.tsx` running zero-re-render transient `useFrame` updates), hinged GSAP open animation, and `BookReaderOverlay.tsx`.
  - Modularized Contact station (`src/scene/objects/contact/*` + `ContactDeskSet.tsx` + `ContactPaperOverlay.tsx`): seamless flat letter paper, open envelope, rubber stamp + ink pad, live typing quill (`DeskQuill.tsx`), and Enter-triggered fold → insert into envelope → close → stamp choreography.
  - **Your Action / Next Step:** Review changes tomorrow and share the next set of Phase 3 Part 2 adjustments before we polish Phase 4 (Portfolio Content & UI Systems).
- **2026-12-15 (Session 5 — Phase 4 Portfolio Content & UI Systems):**
  - Held remaining Phase 3 micro-interaction tweaks per user request and completed Phase 4 (`4.1–4.6`).
  - Created decoupled portfolio content files: `src/content/profile.ts`, `src/content/experience.ts`, and `src/content/credits.ts` alongside `src/content/projects.ts`.
  - Built `PinboardOverlay.tsx` with an interactive `d3-force` Obsidian-style pushpin, yarn-string, and sticky-note corkboard graph (drag nodes, hover neighbor/string highlights, click to inspect/open links).
  - Built `MapOverlay.tsx` with a Firewatch-styled topographic career trail SVG map, clickable sector waypoints, highlighted trail progress, and Prev/Next field journal details.
  - Hardened `api/contact.ts` & `ContactPaperOverlay.tsx` with email/length validation and in-memory IP rate limiting, and built `QuickViewDrawer.tsx` (`Q` shortcut + HUD button + WebGL fallback) rendering Profile, Experience, Projects, Contact, and Credits.
  - **Next Up:** Customize personal details in `src/content/profile.ts`, `experience.ts`, and `projects.ts`, visually test stations `1–4` + `Q`, and proceed to **Phase 5 (Art Pass & Visual Cohesion)** whenever ready.
- **2026-12-15 (Session 6 — Phase 5 Art Pass & Visual Cohesion):**
  - Marked Phase 4 `NEEDS_REVIEW` and completed Phase 5 (`5.1–5.4`) using a zero-external-payload procedural art pass.
  - Built cached `CanvasTexture` material suite (`src/scene/materials/cabinTextures.ts`) for cedar floor planks (eliminating 11 seam meshes), wall paneling, desk wood, woven Firewatch center rug, speckled corkboard, topographic map, and radial contact-shadow decals (`ContactShadowDecal.tsx`).
  - Downloaded & integrated 22 CC0 GLTF/GLB assets (~384 KB total) across furniture, nature, framed windows, wood door, sofa cushions, visitor hand, and contact stationery (`inkwell.glb`, `quill_pen.glb`, `paper_sheet.glb`, `envelope_desk.glb`) plus two-tone Firewatch slate-blue & cedar wood walls (`getBlueWallWoodTexture()` + `getDispatchPaperTexture()` + `getEnvelopeTexture()`).
  - Fitted exact-frame Kenney solid wood door (`door_wood.glb`), widened window frame embeds in `primitives.tsx` to seal door-side edge gaps, raised the cot height (`BedCorner.tsx`), and removed the corner bed shelf.
  - Added `table_books.glb`, `lantern_table.glb`, and `coffee_cup.glb` to `CenterTable.tsx`; raised `BedCorner.tsx` onto 0.25m cedar `WoodLegs`; replaced sofa cushions with baked `Poly by Google` plump cushions (`sofa_cushion.glb`) seated cleanly on `Y = 0.378`; upgraded `Pinboard.tsx` & `ExperienceMap.tsx` with 3D `pushpin.glb` pins plus Polaroid & sticky-note `CanvasTexture` prints.
  - Added study desk props (`photo_frame.glb` with Firewatch photo, `pencil_cup.glb`, `desk_clock.glb`), replaced the center table lantern with a bright open-cage glowing brass lantern & separated tabletop props so none overlap from the chair, and upgraded `CabinShell.tsx` with Poly Haven 1K CC0 PBR wood floor maps (`plank_flooring`), cedar baseboards, and Quaternius `rug_cabin.glb`.
  - Replaced the floor with a soft light honey-pine stylized Firewatch plank texture (`getFloorPlankTexture()` in `cabinTextures.ts`), kept all lookout windows closed & framed cleanly, baked a palm-down mirrored right hand (`visitor_hand_v3.glb`) fixing the 180° twist, and replaced the crumpled envelope with `envelope_v2.glb` (Jarlan Perez Posted Letter).
  - Optimized Phase 5 assets & code: ran `@gltf-transform` `weld`, `simplify`, `dedup`, `prune` across all 29 GLBs (`537.5 KB → 346.3 KB`, cutting ~5,300 in-scene triangles across `pushpin`, `window_large`, `visitor_hand_v3`, `bed_cot`, `envelope_v2`, `radio_retro`, `sofa_cushion`, `paper_sheet`), instanced pushpins (`InstancedPushpins.tsx`) and 24 balcony balusters (`ExteriorBalcony.tsx`), and lowered distant segment counts in `Kitchenette.tsx` & `CenterTable.tsx` (~5,750 tris & ~39 draw calls saved).
  - Tuned Morning/Afternoon/Evening/Night keyframes in `src/content/timeKeyframes.ts` to complement textured wood grain and warm Desk Lamp pools.
  - Upgraded exterior landscape (`Waterfall.tsx`, `Wildfire.tsx`, `SmallTrees.tsx`, `MountainLayers.tsx`, `BigTrees.tsx`, `LookoutScene.tsx`) with painterly Firewatch depth: replaced flat ground disc with a continuous rolling valley heightfield (`sampleValleyHeight`), removed cardboard cutout tree cylinders in favor of `102` instanced + `3` hero feathered alpha-card pines (`foliageShader.ts` with wind sway, backlit needle rim glow, and monotonic depth mist), increased mountain ridgelines (`176–204` segments with backlit ridge rim & height fog in `mountainShader.ts`), grounded waterfall boulders & valley rocks on the heightfield, and added `@react-three/postprocessing` `Bloom` + `Vignette` + ACES Filmic `ToneMapping`.
- **2026-12-29 (Phase 6 — Intro, HUD, Audio & Launch Preparation):**
  - Built `6.1`–`6.4`: watchtower intro that flies through the lit window, high/low quality with automatic lowering on slow computers, corner controls for time, lamp, sound, quality and credits, and synthesized day and night sound (off until switched on).
  - Phone layouts for the pinboard, map and books; taller view on upright screens; keyboard route to every station; fallback page if the 3D scene cannot load.
  - The contact form no longer reports success when an email was not delivered (`src/utils/sendDispatch.ts`).
  - Launch files: `vercel.json` headers, share image `public/og.jpg`, new favicon, `README.md`.
  - **Before launch:** placeholder content in `src/content/*` must be replaced; `/tracker` is reachable on the live site by anyone who knows the address.
