# Portfolio handoff

See [README.md](README.md) for the copy map, preview commands and checks. Follow [AGENTS.md](AGENTS.md) before coding. The previous site is in `../Portfolio-Website-old`.

- `src/app/page.tsx` handles hash navigation, keyboard controls and touch selection. `sections.ts` builds the menu previews from `src/content`. Check desktop and Phone display modes when changing layouts.
- `src/app/projects/project-picker.tsx` renders cards. `project-detail.tsx` renders the selected project, demos and optional dropdown. The original CM5, V1 and MIKA links scroll to their boards on the shared PCB page.
- The KiCad and globe models in `public` come from `../board-tools`. See its README for rebuilds. Ray tracer timings come from that project’s `docs/RESULTS.md`. PASS//FAIL uses the original Lab9 assets and saves scores locally.
- As of December 2026, the IBM QEMU patch series was submitted and the separate I2C fix was merged. Starbase details are still being gathered. Physical touchscreen testing is open.
