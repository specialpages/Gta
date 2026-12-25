# Kashmir Open World

A free browser-based third-person exploration prototype set in a Srinagar-inspired Lal Chowk district.

## Run locally
Serve the repository root with a local HTTP server because JavaScript modules do not work reliably from file URLs.

    python -m http.server 8000

Open localhost on port 8000.

## Controls
- WASD / arrow keys: move
- Shift: run
- Space: jump
- E: enter or exit the SUV when nearby
- Mouse drag or touch drag: rotate camera
- Vehicle: W accelerate, S brake, A/D steer
- Mobile: on-screen movement and action buttons

## GitHub Pages
Open Settings, then Pages. Choose Deploy from a branch, select main and /(root), then Save. Wait for deployment to finish.

## Current build scope
This first playable foundation includes a third-person controllable character, a drivable SUV, a Srinagar-inspired street layout, market fronts, a clock-tower-inspired landmark, distant mountain silhouettes, a HUD, a district-map panel and touch controls.

Important: this is an early 3D prototype, not a finished photorealistic GTA-scale game. The character and vehicle are procedural stand-ins, and the environment is a first blockout. High-quality licensed GLB character, vehicle, building and prop assets; rigged animations; traffic and pedestrians; missions; audio; and optimization are future production steps. No paid asset or service is required by this starter.

## Technology
Three.js ES modules from jsDelivr CDN, vanilla JavaScript and CSS, and GitHub Pages static hosting.

## Performance
The renderer caps pixel ratio at 1.5 for phones. Lower that value in src/main.js if a device struggles.


## Recovered GTA Kashmir source

A separate partial source recovery is stored in [`original-source/`](original-source/README.md). These modules are not wired into the live prototype yet. The recovered set is incomplete: imported dependencies, original entry HTML, 3D model/texture assets and some media are still missing. The live root game has intentionally been left unchanged until the recovered project can be completed and tested.
