**The Official Scott & Alanna Andalucian Tapas Tally 2016**

Tapas are small bites served with drinks in Spain. In Southern Spain, they come for free and you never know what you're going to get. This is where we've been keeping track of all the different tapas we've eaten.

Built with:

- [Vite](https://vite.dev/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Mapbox](https://www.mapbox.com/) via [react-map-gl](https://visgl.github.io/react-map-gl/)

## Develop

```bash
pnpm install
cp .env.example .env   # then set VITE_MAPBOX_TOKEN to a Mapbox public token
pnpm dev
```

`pnpm test` runs the tests.

## Build

`pnpm build` type-checks and writes the site to `build/`.

## Update data

The data lives in `src/data/tapas.json`, with 800px images in `public/images/`. Both are generated from the reviewed draft:

```bash
pnpm import-draft ~/Desktop/spain-tapas-draft/tapas.draft.json
```

The script reads images from `~/Desktop/images` and `~/Desktop/spain` by default (`--site` and `--export` override them). It refuses to write anything if a tapa has no rating or a missing image.
