# Portfolio handoff

Mikail Sadic’s ECE portfolio uses a game title-screen style with circuitry, marble texture, and glowing particles. Keep the visual effects restrained and use original project imagery.

## Local development

- Next.js App Router. Follow `AGENTS.md` and consult the installed Next.js docs before coding.
- Run `npm.cmd run dev` from the repo root. Check changes with `npm.cmd run lint` and `npm.cmd run build`. Run the game tests with `node --test tests/pass-fail.test.mjs`.

## Where to pick up

- Projects is split into University, Internships, and Personal. Edit entries in `src/app/projects/data.ts`. The previous site is in `../Portfolio-Website-old`.
- University opens at `/#projects/university`. POV Globe has a paused LED scan demo based on the firmware’s Earth map. The CM5, V1 and MIKA boards use a three.js viewer in `board-scene.ts`. Their models in `public/` are built from KiCad files with the scripts in `../board-tools` (outside this repo, see its README). The POV Globe section also shows the full mechanical assembly (`pov-globe.glb`). Hybrid Ray Tracer has a scene picker with clips and stills in `public/ray-tracer/` and timings from that repo’s `docs/RESULTS.md`. VLSI covers three class labs in `vlsi-labs.tsx`, with layouts for labs 1 and 3 and the ALU schematic for lab 2. V1 and MIKA sit side by side as `short` projects with a shared intro line. PASS//FAIL has a playable browser port from the original Lab9 source, with original display assets, keyboard and touch controls, and a locally saved high score.
- Internships covers IBM and Applied Research Labs, using `sections` in `data.ts` (rendered by `project-sections.tsx`). The seven QEMU patches weren’t merged as of December 2026, so the text says “sent”. The I2C fix was. `acl-pipeline.tsx` redraws the pipeline from the draft paper in theme colors, with wide and tall layouts. Mikail is still gathering more details for the Starbase part.
- `src/app/page.tsx` handles hash navigation and keyboard controls. About and Contact work inline. Direct hash links open their destination, and reload returns home. `src/app/globals.css` handles the shared layout. Demo styles live in `src/app/projects/`.
- `src/app/settings.ts` and `src/app/settings-menu.tsx` manage saved display preferences. For layout changes, check desktop and Phone display modes. The latest demo layout changes were build-checked. Physical touchscreen testing remains open.
