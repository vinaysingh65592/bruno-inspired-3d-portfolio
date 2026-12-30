# Vinay Singh — Interactive 3D Developer Portfolio

A production-grade, Bruno Simon–inspired interactive 3D WebGL portfolio built with **Vanilla Three.js**, **Vite**, and **Cannon-es** physics.

## Highlights

- **4-Wheel `RaycastVehicle` Buggy (`cannon-es`)** — tuned suspension stiffness/damping, roll influence, speed-sensitive steering, handbrake drift (`Space`), nitro boost (`Shift`), upright reset (`R` / `Shift+R` respawn), angular velocity clamping, and solid `Box` ground with `updateAABB()` across every static/sleeping body.
- **Lighting & Day/Night Mode (`L`)** — smooth transitions across sky dome gradient shader, twinkling stars, directional sun/moon shadow light, hemisphere ambient, fog density, streetlamps, sky beacons, billboard emissives, and real `SpotLight` headlights + dynamic red brake lights.
- **Continuous 3D Circuit & Hurdles** — closed `CatmullRomCurve3` road ribbon with curbs, dashed stripes, `frustumCulled = false` on large meshes, `camera.far = 1200`, `near = 0.5`, speed bumps, knockable traffic cones, destructible wooden crates, jump ramp + boost hoop, and low barrier gates (density configurable via `/admin`).
- **6 Tailored Resume Stations + 9 Sequential Skill Billboards**:
  1. **Start Plaza** — verbatim career objective, phone (`8960466611`), email (`vinaysingh65592@gmail.com`), and LinkedIn link
  2. **Skills Track & Arena** — 9 sequential roadside billboards (`01`–`09`) leading into a scannable **grid layout** drawer
  3. **Projects Showcase** — slideshow drawer (`Tile Warehouse`, `Student Security System`)
  4. **Experience & Honors** — slideshow drawer (`Softpro India`, `Samsung Innovation Camp`, `Google Cloud Arcade Legend Tier`)
  5. **Education Plaza** — slideshow drawer (`B.Tech CSE — DDU Gorakhpur`, `Diploma CSE — Govt Polytechnic`)
  6. **Contact Hub** — active email, phone, location, LinkedIn & GitHub with one-click copy
- **Synthesized Web Audio** — speed-modulated engine hum, nitro whoosh, horn (`H`), velocity-scaled collision thuds, rising skill chimes, and station arrival chord.
- **Exclusive `/admin` Route** — passcode-gated **8-tab CMS** persisted in `localStorage` (SPA rewrite configured in `vercel.json`). Default passcode: `vinay2026` (update inside **Security** tab).

## Controls

| Action | Key / Input |
| --- | --- |
| Drive & Steer | `WASD` / `Arrow Keys` or Mobile Joystick |
| Nitro Boost | `Shift` |
| Handbrake / Drift | `Space` |
| Open Active Station | `E` / `Enter` (or stop inside parking ring) |
| Toggle Day / Night | `L` |
| Cycle Camera | `C` (`Diorama` / `Chase` / `Overview`) |
| Horn | `H` |
| Toggle Audio | `M` |
| Reset / Respawn | `R` (upright) / `Shift+R` (Start Plaza) |

## Review & Run Locally

```bash
npm install
npm run dev       # Start local dev server when you're ready
npm run build     # Build static bundle to dist/
```

Open `/admin` directly in the browser to edit every tab and persist changes in `localStorage`.
