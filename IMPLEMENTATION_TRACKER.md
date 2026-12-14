# Implementation Tracker — Lookout Cabin 3D Portfolio

> **Master Plan:** [docs/implementation-plan.md](./docs/implementation-plan.md)  
> **Setup Spec:** [docs/project-setup-plan.md](./docs/project-setup-plan.md)  
> **Tracker Rules:** [docs/tracker-plan.md](./docs/tracker-plan.md)  
> **Last Updated:** 2026-12-14

---

## A. Live Dashboard & Current Focus

- **Current Phase:** Phase 0 Complete → Ready for **Phase 1 (Cabin Greybox & Seated Camera)**
- **Next Up:** `1.1 Cabin Shell & Proportions` + `1.2 Prop Greybox Layout` + `1.3 Seated Mouse-Look Camera Rig`
- **Overall Progress:** `4 / 27` sub-phases complete (`15%`)

| Phase | Progress | Status |
| --- | --- | --- |
| **Phase 0:** Project Setup & Tracker | `4 / 4` | `DONE` |
| **Phase 1:** Cabin Greybox & Seated Camera | `0 / 4` | `TODO` |
| **Phase 2:** Outdoors, Sky & Day/Night Cycle | `0 / 4` | `TODO` |
| **Phase 3:** Interaction & Camera Transitions | `0 / 4` | `TODO` |
| **Phase 4:** Portfolio Content & UI Systems | `0 / 6` | `TODO` |
| **Phase 5:** Art Pass & Visual Cohesion | `0 / 4` | `TODO` |
| **Phase 6:** Loading Intro, Audio & Launch | `0 / 6` | `TODO` |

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
| `1.1` | Cabin Shell & Proportions | `TODO` | `src/scene/room/CabinShell.tsx` | Walls, floor, ceiling beams, window frame, and desk feel cozy and clip-free |
| `1.2` | Prop Greybox Layout | `TODO` | `src/scene/objects/GreyboxProps.tsx` | Pinboard, Map, Books, Lamp, and Quill/Paper blocks sit naturally in view |
| `1.3` | Seated Mouse-Look Camera Rig | `TODO` | `src/systems/CameraRig.tsx` | Smooth damped ~180° yaw, clamped pitch, plus mobile touch drag |
| `1.4` | Baseline Lighting & Iris Xe FPS Check | `TODO` | `src/scene/LookoutScene.tsx` | 60 FPS verified on Intel Iris Xe |

### Phase 2: Outdoors, Sky & Continuous Day/Night Cycle
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `2.1` | Centralized 240s Clock & Keyframes | `TODO` | `src/systems/dayNightClock.ts`, `src/content/timeKeyframes.ts` | Zero-allocation `sampleDayNightState(t)` wraps seamlessly |
| `2.2` | Procedural Sky Dome, Sun & Stars | `TODO` | `src/shaders/skyShader.ts`, `src/scene/outdoors/SkySystem.tsx` | Smooth gradient sky, moving sun disc, fading stars/moon |
| `2.3` | Layered Firewatch Mountains & Pines | `TODO` | `src/scene/outdoors/Landscape.tsx` | Layered misty mountain ridges + instanced pine forest outside window |
| `2.4` | Hybrid Dynamic Lighting Sync | `TODO` | `src/systems/SceneLighting.tsx` | Morning/Afternoon/Evening/Night flood cabin accurately with zero jumps |

### Phase 3: Interaction System & Camera Transitions
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `3.1` | Interaction State Machine | `TODO` | `src/stores/usePortfolioStore.ts` | `idle / flying / focused / returning` prevents input conflicts |
| `3.2` | GSAP Focus & Return Camera Flights | `TODO` | `src/systems/CameraRig.tsx`, `src/content/cameraPresets.ts` | Smooth ~1.2s position + slerp transitions on click & `Esc` return |
| `3.3` | Hover Cues & Keyboard Navigation | `TODO` | `src/scene/objects/InteractiveWrapper.tsx` | Cursor, subtle emissive outline/label, and `Tab`/`Esc` support |
| `3.4` | Interactive Desk Lamp | `TODO` | `src/scene/objects/DeskLamp.tsx` | Click toggles warm damped point light + bulb glow at any time of day |

