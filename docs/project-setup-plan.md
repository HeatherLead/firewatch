# Project Setup Details Plan

> **Environment Verified:** Node `v24.21.0`, npm `11.19.0`, Git `2.54.0.windows.1` on Windows (`d:\personal\firewatch`)

This document defines the exact packages, configuration, folder structure, and verification steps we will execute during **Phase 0 (Project Setup)**.

---

## 1. Tech Stack & Package Versions

| Layer | Package(s) | Purpose |
| --- | --- | --- |
| **Build & Framework** | `vite`, `react@^19`, `react-dom@^19`, `typescript` | Fast dev server, React 19 UI, strict TypeScript |
| **3D Engine** | `three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10` | WebGL rendering via R3F 9 (stable WebGL line) |
| **Postprocessing** | `@react-three/postprocessing`, `postprocessing` | Light Bloom & Vignette (toggleable in Low Quality mode) |
| **Animation** | `gsap` | Smooth camera focus/return timelines & book open animations |
| **State Management** | `zustand` | Lightweight global store (interaction state, lamp, quality, audio) |
| **Pinboard Graph** | `d3-force`, `@types/d3-force` | Obsidian-style force-directed node graph for Pinboard |
| **Styling & Icons** | `tailwindcss`, `@tailwindcss/vite`, `lucide-react` | HUD, Open Book UI, Quick View, Contact Paper, Map cards |
| **Email Backend** | `resend` (for `/api/contact.ts`) | Serverless contact form delivery on Vercel |
| **Dev & Tuning Tools** | `leva`, `r3f-perf` | Live FPS/draw-call monitor & day/night/lighting sliders (`?debug=1` or dev only) |
| **Asset CLI (on-demand)** | `@gltf-transform/cli` (devDependency or `npx`) | Compressing GLB/glTF models & resizing textures to ≤ 1K |

---

## 2. Step-by-Step Setup Sequence

### Step 1: Initialize Git & Vite Project
- Note: `d:\personal\firewatch` currently holds `Lookout cabin portfolio implementation plan.md` and `docs/`.
- Initialize Vite (`react-ts` template) cleanly in a temp staging subfolder or directly at root without overwriting `docs/` or the existing reference markdown.
- Initialize `git init` and create a clean `.gitignore` (`node_modules`, `dist`, `.env`, `.env.local`, `.vercel`, `*.log`).

### Step 2: Install Dependencies
- Install runtime packages:
  - `three @react-three/fiber@^9 @react-three/drei@^10 @react-three/postprocessing postprocessing`
  - `gsap zustand d3-force lucide-react resend`
- Install dev dependencies:
  - `@types/three @types/d3-force tailwindcss @tailwindcss/vite leva r3f-perf`

### Step 3: Configure TypeScript, Vite & Tailwind
- **`tsconfig.app.json`:** Enable `strict: true`, path alias `@/* -> src/*` for clean imports across `scene/`, `systems/`, `ui/`, `content/`.
- **`vite.config.ts`:**
  - Configure `@tailwindcss/vite` plugin.
  - Configure path alias `@` resolving to `./src`.
  - Add `assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr']` if needed (static assets in `public/models/` are served directly by URL).
- **`src/index.css`:**
  - Configure Tailwind v4 import (`@import "tailwindcss";`) and Firewatch-inspired CSS theme tokens (warm amber, burnt sienna, forest pine, deep twilight indigo, parchment cream) + readable display/body fonts.

