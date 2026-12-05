# SUSHI VERSE — React version

A React + TypeScript build of the SUSHI VERSE cinematic sushi restaurant
concept site — the same mold as the BAGVERSE trial, applied to the
Sriitech SUSHI VERSE Reel (2026-12-04). It lives on the `main` branch of
[`cuunon9x/sushi`](https://github.com/cuunon9x/sushi) — the only branch —
and is the live site at <https://cuunon9x.github.io/sushi/>.

## Stack

- Vite 8 + React 19 + TypeScript
- [Motion](https://motion.dev) (`motion` package) for the world slide
  and the dish FLIP flight; CSS for the Ken Burns breathing
- No data URIs: the 25 images live as files under `public/assets/`
- `base: '/sushi/'` in `vite.config.ts` (GitHub Pages project path)

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # TypeScript + Vite production build -> dist/
npm run preview  # serve the production build locally
npm test         # functional jsdom checks (vitest)
```

## Structure

```
public/assets/*.webp   25 images (banners, heroes, dish photos)
src/data/catalog.ts    WORLDS / DISHES / SOON + types (all copy, prices,
                       specs, hotspot coordinates)
src/index.css          BAGVERSE CSS adapted + responsive fixes (see below)
src/lib/               asset() + preloadImage(), fmt() VND, geometry helpers
src/state/store.tsx    useReducer + Context: world, view, cart, panel, toast
src/hooks/useAutoplay.ts  5s autoplay timer
src/components/        Header, WorldScene, DishDetailScene (hotspots),
                       CartDrawer, InfoPanels
src/App.tsx            the engine: slide, FLIP, Ken Burns, drag, keyboard,
                       scene show/hide, dish-zone positioning
checks/                functional jsdom checks (vitest + testing-library)
.github/workflows/deploy.yml  deploys `main` to Pages on every push
```

## Behaviour

- 5 open worlds (Salmon, Crimson, Golden, Midnight, Tokyo), 15 dishes;
  Emerald "Coming soon" — the Reel never confirms it as a world
- Full-screen banner scenes; autoplay 5s; gentle slide 1.15s; Ken Burns
  breathing 1.03 → 1.09 on a 9s loop (resting scale 1.03, 500 ms ramp);
  dish click FLIP 1.4s into the detail scene (preload + decode before the
  flight, `contain` + uniform scale, ambient/Ken Burns frozen during flight,
  300 ms landing fade); 4 hotspot annotations with leader lines pointing
  at the exact part of the dish; cart with
  `mailto:omakase@sushiverse.example` order request; Menu / Craft / World /
  Experience / Reserve panels; arrows, counter, swipe/drag, keyboard
- Breakpoints 900 / 760 / 420 px; all English copy; demo prices in VND
- Dish names TEMPURA EBI, HOKKAIDO UNI, MIYAZAKI A5, SPIDER MAKI and
  HAMACHI PONZU come from the Reel's menu; the rest are invented in the
  same style. All imagery is AI-generated — this is a concept website.

## Verification status

- `npm run build` passes; `npm test` (jsdom checks) passes.
- NOT pixel-verified: 1440px/390px layout, FLIP smoothness and real-phone
  dish tap still need a real browser check. Hotspot coordinates are
  approximate (placed from the dish photos' centred compositions) and
  were never verified by eye.