### Phase 4: Portfolio Content & UI Systems
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `4.1` | Portfolio Content Data Layer | `TODO` | `src/content/profile.ts`, `experience.ts`, `projects.ts`, `credits.ts` | All text/links decoupled from 3D components |
| `4.2` | Pinboard (Obsidian Pushpin & Sticky-Note Graph) | `TODO` | `src/scene/objects/Pinboard.tsx`, `src/ui/PinboardOverlay.tsx` | 3D corkboard + interactive `d3-force` pushpin/string/sticky-note view |
| `4.3` | Experience Map (Career Trail) | `TODO` | `src/scene/objects/ExperienceMap.tsx`, `src/ui/MapOverlay.tsx` | Topographic trail map with clickable career milestones |
| `4.4` | Project Books (Hinged Open Animation + Reader) | `TODO` | `src/scene/objects/ProjectBooks.tsx`, `src/ui/BookReaderOverlay.tsx` | Slide-out, cover-open animation + two-page project reader |
| `4.5` | Quill, Contact Paper & Resend Email API | `TODO` | `src/scene/objects/ContactDeskSet.tsx`, `src/ui/ContactPaperOverlay.tsx`, `api/contact.ts` | Paper-integrated form delivers real email via `/api/contact` |
| `4.6` | Accessible "Quick View" 2D Fallback | `TODO` | `src/ui/QuickViewDrawer.tsx` | Full portfolio readable for recruiters in a hurry / screen readers |

### Phase 5: Art Pass & Visual Cohesion
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `5.1` | Asset Sourcing, Auditing & `gltf-transform` | `TODO` | `public/models/*`, `src/content/credits.ts` | Models compressed (<10 MB total) & logged in Section F |
| `5.2` | Unified Wood Textures & Palette Recolor | `TODO` | `public/textures/*`, `src/scene/*` | All props share unified Firewatch colors + soft contact shadows |
| `5.3` | Cozy Atmospheric Cabin Props | `TODO` | `src/scene/objects/*` | Radio, mug, binoculars, etc. enrich room without hurting FPS |
| `5.4` | Final Lighting & Keyframe Color Grading | `TODO` | `src/content/timeKeyframes.ts` | Sunset & Night look cinematic across final textured materials |

### Phase 6: Watchtower Loading Flight, Audio, Mobile & Launch
| ID | Sub-Phase | Status | Target Files | Done When |
| --- | --- | --- | --- | --- |
| `6.1` | Watchtower Parallax Loading & Window Zoom | `TODO` | `src/ui/LoadingOverlay.tsx` | Real asset progress + smooth zoom into cabin + Skip button |
| `6.2` | Subtle Postprocessing & Quality Toggle | `TODO` | `src/systems/Effects.tsx` | Bloom + Vignette in High mode; clean fallback in Low mode |
| `6.3` | Corner HUD (Time Scrubber, Mute, Credits, Quick View) | `TODO` | `src/ui/Hud.tsx`, `src/ui/CreditsModal.tsx` | Clean unobtrusive HUD working on desktop & mobile |
| `6.4` | Optional Ambient & Interaction Audio | `TODO` | `src/systems/audioManager.ts`, `public/audio/*` | Day/night crossfade + subtle SFX (muted/opt-in safely) |
| `6.5` | Mobile Touch, Cross-Browser & Iris Xe QA | `TODO` | All | 60 FPS desktop / 30–60 FPS mobile; responsive overlays |
| `6.6` | Vercel Production Deploy & Live Smoke Test | `TODO` | `vercel.json`, `.env` (Vercel) | Live URL + working `/api/contact` verified |

---

## F. Asset & Attribution Registry

*Record every external 3D model, texture, and audio file here as soon as downloaded.*

| Asset Name | Usage | Source URL | Author | License | Tris / Size | In `credits.ts`? |
| --- | --- | --- | --- | --- | --- | --- |
| *(None downloaded yet — Phase 5)* | — | — | — | — | — | — |

---

## G. Performance Benchmark Log (Intel Core i5-12500H / Iris Xe)

| Milestone | Date | FPS (Iris Xe) | Draw Calls | Triangles | Payload (MB) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Phase 0 Starter | 2026-12-14 | *Run `npm run dev` to check* | — | — | — | Production JS gzip ~454 kB |
| Phase 1 Greybox | — | — | — | — | — | Target: 60 FPS |
| Phase 2 Outdoors + Cycle | — | — | — | — | — | Target: 60 FPS |
| Phase 5 Art Pass | — | — | — | — | — | Target: <10 MB total |

---

## H. Session Handoff & Communication Log

- **2026-12-14 (Session 1):**
  - Created master plans (`docs/implementation-plan.md`, `docs/project-setup-plan.md`, `docs/tracker-plan.md`).
  - Locked design decisions `DEC-01` through `DEC-05` based on user input.
  - Executed **Phase 0**: Scaffolded Vite + React 19 + TypeScript + Tailwind v4 + R3F 9 + Drei 10 + GSAP + Zustand + `d3-force` + Resend + `leva` + `r3f-perf`; created folder architecture, `.env.example`, `api/contact.ts` stub, `vercel.json`, and verified `npm run build` + `npm run lint` pass with 0 errors.
  - **Your Action / Next Step:** Run `npm run dev` to verify the starter WebGL scene + `r3f-perf` overlay on your Iris Xe laptop (`http://localhost:5173`), and confirm when you are ready to begin **Phase 1 (Cabin Greybox & Seated Camera)**.
