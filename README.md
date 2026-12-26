# Mikail Sadic’s portfolio

[Explore the live site](https://mikail-sadic.vercel.app)

I’m an electrical and computer engineering student at UT Austin. This site brings together my embedded systems projects, internship work, and music. I built interactive demos so you can try out some of the ideas behind the hardware and software.

## Try a demo

- [POV Globe](https://mikail-sadic.vercel.app/#projects/university/pov-globe) — See how a spinning strip of LEDs draws a globe one column at a time.
- [Ray Tracer](https://mikail-sadic.vercel.app/#projects/university/ray-tracer) — Follow a ray through glass, then switch to the bounding volume hierarchy to see which intersection tests the renderer can skip.
- [Acoustic Livestream](https://mikail-sadic.vercel.app/#projects/internships/acoustic-livestream) — Explore how differences in arrival time across microphones help locate a sound at Lake Travis.
- [Portfolio Website](https://mikail-sadic.vercel.app/#projects/personal/portfolio) — Pull apart the homepage layers or visit the original version of the site.

## Run locally

The site uses Next.js, React, and TypeScript, with Three.js for the 3D models. I use Node.js 24 and npm for local development.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use the arrow keys and Enter to navigate, or tap a menu item to preview it and tap again to open it.

## Checks

```sh
npm run lint
node --test tests/*.test.mjs
npm run build
```
