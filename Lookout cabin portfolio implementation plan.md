# Lookout cabin portfolio: implementation plan

Draft · 14 December 2026

## Can you use Firewatch assets?

**No, don’t use files taken from the game.** Non-commercial use and credit do not give you permission; only the rights holder can. Campo Santo, now owned by Valve, has [objected publicly to unauthorised use of its art](https://gamedeveloper.com/art/ford-dealership-acknowledges-it-lifted-i-firewatch-i-art-for-sales-promo) (that case was a commercial advert). A portfolio also shows employers how you treat other people’s work.

What you can do is take inspiration from the style: layered silhouettes, a warm and cool palette, haze and simple shapes. Make your own tower, map and compositions rather than tracing theirs. A line such as “Visual style inspired by Firewatch by Campo Santo. Not affiliated.” is a good courtesy. This is general information, not legal advice.

## Getting assets without Blender

| Need | Source or method | Notes |
| --- | --- | --- |
| Furniture, lamp, books, props | [Quaternius](https://quaternius.com), [Kenney](https://kenney.nl), [Poly Pizza](https://poly.pizza) | Quaternius and Kenney are CC0. Poly Pizza is mixed, so check each model and credit CC-BY ones |
| Wood textures | [Poly Haven](https://polyhaven.com), [ambientCG](https://ambientcg.com) | CC0. Tint them and keep them at 1K or below |
| Walls, floor, window frame, table | Boxes built in code | Easy to size exactly, and very light |
| Mountains | Flat SVG or PNG layers at different depths | Draw them in Figma or Inkscape |
| Pine trees | One low-poly pine, repeated with instancing | Distant trees can be flat silhouettes |
| Sky, sun, stars, fog | Code (a small shader and points) | No files needed |
| Books, corkboard, map, paper | Code geometry plus your own 2D art | Gives you full control of the animations |
| Sound (optional) | Freesound, CC0 filter | Wind, birds, fire, paper |

Pick one model family for most props and recolour everything from one palette. Mixed styles are what make free assets look cheap. If you buy a paid pack, check that its licence allows web use, because visitors can download the model files.

## Tech stack

| Job | Choice |
| --- | --- |
| App | Vite, React 19, TypeScript |
| 3D | Three.js, React Three Fiber 9, drei 10 |
| Animation | GSAP for cinematic moves; damping for mouse look |
| State | Zustand |
| Interface panels | HTML and CSS overlays (Tailwind) |
| Graph-style pinboard | d3-force with SVG |
| Effects | @react-three/postprocessing, light bloom and vignette only |
| Contact form | Vercel serverless function with Resend |
| Hosting | Vercel |
| Tuning | leva for sliders, r3f-perf or stats-gl for frame rate |

Stay on the stable React Three Fiber 9 line with the WebGL renderer. [Version 10, which is built around WebGPU, is still in alpha](https://www.royettemillares.com/blog/3d-web-news-november-2026/).

## Architecture

- **One clock.** A single value `t` from 0 to 1 advances by `delta / 240` each frame. Sky, sun, fog and lights all read it.
- **Keyframes as data.** Store colours and intensities for morning, afternoon, evening and night in one file, and blend between neighbours, including night back to morning.
- **No React re-renders per frame.** Update lights and materials through refs inside `useFrame`.
- **One interaction state.** `idle`, `flying`, `focused` or `returning`, plus the selected object. Clicks and mouse look follow it.
- **Content as data.** Projects and career stops live in JSON or TypeScript files.

Suggested folders: `scene/` (room, outdoors, objects), `systems/` (clock, camera, interaction), `ui/` (panels), `content/` and `public/models/`.

## Smooth animation and transitions

**Mouse look.** Map the pointer to a target yaw (about ±90°) and pitch (about +20° to −30°). Ease toward it with `THREE.MathUtils.damp`, which behaves the same at any frame rate. On touch screens, use drag.

**Focusing an object.** Give each object a hand-placed camera position and look target. On click, save the current view, pause mouse look, and tween position and rotation with GSAP over about 1.2 s using `power3.inOut`. Blend rotation with quaternion slerp to avoid odd spins. The camera may lean in from the chair here; Escape or Close reverses the move.

**Books.** Each cover is a box hinged on a group at the spine. Slide the book out, turn it to face the camera, open the cover, then fade in the HTML pages. One GSAP timeline can be reversed to close it.

**Lamp.** Damp the point light and the bulb glow together. Keep the light in the scene and change only its intensity, so shaders don’t recompile.

**Loading.** Show your own watchtower illustration with a real progress bar, then fly to the window and settle into the chair. Offer a Skip button.

## Lighting and performance

Fully baked lighting is hard without Blender and clashes with a moving sun. Use a hemisphere light, one directional sun, one lamp light and soft fake shadows under objects.

- Cap pixel ratio at 1.5 on desktop and lower on weak phones.
- Use a single small shadow map (1024), updated a few times a second rather than every frame.
- Instance the trees and merge static room geometry.
- Compress models with `gltf-transform`; aim for under about 10 MB at first load.
- Test on your Iris Xe from the first week, with a low-quality mode that turns off effects and shadows.

## Build order

Hours are rough estimates for someone comfortable with React and new to 3D.

| Phase | Work | Done when | Hours |
| --- | --- | --- | --- |
| 1. Greybox | Room from boxes, seated camera, window | Looking around feels good | 6–10 |
| 2. Outdoors and time | Mountain layers, trees, sky, clock | A full cycle runs with no jumps | 12–18 |
| 3. Interaction | Hover, click, focus, return, lamp | Placeholders all work | 10–14 |
| 4. Content | Pinboard, map, books, contact form | A recruiter can find everything | 20–30 |
| 5. Art pass | Real models, textures, palette | It looks like one world | 12–20 |
| 6. Polish and launch | Loading flight, sound, mobile, optimising | Smooth on laptop and phone | 12–20 |

That is about 70–110 hours. If time is short, ship phases 1–3 with a simple version of phase 4, then add the graph pinboard and map trail later.

## Additions worth making

- **A plain “Quick view” page** with the same content, for recruiters in a hurry, screen readers and devices without WebGL.
- **Visible hints** such as hover glow and small labels, so visitors know what can be clicked.
- **Keyboard access** to each object and a mute button.
- **A time-of-day slider**, so visitors can see night without waiting.
- **Spam protection** on the form: a hidden honeypot field and rate limiting, with the email key kept on the server.
- **A credits panel** listing every asset, author and licence. Record these as you download.
