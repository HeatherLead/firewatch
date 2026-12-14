# Implementation Plan — Firewatch-Inspired 3D Portfolio

> **Reference:** [Lookout cabin portfolio implementation plan.md](../Lookout%20cabin%20portfolio%20implementation%20plan.md)  
> **Target Hardware:** Intel Core i5-12500H, 16 GB RAM, Intel Iris Xe (60 FPS target) + mobile (30–60 FPS)  
> **Architecture Principle:** Single centralized day/night clock (`t ∈ [0, 1)`), zero React re-renders inside `useFrame`, data-driven content, and a unified interaction state machine.

---

## Phase Overview

| Phase | Name | Focus | Estimated Effort |
| --- | --- | --- | --- |
| **Phase 0** | Project Setup & Tracker | Repo scaffold, dependencies, folder structure, dev debug tools, tracker | 2–3 hrs |
| **Phase 1** | Cabin Greybox & Seated Camera | Room geometry, desk/prop placeholders, seated mouse-look rig, Iris Xe baseline | 6–10 hrs |
| **Phase 2** | Outdoors, Sky & Day/Night Cycle | Centralized 240s clock, keyframe interpolation, sky/fog/sun/stars, mountains, trees | 12–18 hrs |
| **Phase 3** | Interaction & Camera Transitions | Interaction state machine, hover/cursor feedback, GSAP focus/return, lamp toggle | 10–14 hrs |
| **Phase 4** | Portfolio Content & UI Systems | Obsidian-style Pinboard, Experience Map, Project Books, Contact Quill/Paper, Quick View | 20–30 hrs |
| **Phase 5** | Art Pass & Asset Integration | CC0/CC-BY 3D models, unified Firewatch palette/materials, wood textures, lighting polish | 12–20 hrs |
| **Phase 6** | Intro Flight, Audio & Launch Polish | Watchtower loading zoom, subtle postprocessing, mobile/touch support, optimization, Vercel deploy | 12–20 hrs |

---

## Phase 0: Project Setup & Tracker

*Detailed step-by-step commands and configs are in [project-setup-plan.md](./project-setup-plan.md).*

