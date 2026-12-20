# Portfolio handoff

Mikail Sadic’s electrical and computer engineering portfolio uses a minimal game title screen aesthetic, with restrained circuitry, marble texture, and glowing particles. Keep that style and avoid AI-generated graphics.

About and Contact are populated and work inline in the menu. Projects is the remaining content area. Hardware, Robotics, CAD, and Software still have placeholder detail pages. The LED globe and current EMG-controlled robotic arm are mentioned in About. Wait for project details and direction before importing project material from `../Portfolio-Website-old`.

## Start here

- Next.js 16.5.3 App Router. Follow `AGENTS.md` and read the relevant installed guide under `node_modules/next/dist/docs/` before coding. Ask before installing dependencies.
- Run `npm.cmd run dev` from the repo root. Use `npm.cmd run lint` and `npm.cmd run build` to check changes. Both passed after the desktop About layout update.

## Key files in `src/app/`

- `page.tsx` handles hash navigation and keyboard controls. Direct links such as `/#projects/hardware` open the destination. Each menu remembers its last selection during the visit. **Reload returns home** and replays the intro if enabled. Returning from a submenu skips the intro.
- `sections.ts` holds menu labels and content. Desktop hover or arrow keys preview items. On phones, tap to preview and tap again to open a destination. About shows Profile, Experience, and Skills inline, with scrolling available when space is limited.
- `contact-preview.tsx` renders email copy and links to GitHub, LinkedIn, and the resume. The description fades in and the action label scrambles. In Contact, left and right move focus between the menu and action. Enter selects or activates, and Esc goes back one level. Copy confirmation scrambles in both directions.
- `globals.css` handles layout and motion. The raised title slides sideways at the same height between desktop menus. Detail pages place the title at the upper left, keep the background and Back control fixed, and scroll the content independently. The theme toggle sits at the bottom center below the keyboard hints.
- `art.tsx`, `glitch-text.tsx`, `cracks.tsx`, and `embers.tsx` render the visual effects. Quality scales the title diamond, cracks, and particles. Menu glyphs and text stay sharp.
- `settings.ts` and `settings-menu.tsx` manage saved preferences under `portfolio.display.v1`. Dark, Gold, and Cinematic are the defaults. The Accent setting wraps through Crimson, Rose, Copper, Gold, Emerald, Jade, Ice, Silver, and Lilac. Spawn rate, speed, and reactivity sliders run from 0% to 200% and disable when Particles is off. Their defaults are 100%. Reactivity at 100% is tuned to the earlier 75% feel.

After menu or layout changes, check desktop and Settings → Display → Phone in Edge. Exercise keyboard navigation, browser Back, reduced motion, and both themes. Phone mode was tested in Edge. Physical touchscreen testing is still outstanding.

Desktop About uses a wider preview and tighter spacing in short windows. The layout responds to browser viewport dimensions, which can differ from the monitor’s native resolution because of scaling, zoom, or browser chrome. In Edge, all three About previews fit without scrolling at 3200×2000, 1600×832, 1470×765, 1360×706, and 3440×1440. At 1280×660, Experience still needs a short scroll. The phone preview layout was kept as-is.
