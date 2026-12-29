# Le Bao — Midnight Atelier 3D Interactive Portfolio

![Midnight Atelier 3D Interactive Portfolio](public/assets/og-midnight-atelier.jpg)

An interactive 3D **Midnight Atelier** studio desk and tactile page-turning portfolio monograph built with **Next.js 16**, **React 19**, **TypeScript**, **Three.js (WebGL PBR)**, **Tailwind CSS 4**, and **Web Audio API**.

**Live Demo:** [https://porfolio-coral-eta.vercel.app](https://porfolio-coral-eta.vercel.app)

---

## Highlights & Engineering Architecture

### 1. Interactive 3D Midnight Atelier Room (`Three.js` PBR + Custom Shaders)
- **True 90° Architectural Loft Room** ([createAtelierRoom.ts](components/createAtelierRoom.ts)):
  - Orthogonal brick walls powered by Poly Haven PBR maps + a custom world-space **Aged Vintage Patina & Architectural Contact-AO shader** (worn limewash traces, mortar relief, and contact shadows around bookcases, floating shelves, and 90° corners).
  - Twin floor-to-ceiling **weathered-timber library bookcases** (`weathered_wood_*` normal/roughness maps, true grain-axis UV mapping, vertical beadboard plank backing, fluted pilasters, 3-tier stepped crown molding, antique iron corner brackets, and recessed 2400K LED strips).
  - Real 3D matte-black steel industrial windows with a single-pass **GLSL Rain & Storm Lightning Shader** ([createRainEffects.ts](components/createRainEffects.ts)) featuring 3D city skyline parallax, dual-depth outdoor rain streaks, refractive glass droplets, and forked lightning flashes.
- **Linear HDR Cinema Post-Processing** ([createCinematicPostFX.ts](components/createCinematicPostFX.ts)):
  - Hardware `DepthTexture`, half-res 2-pass separable Gaussian warm bloom, full-frame luma FXAA, subtle `f/5.6` optical depth softness, ACES Filmic tone mapping, 35mm vignette, and post-gamma film grain.
- **1st-Person POV Pickup Animation** ([createHandPickupController.ts](components/createHandPickupController.ts)):
  - 7-bone-per-arm rigged `fps_arms.glb` performing bespoke physical grips when selecting the **Trophy** (Achievements), **Compass** (Journey & Notes), or **Hardcover Book** (3D Flipbook Monograph).
- **Interactive Desk Props**:
  - Click the **Edison Pipe Lamp** (or HUD `Lamp` button) for a mechanical click sound and smooth transition into **Midnight Rain Mode**.
  - Click the **Tabletop Portrait Frame** (or HUD `CV & Contact`) to open the Quick Contact & 1-click ATS PDF Resume modal.

### 2. Zero-Asset Web Audio API Soundscape
- **Rain & Rolling Thunder Synthesizer** ([lib/rainAudio.ts](lib/rainAudio.ts)): Synthesizes chill rain, glass droplets, delayed storm thunder synced to visual lightning strikes, and mechanical lamp switch clicks.
- **Midnight Lo-fi Ambient Synth** ([lib/lofiAudio.ts](lib/lofiAudio.ts)): Synthesizes warm lo-fi Rhodes/electric piano chord progressions through a tape low-pass filter with zero MP3 asset overhead.

### 3. Recruiter-Ready Portfolio Sections & Global Navigation
- **Achievements Vault** ([AchievementsView.tsx](components/AchievementsView.tsx)): Category & language filtering, RPG progression telemetry, visual project previews, and scrollable **Engineering Case Study Modals** (KPI Impact, Challenge → Solution, System Architecture) across 7 projects.
- **Journey & Dev Notes** ([JourneyView.tsx](components/JourneyView.tsx)): Career timeline, milestones, and technical engineering notes.
- **3D Tactile Flipbook Monograph & Quick Reader** ([FlipbookPortfolio.tsx](components/FlipbookPortfolio.tsx), [QuickReaderView.tsx](components/QuickReaderView.tsx)): Page-turning 3D book + instant printable/ATS-ready resume view and 1-click PDF download.
- **Global `Ctrl+K` Command Palette** ([StudioCommandPalette.tsx](components/StudioCommandPalette.tsx)) & **Bilingual EN / VI** switcher with URL query sync (`?section=`, `?page=`, `?view=reader`).

---

## Project Structure

```text
app/
  layout.tsx                 # SEO, OpenGraph, Twitter Card & metadataBase
  page.tsx                   # Entry point
  robots.ts                  # Robots rules
  sitemap.ts                 # Dynamic sitemap
  manifest.ts                # Web App Manifest
components/
  PortfolioExperience.tsx    # Top-level routing, EN/VI state & keep-alive 3D Hub
  Studio3DScene.tsx          # Three.js scene orchestrator, camera sweep & HUD
  createAtelierRoom.ts       # 90° architectural room, vintage brick & timber shaders
  createCinematicPostFX.ts   # Linear HDR bloom, FXAA, f/5.6 depth & ACES pipeline
  createHandPickupController.ts # 1st-person rigged POV arm pickup choreography
  createRainEffects.ts       # Window glass droplets, 3D city parallax & lightning
  createBackWallDecor.ts     # Floating shelves, architectural blueprint & conduit
  AchievementsView.tsx       # Filterable projects vault + Case Study modal
  ProjectPreviewVisual.tsx   # Visual project previews & architectural UI frames
  JourneyView.tsx            # Career timeline & technical notes
  FlipbookPortfolio.tsx      # 3D page-turning portfolio monograph
  QuickReaderView.tsx        # Printable single-page resume & reader mode
  ContactCardModal.tsx       # Quick Contact, Copy Email/Phone & 1-click PDF CV
  StudioCommandPalette.tsx   # Global Ctrl+K quick jump across Hub/Projects/CV
data/
  studio.ts                  # Bilingual EN/VI 3D Hub, Achievements, Case Studies & Notes
  portfolio.ts               # Bilingual EN/VI Monograph, Profile, Skills & Experience
lib/
  rainAudio.ts               # Web Audio rain, thunder & mechanical switch synth
  lofiAudio.ts               # Web Audio midnight lo-fi Rhodes/piano synth
public/
  models/                    # Compressed WebP-textured .glb assets (<= 4.2 MB total)
  assets/                    # PBR textures, avatar, skyline & OpenGraph preview
  cv/                        # Downloadable ATS-friendly PDF resume
scripts/
  verify.mjs                 # Automated Harness (assets -> tsc -> lint -> build -> E2E)
  check-assets.mjs           # Asset size budgets & disk reference integrity guard
  run-playwright.mjs         # Single-command Playwright + Next.js server runner
tests/
  flipbook-e2e.spec.ts       # End-to-end Playwright suite (Hub, Modals, Book, EN/VI)
```

---

## Local Development & Automated Harness

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Run fast verification harness (assets -> typecheck -> lint -> Playwright E2E)
npm run verify

# Run full production verification harness (includes `next build`)
npm run verify:full
```

### Environment Variables (Production Deployment)

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL used for OpenGraph, Twitter Card, `robots.txt`, and `sitemap.xml` | `https://your-domain.vercel.app` |

---

## Contact

- **Author:** Le Bao — Software Developer (Full-Stack Web, Mobile & Interactive 3D)
- **Live Portfolio:** [porfolio-coral-eta.vercel.app](https://porfolio-coral-eta.vercel.app)
- **GitHub:** [github.com/lebao2612](https://github.com/lebao2612)
- **LinkedIn:** [linkedin.com/in/lebao2612](https://www.linkedin.com/in/lebao2612/)
- **Facebook:** [facebook.com/le.baoo.873510](https://www.facebook.com/le.baoo.873510)
- **Phone / Zalo:** 0932360257
- **Email:** btaldforever@gmail.com
