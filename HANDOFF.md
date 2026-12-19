# Portfolio handoff

Mikail Sadic’s electrical and computer engineering portfolio is still in the design phase. Projects, About, and Contact have placeholder content. Wait for direction before importing anything from `../Portfolio-Website-old`. Keep the look minimal, like a dark game title screen with restrained gold circuitry/glyphs. No AI-generated graphics.

## Start here

- Next.js 16.5.3 App Router. Follow `AGENTS.md` and read the relevant installed guide under `node_modules/next/dist/docs/` before coding. Ask before installing dependencies.
- Run `npm.cmd run dev` from the repo root. Lint and production build last passed with `npm.cmd run lint` and `npm.cmd run build`. Work is uncommitted, including new source files and the local Fira Code font and license.

## Key files in `src/app/`

- `page.tsx` handles hash navigation and keyboard controls. Direct links like `/#projects/hardware` open the destination. **Reload returns home** and replays the 2.7-second intro if enabled. Returning from a submenu skips it.
- `sections.ts` holds menu labels and descriptions. Desktop hover or arrow keys preview an item. On phones, tap once to preview and again to open. Back and settings controls take one tap.
- `globals.css` controls layout and motion. The title slides left at the same height for submenus and shrinks to the upper left for full-page destinations.
- `art.tsx`, `glitch-text.tsx`, and `embers.tsx` render the graphics. Embers start empty, rise naturally, and respond gently to the pointer and actual text movement.
- `settings.ts` and `settings-menu.tsx` manage browser preferences under `portfolio.display.v1`. Cinematic is the default. Right lowers quality. Particles and the diamond share a scale, other graphics bottom out at 75%, and text and footer arrows stay sharp.

Check desktop, Settings → Display → Phone, keyboard navigation, and reduced motion after UI changes. Phone mode was tested in Edge. Physical touchscreen testing is still outstanding.
