# Sunlit Diorama 3D Interactive Portfolio

An interactive 3D portfolio inspired by `bruno-simon.com`, tailored for a **Game & 3D Graphics Developer** using **Vanilla Three.js**, **cannon-es** physics, and **Vite**.

Drive a playful mini off-road buggy around a sunlit miniature diorama featuring live custom GLSL shader billboards, animated 3D centerpiece monuments, physical knockable title letters, stacked tech-stack cubes, stunt jump ramps, a bowling alley, a soccer pitch with confetti goal celebrations, boost rings, procedural Web Audio SFX, a clickable minimap, and an accessible 2D list view.

## Customize Everything in One File

Edit [`src/config/portfolio.js`](src/config/portfolio.js) to update:
- `owner` (name, physical 3D knockable plaza letters, role, tagline, bio, stats, email)
- `projects` (titles, roles, metrics, highlights, tech tags, demo/repo links, shader modes, world positions)
- `skills` (physical knockable painted wood cubes stacked on the West overlook)
- `socials` & `palette`

## Scripts

```bash
npm install
npm run dev       # Start local dev server when ready
npm run build     # Build static production bundle into dist/
npm run preview   # Preview dist/ locally
```

## Controls

- **WASD / Arrow Keys**: Drive & steer (touch joystick on mobile)
- **Shift**: Turbo boost
- **Space**: Brake / drift
- **E / Enter**: Inspect active project, About, Contact, or reset bowling pins
- **C**: Cycle camera (`Diorama` / `Chase` / `Overview`)
- **H**: Honk horn
- **M**: Toggle procedural audio
- **R** / **Shift+R**: Upright in place / respawn at Start Plaza
- **Minimap Click**: Fast-travel anywhere in the world