- **0.1 Repository & Toolchain Setup:** Initialize Vite + React 19 + TypeScript + Tailwind CSS, ESLint, Git, and `.env.example`.
- **0.2 Core 3D & App Dependencies:** Install `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `zustand`, `d3-force`, `lucide-react`, plus dev tools (`leva`, `r3f-perf`).
- **0.3 Directory & Starter Architecture:** Create `src/scene/`, `src/systems/`, `src/ui/`, `src/content/`, `src/stores/`, `src/shaders/`, `api/`, and `public/models/` with a minimal placeholder R3F `<Canvas>` rendering a test box at 60 FPS.
- **0.4 Implementation Tracker Creation:** Create `IMPLEMENTATION_TRACKER.md` at project root based on [tracker-plan.md](./tracker-plan.md) so every sub-phase, decision, asset license, and FPS check is tracked.

**Done when:** `npm run dev` boots cleanly, TypeScript compiles with zero errors, `r3f-perf` displays FPS on the Iris Xe laptop, and `IMPLEMENTATION_TRACKER.md` is live.

---

## Phase 1: Cabin Greybox & Seated Camera

*Goal: Lock in room proportions, window framing, desk layout, and camera comfort before spending time on art or shaders.*

- **1.1 Cabin Shell & Proportions (`src/scene/room/CabinShell.tsx`):**
  - Build walls, timber floorboards, ceiling beams, window frame/mullions, and large central desk using clean parametric box geometry (`BoxGeometry`).
  - Place a seated chair reference (camera eye height ~`1.15m–1.25m` above floor, positioned in front of the desk facing the main window).
  - Verify spatial ergonomics: nothing clips, desk edge feels natural at the bottom of the default view, and left/right walls comfortably hold the Pinboard and Experience Map within the ~180° horizontal arc.
- **1.2 Prop Greybox Layout (`src/scene/objects/GreyboxProps.tsx`):**
  - Place scaled placeholder blocks in their final layout positions:
    - **Center-Front:** Large Lookout Window (occupying most of the front wall).
    - **Left-Wall / Window-Left:** Pinboard (corkboard frame).
    - **Farther Left / Beside Pinboard:** Experience Map frame.
    - **Desk Right:** Stack/row of 3–5 Project Books + Desk Lamp.
    - **Desk Left:** Parchment Contact Paper + Inkwell/Quill placeholder.
- **1.3 Seated Mouse-Look Camera Rig (`src/systems/CameraRig.tsx`):**
  - Fixed eye position (`[0, 1.22, 1.05]` or tuned during 1.1).
  - Map normalized pointer coordinates (`-1..1`) to yaw (`±85°–90°`) and pitch (`+20°` up, `-30°` down).
  - Smoothly damp rotation every frame using `THREE.MathUtils.damp` (frame-rate independent).
  - Add touch-drag fallback so mobile/trackpad drag works smoothly.
- **1.4 Baseline Lighting & Performance Check:**
  - Temporary directional + hemisphere lights, capped DPR (`[1, 1.5]`), verify solid 60 FPS on Iris Xe with `r3f-perf`.

**Done when:** Sitting in the cabin and looking around with the mouse feels natural, cozy, and well-proportioned, with every future interactive zone comfortably visible.

---

## Phase 2: Outdoors, Sky & Continuous Day/Night Cycle

*Goal: Build the signature Firewatch vista outside the window driven by a single continuous 240-second clock.*

- **2.1 Centralized Clock & Keyframe Data (`src/systems/dayNightClock.ts`, `src/content/timeKeyframes.ts`):**
  - Single mutable/store-backed normalized progress `t ∈ [0, 1)` advancing by `delta / 240` per frame (plus pause/scrub controls in debug & optional UI widget).
  - Define 4 primary keyframes (Morning `0.00`, Afternoon `0.28`, Evening `0.58`, Night `0.82`)—or 6–8 fine-grained stops—storing:
    - Sky zenith, horizon, and sun-glow colors
    - Sun elevation & azimuth angle
    - Sun directional color & intensity
    - Hemisphere sky/ground colors & ambient intensity
    - Fog color & density (`FogExp2` or linear fog near/far)
    - Starfield opacity & moon opacity
    - Interior fill light warmth
  - Write a pure `sampleDayNightState(t, out)` function that interpolates smoothly (including Night → Morning wrap-around) into a pre-allocated object (zero GC allocations per frame).
- **2.2 Procedural Sky Dome, Sun & Stars (`src/scene/outdoors/SkySystem.tsx`):**
  - Custom lightweight GLSL gradient shader on a back-side sky sphere (`SphereGeometry`) reading uniform colors + sun direction from `sampleDayNightState`.
  - Visible sun disc/halo moving across the window arc.
  - Lightweight `Points` starfield + subtle crescent/full moon fading in cleanly during Evening → Night and fading out at Dawn.
- **2.3 Layered Firewatch Landscape (`src/scene/outdoors/Landscape.tsx`):**
  - 4–5 layered mountain silhouettes at increasing Z depths (custom stylized ridge meshes or layered alpha/SVG-textured planes) that pick up atmospheric fog naturally so each ridge separates in classic Firewatch pastel/orange/indigo depth.
  - Mid-ground terrain slope and **InstancedMesh** low-poly pine forest (`150–300` instances across a single draw call) framing the window view without modeling an unnecessary 360° world.
- **2.4 Hybrid Dynamic Lighting (`src/systems/SceneLighting.tsx`):**
  - One `DirectionalLight` (sun) casting a single `1024×1024` shadow map scoped tightly around the window & desk (optionally throttled to update every 2–3 frames if needed).
  - One `HemisphereLight` for ambient bounce.
  - Subtle interior bounce light synced to clock so Evening floods the wooden cabin with warm amber/orange and Night cools it into deep indigo/purple.

**Done when:** Watching a full 240s cycle (and scrubbing via Leva) produces smooth, cinematic transitions from sunrise → bright afternoon → Firewatch sunset → starry night with zero hitches or abrupt jumps.

---

## Phase 3: Interaction System & Camera Transitions

*Goal: Make the room interactive with clear visual cues, smooth GSAP camera flights, and the toggleable lamp.*

- **3.1 Interaction State Machine (`src/stores/useInteractionStore.ts`):**
  - States: `'idle' | 'flying' | 'focused' | 'returning'`.
  - Track `activeTarget`: `'pinboard' | 'map' | 'books' | 'book-detail' | 'contact' | null`, plus `selectedBookId`, `lampOn`, and `hoveredTarget`.
  - Guard against double-clicks or mouse-look interference while `status !== 'idle'`.
- **3.2 Focus Presets & GSAP Cinematic Rig (`src/systems/CameraRig.tsx`):**
  - Define exact camera `position` and `lookAt` target (converted to quaternion) for each interactive station (Pinboard, Experience Map, Books overview, Open Book close-up, Contact Paper).
  - On click: capture `savedIdleQuat`, lock mouse look, animate camera position + quaternion slerp via GSAP (`duration: ~1.1–1.2s`, `ease: 'power3.inOut'`).
  - On `Escape`, close button, or clicking outside: smoothly reverse back to the seated position and saved orientation (`returning` → `idle`).
- **3.3 Hover Feedback & Interactive Affordances (`src/scene/objects/InteractiveWrapper.tsx`):**
  - Reusable wrapper handling pointer enter/leave, cursor pointer state, subtle outline/emissive highlight or floating minimalist tooltip label (e.g., *"About & Links"*, *"Career Trail"*, *"Projects"*, *"Send a Note"*, *"Desk Lamp"*).
  - Keyboard accessibility: `1–5` or `Tab` cycling through stations + `Enter` to focus + `Esc` to exit.
- **3.4 Interactive Desk Lamp (`src/scene/objects/DeskLamp.tsx`):**
  - Always-mounted `PointLight` (intensity `0` when off so Three.js shaders never recompile mid-session) + bulb/shade emissive material.
  - Smoothly damp intensity & emissive glow on click; works at any time of day and dramatically lights the books, wood grain, and desk at Evening/Night.

**Done when:** Every station can be hovered, clicked, smoothly focused, exited with Esc/Close, and the lamp toggles smoothly with warm local illumination.

---

## Phase 4: Portfolio Content & Interactive UI Systems

*Goal: Implement all 4 core portfolio modules with data separated cleanly from 3D geometry.*

- **4.1 Content Data Layer (`src/content/`):**
  - `profile.ts` — Name, title, bio, photo/avatar, GitHub, LinkedIn, Resume URL, skills/tags, and graph links for the Pinboard.
  - `experience.ts` — Career stops (company/institution, role, dates, coordinates on map, summary, highlights, tech tags).
  - `projects.ts` — Array of projects (id, title, spine color, summary, problem solved, technical implementation, stack, screenshots, live/GitHub URLs).
  - `credits.ts` — Asset attributions & licenses.
- **4.2 Pinboard — Physical Obsidian Graph (Pushpins, Strings & Sticky Notes) (`src/scene/objects/Pinboard.tsx`, `src/ui/PinboardOverlay.tsx`):**
  - **3D Wall Presence:** Wooden-framed corkboard beside the window featuring physical pushpins connected by taut string lines, a pinned photo, and sticky notes visible from the chair.
  - **Focused Interactive Mode (Obsidian Pushpin Graph):** Smoothly transitions into an interactive `d3-force` graph styled like a tactile corkboard (warm cork/cedar tones, pushpins as graph nodes, yarn/string edges, and sticky notes / Polaroid photo cards attached to pins):
    - Center pin/card = Profile (photo, name, title, intro).
    - Connected pins & sticky notes = Skills, Links (GitHub, LinkedIn, Resume), Hobbies/Values.
    - Hovering a pin/note highlights its connected strings and neighboring pins; dragging moves pins smoothly; clicking opens the attached link or expands the sticky note.
- **4.3 Experience Map (`src/scene/objects/ExperienceMap.tsx`, `src/ui/MapOverlay.tsx`):**
  - **3D Wall Presence:** Topographic park-style trail map mounted beside the pinboard.
  - **Focused Interactive Mode:** Stylized SVG/canvas topographic map of the lookout region with a dashed hiking trail connecting career milestones (lookout stations/campsites/peaks).
  - Clicking a waypoint highlights the trail segment up to that milestone and opens a clean field-journal card with role, dates, impact, and technologies.
- **4.4 Project Books (`src/scene/objects/ProjectBooks.tsx`, `src/ui/BookReaderOverlay.tsx`):**
  - Generate books dynamically from `src/content/projects.ts` (spine color, title label, subtle size variation).
  - **Two-step or direct interaction:**
    - Clicking a book slides it out of the stack/row, rotates it toward the camera, and animates a hinged front cover (`BoxGeometry` pivoted at spine) opening via a reversible GSAP timeline.
    - Once open, fade in the styled two-page open-book HTML UI (left page: title, problem solved, stack badges, links; right page: technical implementation + screenshot carousel/preview).
    - Include Prev/Next project arrows while in book view + Close (`Esc`) to reverse the cover & slide-back animation.
- **4.5 Quill, Contact Paper & Email Backend (`src/scene/objects/ContactDeskSet.tsx`, `src/ui/ContactPaperOverlay.tsx`, `api/contact.ts`):**
  - **3D Desk Presence:** Parchment sheet, wooden pen/quill, and ink bottle on the left of the desk.
  - **Focused Mode:** Subtle quill hover/writing micro-animation + paper-integrated contact form (Name, Email, Message) with validation, loading/sent/error states, and hidden honeypot field.
  - **Backend (`api/contact.ts`):** Vercel serverless function calling Resend API (with basic IP/header rate guard and server-side `RESEND_API_KEY`).
- **4.6 Accessible "Quick View" 2D Fallback (`src/ui/QuickViewDrawer.tsx`):**
  - Clean modal/page toggle accessible from HUD (*"Quick View"*) or automatically offered if WebGL fails/user prefers reduced motion—renders Profile, Experience, Projects, Contact, and Credits in a crisp readable layout.

**Done when:** A visitor or recruiter can read your full bio/links, explore your career trail, inspect every project book, and send a real test email from the desk paper.

---

## Phase 5: Art Pass & Visual Cohesion

*Goal: Replace greybox placeholders with curated stylized 3D models, cohesive wood/paper textures, and Firewatch color harmony.*

- **5.1 Asset Sourcing, Auditing & Compression:**
  - Gather CC0 / CC-BY models from Quaternius, Kenney, Poly Pizza, and Sketchfab (pine trees, desk lamp/oil lantern, chair/stool details, binoculars, mug, radio, books/quill, lookout tower for intro).
  - Log every asset's name, author, URL, and license in `IMPLEMENTATION_TRACKER.md` and `src/content/credits.ts`.
  - Optimize with `gltf-transform` (Draco/Meshopt compression, resize textures ≤ 1024px, verify triangle budgets and inspect in glTF Viewer).
- **5.2 Unified Firewatch Material & Texture System:**
  - Apply 1K CC0 wood textures (Poly Haven / ambientCG) tinted to cohesive warm cedar/pine tones for cabin walls, beams, window sill, and desk.
  - Recolor/override imported prop materials where needed so everything shares one unified color palette (avoiding the "mismatched free asset" look).
  - Bake or place soft dark alpha-gradient shadow decals beneath desk props (lamp, books, mug, radio) to ground them without extra real-time shadow maps.
- **5.3 Atmospheric Cabin Props:**
  - Add non-interactive cozy details (firewatch radio, enamel mug, binoculars on windowsill, coiled rope/map tube) using low-poly props or instancing to elevate storytelling without hurting FPS.
- **5.4 Lighting & Color Grading Tuning:**
  - Fine-tune all 4 day/night keyframes against the actual textured interior and exterior vista so Sunset casts rich orange light across the wooden desk and Night makes the warm lamp glow invitingly.

**Done when:** The cabin looks like a single cohesive, art-directed Firewatch-inspired scene rather than a collection of separate placeholders.

---

## Phase 6: Watchtower Loading Flight, Audio, Mobile & Launch

*Goal: Deliver the cinematic entrance, responsive controls, rock-solid performance, and production deployment.*

- **6.1 Watchtower Loading & Window Zoom Intro (`src/ui/LoadingOverlay.tsx`, `src/systems/CameraRig.tsx`):**
  - Render an original, instant-loading **2D layered parallax SVG watchtower scene** (layered pine silhouettes, distant mountain ridges, glowing amber cabin window, subtle drifting chimney/smoke) synced to real `THREE.DefaultLoadingManager` progress—so the loader appears immediately with zero 3D wait.
  - Once assets finish loading, smoothly zoom/fly toward the glowing watchtower window and crossfade seamlessly into the 3D cabin camera settling into the seated desk perspective.
  - Provide a clear **"Skip Intro"** button (and respect `prefers-reduced-motion` / `?skipIntro=1`).
- **6.2 Subtle Postprocessing & Quality Presets (`src/systems/Effects.tsx`):**
  - Add restrained `@react-three/postprocessing` `Bloom` (just enough for sun halo, stars, and warm lamp bulb) + soft `Vignette`.
  - Implement `Quality: High / Low` toggle (and auto-detect weak GPUs): `Low` disables postprocessing, drops DPR to `1`, and disables dynamic shadow map.
- **6.3 HUD & Visitor Controls (`src/ui/Hud.tsx`):**
  - Minimal unobtrusive corner HUD:
    - Time-of-day indicator + optional scrubber/phase pills (Morning / Afternoon / Evening / Night) so visitors don't have to wait 4 minutes to see sunset/night.
    - Quick View toggle, Sound mute/unmute, Quality toggle, and Credits modal button.
- **6.4 Optional Spatial/Ambient Audio (`src/systems/audioManager.ts`):**
  - CC0 ambient forest wind/birds (day) crossfading to crickets/night wind (night), plus subtle lamp click, book page rustle, and paper focus SFX (muted by default or unlocked cleanly on first click).
- **6.5 Mobile, Cross-Browser & Iris Xe Verification:**
  - Test touch-drag look, responsive HTML overlays for Books/Pinboard/Map/Contact on 375px mobile viewports, and verify bundle size (<10 MB initial 3D payload) + FPS targets.
- **6.6 Production Deployment:**
  - Deploy to Vercel, configure `RESEND_API_KEY` environment variable, verify `/api/contact` in production, and run final Lighthouse & WebGL checks.

---

## Locked Design Decisions

1. **Pinboard (Obsidian Pushpin Graph):** Physical corkboard on the wall; when focused, opens an interactive `d3-force` graph where **pushpins** are nodes connected by **strings**, with **sticky notes, photo, and link cards** attached to pins.
2. **Watchtower Loading Intro:** Original **2D layered parallax SVG watchtower** (inspired by Firewatch twilight art, zero-wait initial load) that tracks real asset loading progress and zooms through the glowing tower window into the 3D seated cabin view (with Skip button).
3. **Visitor Time-of-Day Control:** Automatic 240s cycle + subtle corner HUD time scrubber / phase pills (Morning, Afternoon, Evening, Night).
4. **Contact Email Backend:** Vercel serverless function (`/api/contact.ts`) + **Resend** with honeypot & basic rate-limit guard for clean code and zero client-side bundle overhead.
5. **External Model Policy:** Never use ripped game assets; use CC0/CC-BY packs (Quaternius, Kenney, Poly Haven, Poly Pizza) + custom code geometry, recolored to a cohesive Firewatch palette and credited in a Credits modal.
