# Mikail Sadic’s portfolio

## Editing the site

Start in [src/content](src/content). Search that folder for a phrase from the page, or use the links below. The files are TypeScript, but most edits only need the text between quotes.

| What you want to change | File |
| --- | --- |
| Name, tagline, browser description, home menu, About, Contact and résumé link | [site.ts](src/content/site.ts) |
| University chapter label and card order | [university.ts](src/content/university.ts) |
| University writeups, demos and dropdowns | [POV Globe](src/content/university/pov-globe.ts) · [Ray Tracer](src/content/university/ray-tracer.ts) · [PCBs](src/content/university/pcbs.ts) · [VLSI](src/content/university/vlsi.ts) · [PASS//FAIL](src/content/university/pass-fail.ts) · [EMG Arm](src/content/university/emg-arm.ts) |
| IBM and Applied Research Labs, including figures and captions | [internships.ts](src/content/internships.ts) |
| RC car, website, Nixie meter and Personal card order | [personal.ts](src/content/personal.ts) |
| Music intro, recordings, scores and performances | [music.ts](src/content/music.ts) |

### Project fields

- `summary` describes the project to screen readers on the Projects menu. It is not shown on screen.
- The Projects menu builds each category card from its projects’ covers and titles, in order. Projects marked `planned` are listed without a cover.
- `subtitle` and `date` appear on the card. Omit `date` to hide it. The project page uses `context` if present, otherwise `subtitle`.
- `paragraphs` is the main writeup. Each quoted string is a separate paragraph. Keep the comma after each entry. Curly quotes like “this” work inside a string.
- `sections` holds longer writeups. `parts` splits a long one into tabs, each with its own optional `sections`. `details` holds the expandable “How it works” text.
- `planned: true` shows a placeholder card. Remove that line when the page is ready.
- `slug` is the link address. Keep it stable when renaming a project. Category names also form part of the URL.

For PCB Design, the first board supplies the main heading and writeup. The others appear below it. Music tracks use separate titles and file paths so you can edit the title freely.

## Preview and checks

Run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev`. Open [localhost:3000](http://localhost:3000) and save your edits to see them update. You can open a project directly, for example [POV Globe](http://localhost:3000/#projects/university/pov-globe). Refreshing returns to the home menu.

Before committing, run `npm.cmd run lint`, `npm.cmd run build` and `node --test tests/pass-fail.test.mjs`.
