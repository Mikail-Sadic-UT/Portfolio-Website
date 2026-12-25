# Portfolio handoff

The portfolio is organized around a full-screen home menu with Projects, About, Contact, and Settings. Projects are grouped into University, Internships, and Personal. Each group leads to a card picker, and each card opens a project writeup that can include media, interactive demos, tabs, or expandable details.

## Where to find things

| Area | Where to look |
| --- | --- |
| Copy, project entries, credits, and links | [`src/content/`](src/content/) holds the content. [`site.ts`](src/content/site.ts) covers the home menu, About, and Contact. The category files define project order and link to longer writeups. |
| Navigation and page layout | [`page.tsx`](src/app/page.tsx) handles hash navigation, keyboard and touch input, and the main views. [`sections.ts`](src/app/sections.ts) builds the menu from the content. [`layout.tsx`](src/app/layout.tsx) sets up metadata and the local font. |
| Project pages and demos | [`src/app/projects/`](src/app/projects/) contains the card picker, project detail layout, shared writeup components, and individual demos. Start with [`types.ts`](src/app/projects/types.ts) for project fields and [`project-detail.tsx`](src/app/projects/project-detail.tsx) for how they render. |
| Images, models, and media | Imported covers and figures sit alongside project components. Files addressed by URL, including models, videos, and audio, live in [`public/`](public/). |

For text edits, search `src/content/` for the copy you see on the page. Keep project slugs stable when renaming titles so existing hash links still work. The [README](README.md) has a more detailed content map and field reference.

## Visual style

The site pairs serif headings and labels with Fira Code for technical readouts. The default palette uses warm gold against a dark, textured background. Light mode uses warmer paper tones, and Settings can change the accent, motion, visual effects, and display layout.

Use the shared palette variables such as `--accent` and `--muted` when adding controls. Thin rules, small geometric details, and brief motion fit the existing navigation. Keep motion tied to feedback such as focus, selection, or expansion, and respect reduced-motion settings.

[`globals.css`](src/app/globals.css) holds the shared styles. Project-specific styles live in CSS Modules beside their components. [`settings.ts`](src/app/settings.ts) defines palettes and defaults, while [`settings-menu.tsx`](src/app/settings-menu.tsx) renders the controls. Background artwork and effects live in `src/app/` alongside the navigation.

## Working locally

Follow [AGENTS.md](AGENTS.md) before editing and use the preview and check commands in the [README](README.md#preview-and-checks). When changing layout or interactions, check a narrow viewport and the built-in Phone display mode. For visual changes, check both themes. For animation or control changes, check keyboard and touch behavior and reduced motion.
