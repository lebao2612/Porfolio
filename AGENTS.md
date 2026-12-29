<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project Architecture Map (Midnight Atelier 3D Portfolio)

- **`components/PortfolioExperience.tsx`**: Top-level orchestrator managing hub/section routing (`hub` | `achievements` | `journey` | `book`), bilingual `en`/`vi` state, URL sync, and keep-alive mounting of `Studio3DScene` (`className="hidden"`, `isActive={false}`) for 0ms return to the 3D desk.
- **`components/Studio3DScene.tsx`**: Three.js 3D Midnight Atelier room orchestrator (orthogonal 90° 3D room, `138°` human-eye drag-to-look yaw/pitch, Edison lamp lighting + directional shadows, direct-DOM `translate3d` floating pins, interactive Trophy / Compass / Book objects, tabletop Poly Haven portrait frame, and rain sound toggle).
- **`components/createAtelierRoom.ts`**: True 90° architectural 3D Midnight Atelier loft room with Poly Haven PBR brick walls enhanced by a world-space aged vintage limewash/patina & architectural contact-AO shader (`red_brick_*`), twin floor-to-ceiling built-in weathered-timber library bookcases (`weathered_wood_*` with real normal/roughness maps, vintage aging & cabinet-cavity AO shader, vertical beadboard planks, fluted pilasters, stepped crown molding & iron corner brackets), warm 2400K recessed LED strips, real 3D matte-black steel industrial left windows, reclaimed timber ceiling beams, real Poly Haven ceiling & wall industrial lamps, and cloned 3D room props (encyclopedias, vintage books, vintage cameras, potted plants).
- **`components/createCinematicPostFX.ts`**: Linear HDR cinema post-processing pipeline (`WebGLRenderTarget` + hardware `DepthTexture`): half-res 2-pass separable Gaussian warm bloom, full-frame luma FXAA, subtle `f/5.6` optical depth softness (keeping background bookcases, props, and architecture crisp while foreground desk/hands stay razor-sharp), subtle atmospheric depth haze, ACES Filmic tone mapping, 35mm vignette, and post-gamma micro-grain.
- **`components/createHandPickupController.ts`**: 1st-person POV pickup animation controller (`~2.3s`) driving the 7-bone-per-arm rigged `fps_arms.glb` (curved side-entry C-grip for Trophy, palm-up cradle for Compass, tilted-plane two-handed clamp for Book).
- **`components/createRainEffects.ts`**: Single-pass GLSL optical window shader mounted flat behind the real 3D left steel window mullions (ray-plane 3D city parallax, dual-depth outdoor rain streaks, refractive glass raindrops, and procedural forked lightning + storm-cloud glow).
- **`components/createBackWallDecor.ts`**: Procedural 3D Midnight Atelier center-wall floating walnut shelves, warm under-shelf LED washes, brass sconces, and framed minimalist architectural blueprint balancing the left & right bookcases.
- **`components/createPortraitFrame.ts`** & **`components/createBookDecal.ts`**: Procedural canvas textures for the right-corner tabletop 3D Poly Haven portrait frame (`standing_picture_frame_01.glb` + `avatar.jpg`) and gold-foil `BAO LE` hardcover book embossing.
- **`components/ContactCardModal.tsx`** & **`components/StudioCommandPalette.tsx`**: Quick Contact & Resume modal (triggered by clicking the 3D tabletop portrait frame or HUD `CV & Contact`) and global `Ctrl+K` Studio Command Palette across 3D Hub / Achievements / Journey.
- **`lib/rainAudio.ts`** & **`lib/lofiAudio.ts`**: Zero-asset Web Audio API synthesizers for chill rain, window droplets, delayed rolling thunder, mechanical lamp switch clicks, and warm Midnight Lo-fi Rhodes/piano ambient chords.
- **`data/studio.ts`** & **`data/portfolio.ts`**: Bilingual (`en`/`vi`) content definitions, object accents, achievements, timeline, notes, and flipbook pages.

## 3D Asset & Performance Guardrails

- **Asset size budgets (enforced by `npm run check:assets`)**:
  - Individual `.glb` models in `public/models/` must stay `<= 650 KB` (compress textures to `EXT_texture_webp`, keep polycounts lean, avoid bloated raw Sketchfab exports).
  - Total `public/models/` size must stay `<= 4.2 MB`; total `public/assets/` images `<= 1.2 MB`.
- **Immutable HTTP cache-busting rule**: `next.config.ts` serves `/models/*` and `/assets/*` with `Cache-Control: public, max-age=31536000, immutable`. Whenever replacing or re-exporting an existing `.glb` or image file in place, **always bump its `?v=N` query parameter** in `MODEL_PATHS` (or rename the file) so user browsers immediately fetch the updated asset instead of stale cached geometry/skeletons.
- **SkinnedMesh & Software WebGL safety**:
  - Always set `frustumCulled = false` on foreground `SkinnedMesh`es (such as POV hands) so bone-deformed meshes never pop out of view.
  - Keep `PCFShadowMap` (`512` shadow map on `isSoftwareWebGL`, `1024` on GPU) and the `isSoftwareWebGL` frame-pacing branch intact so headless Playwright/SwiftShader screenshots never time out.
- **Creative changes rule**: Discuss visual direction, color overrides, or model replacements with the user before altering authentic PBR colors of user-supplied 3D models.
- **Responsive layout**: Keep top Studio HUD headers full-width (no narrow `max-w-*` cap) so branding and controls anchor cleanly on both `1440×900` and ultrawide (`21:9`) monitors.

## Playwright & E2E Testing Rules

- **Primary verification command**: Before finishing any feature or bugfix, run **`npm run verify`** (runs `check:assets` → `typecheck` → `lint` → `test:e2e`, and automatically reuses `http://localhost:3000` if an external dev server holds `.next/dev/lock`). Run **`npm run verify:full`** (includes `next build`) before deploying or opening a PR.
- **Always run Playwright via npm scripts**: Use `npm run test:e2e`, `npm run test:audit`, or `npm run test:pw` (backed by `scripts/run-playwright.mjs`). Do **not** run raw `npx playwright test` directly when letting Playwright spawn `webServer`, because Playwright's Windows `webServer` teardown uses `taskkill /T /F` which can fail in restricted shells and hang indefinitely after tests pass.
- **Single-command server lifecycle**: Do not launch `npm run dev` in one command and Playwright in another. `scripts/run-playwright.mjs` automatically finds a free port, starts Next.js, runs Playwright with `PLAYWRIGHT_BASE_URL`, and cleanly stops the server.
- **Reusing an external dev server**: If Next.js dev server is already running externally (locking `.next/dev/lock`), pass `PLAYWRIGHT_BASE_URL=http://localhost:3000` (e.g. `$env:PLAYWRIGHT_BASE_URL='http://localhost:3000'; npm run test:e2e`) instead of starting a second `next dev`.
- **Never hardcode `localhost:3000` in specs**: Always navigate with relative URLs (`await page.goto('/')`) so tests respect `baseURL` in `playwright.config.ts`.
- **Never block on HTML report**: Keep `playwright.config.ts` reporter non-blocking (`list` + `html` with `open: "never"`). Never run `playwright show-report` in non-interactive commands.
- **Clean up temporary specs**: Never leave `tests/_tmp_*.spec.ts` files behind (blocked by `npm run check:assets`).
- **Flipbook selector rule**: In the 3D flipbook, only the currently open spread's pages are visible (for example, `#page-toc` is hidden after flipping away from pages 2–3). Navigate across chapters using `nav[aria-label="Chapter bookmarks"]` or return to Index before clicking `#page-toc` buttons.