### Step 4: Scaffold Folder Architecture
```text
d:\personal\firewatch\
├── api/
│   └── contact.ts                 # Vercel serverless function (Resend + honeypot + rate check)
├── docs/
│   ├── implementation-plan.md     # Master phased plan
│   ├── project-setup-plan.md      # This setup specification
│   └── tracker-plan.md            # Tracker design & communication protocol
├── public/
│   ├── models/                    # Compressed .glb models (added in Phase 5 / intro)
│   ├── textures/                  # 1K CC0 wood/cork/paper textures
│   ├── audio/                     # Optional CC0 ambient & SFX files
│   └── favicon.svg
├── src/
│   ├── content/                   # Pure data files (decoupled from 3D)
│   │   ├── profile.ts             # Pinboard bio, links, Obsidian graph nodes/edges
│   │   ├── experience.ts          # Career trail milestones & map coordinates
│   │   ├── projects.ts            # Project Books content & metadata
│   │   ├── timeKeyframes.ts       # Morning, Afternoon, Evening, Night lighting/sky data
│   │   └── credits.ts             # Asset attributions & licenses
│   ├── scene/
│   │   ├── LookoutScene.tsx       # Main R3F scene composition root
│   │   ├── room/                  # Cabin walls, floor, ceiling, window frame, desk
│   │   ├── outdoors/              # Sky dome shader, sun, stars, layered mountains, trees
│   │   └── objects/               # Pinboard, Map, ProjectBooks, Lamp, Quill/Paper, props
│   ├── systems/
│   │   ├── dayNightClock.ts       # Centralized 240s clock + smooth keyframe interpolation
│   │   ├── CameraRig.tsx          # Seated mouse-look + GSAP focus/return transitions
│   │   ├── SceneLighting.tsx      # Sun directional, hemisphere, lamp light sync
│   │   └── Effects.tsx            # Toggleable bloom & vignette
│   ├── shaders/
│   │   └── skyShader.ts           # Lightweight Firewatch gradient sky GLSL
│   ├── stores/
│   │   └── usePortfolioStore.ts   # Interaction state, active target, lampOn, quality, time debug
│   ├── ui/
│   │   ├── Hud.tsx                # Time indicator/scrubber, Quick View, Quality, Mute, Credits
│   │   ├── LoadingOverlay.tsx     # Watchtower loading progress & Skip button
│   │   ├── PinboardOverlay.tsx    # Interactive Obsidian-style graph overlay
│   │   ├── MapOverlay.tsx         # Interactive career trail map panel
│   │   ├── BookReaderOverlay.tsx  # Open book two-page project reader
│   │   ├── ContactPaperOverlay.tsx# Paper-styled contact form
│   │   ├── QuickViewDrawer.tsx    # Accessible 2D portfolio fallback
│   │   └── CreditsModal.tsx       # Asset licenses & Firewatch inspiration notice
│   ├── App.tsx                    # Canvas wrapper + WebGL fallback + UI overlays
│   └── main.tsx
├── .env.example                   # RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL
├── IMPLEMENTATION_TRACKER.md      # Live progress, decisions, change requests, FPS logs
├── Lookout cabin portfolio implementation plan.md
├── package.json
├── tsconfig.json
└── vercel.json                    # Optional headers/routes for SPA + /api/*
```

### Step 5: Starter Verification Shell
- Render a minimal R3F `<Canvas dpr={[1, 1.5]} shadows>` inside `App.tsx` with:
  - A stylized orange test cube and ground plane.
  - `Perf` from `r3f-perf` visible when `?debug=1` (or in `import.meta.env.DEV`).
  - Verify `npm run build` and `npm run dev` both pass cleanly with zero TypeScript or bundler errors.

### Step 6: Environment & Contact Function Stub
- Create `.env.example` documenting:
  - `RESEND_API_KEY=`
  - `CONTACT_TO_EMAIL=`
  - `CONTACT_FROM_EMAIL=`
- Create a clean typed `api/contact.ts` stub (ready for Phase 4.5 integration and local `vercel dev` testing).

---

## 3. Setup Verification Checklist

1. `npm run dev` serves the app on `localhost:5173` with WebGL rendering smoothly.
2. `npx tsc --noEmit` exits with code `0`.
3. `npm run build` produces a clean `dist/` bundle.
4. `r3f-perf` displays FPS, draw calls, and memory in dev mode.
5. `git status` shows a clean initial commit structure.
