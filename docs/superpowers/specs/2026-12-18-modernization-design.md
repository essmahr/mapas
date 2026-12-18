# Tapas map modernization: design

## Intent

The 2016 tapas map (`tapas.larutadelmahr.com`) stopped working. The Google Maps key and Rackspace CDN are dead, so the app has no map and no data. The build also no longer runs on current Node (node-sass, webpack 4, Babel 6/7 mix).

We want the site working again, with the same look and behavior, on a current stack that's easy to keep alive. The data is recovered: `tapas.json` and its images were found and reviewed (see Data).

## Goals

- Same UI and interactions as the 2016 site: header, full-bleed map with orange pins, sliding sidebar with a place's tapas, prev/next/close nav, arrow-key and Esc navigation, "What are Tapas?" overlay, footer.
- Mapbox instead of Google Maps.
- Modern build and stack: Vite, React 19, TypeScript, function components.
- Modern CSS: no Sass, no `react-css-modules`.
- Data and images ship with the site. No runtime dependency on a third-party CDN.
- Atomic, readable git history: each commit is one step and leaves the repo in a working state.

## Non-goals

- New features (filters, search, stats, new pages).
- Visual redesign. Small fixes where the old CSS relied on dead behavior are fine.
- Analytics. Universal Analytics is dropped and not replaced.
- Server-side rendering or a backend.

## Anti-goals

- A site that looks "modernized": different fonts, colors, layout or animations.
- New runtime services beyond Mapbox.
- Breaking the arrow-key flow or the sidebar slide direction logic.

## Approaches considered

1. **Upgrade in place.** Keep React + Redux and climb through versions: webpack → Vite, node-sass → Dart Sass, React 15 → 19 in stages, then swap google-map-react. Every step builds, but it's the most work and keeps Redux and class components.
2. **Rebuild on a modern React stack (chosen).** Vite + React 19 + TypeScript, port each component one at a time with the same markup and class names. Atomic commits from the start.
3. **Vanilla TypeScript.** Fewest dependencies, but throws away the React structure and needs hand-written transitions and list rendering.

The user picked 2. The app is small (about 15 components and 3 pieces of state), so a rebuild is faster than climbing through React versions, and it still reuses the existing UI and data shape.

## Data

- Source of truth: `~/Desktop/spain-tapas-draft/tapas.draft.json`, built from the recovered `tapas.json` and reviewed by the user. It has 34 places and 129 tapas.
- Shape per place: `{ title, where, latitude, longitude, tapas: [{ title, image, rating, date }] }`, plus review-only fields that start with `_` (`_review`, `_src`, `_note`, `_candidates`, `_clue`) and an `id`.
- Images: `~/Desktop/images/` (the recovered site images, mostly 1200×1200 JPEG, 40 MB) for tapas with `_src: "site"`; `~/Desktop/spain/` (original photos) for tapas with `_src: "export"`. Three tapas currently use export photos; they're also the only three with `rating: null`.
- Sort order is unchanged from `lib/processTapas.js`: each place's tapas newest first, places ordered by their newest tapa's date.

## Decisions

These are calls I made from the conversation and the code. They're correctable.

- **Build:** Vite, TypeScript (strict), pnpm.
- **React 19,** function components and hooks. No Redux: app state is `places`, `currentIndex` (or null), `mapZoomed` and `aboutVisible`, held in the app's top component with `useReducer`.
- **Map:** `react-map-gl` (Mapbox flavor) on `mapbox-gl` v3. Pins are React `Marker`s with the existing pin markup and CSS.
- **Map behavior,** matching `TapasMap.js`:
  - Initial view fits the bounds of the Granada places, sized to 90% × 80% of the viewport.
  - Selecting a pin pans to it; the zoom level never changes. `mapZoomed` only decides which center the map uses while the sidebar opens or closes, ported as-is from `getUpdatedBounds`. It toggles 600 ms after selecting the first pin or closing, like the old `setCurrentPin` thunk.
  - Moves between pins animate with `easeTo`. Moves over about 50 km (Granada ↔ Sevilla or Ronda) jump instead, as Google Maps did. (My call.)
  - Map controls: zoom control at bottom left, no fullscreen, keyboard shortcuts off (the app owns arrow keys).
- **Map style:** Mapbox's stock Light style, with colors overridden at load to match `config/mapStyles.json`: land `#f5f5f2`, water `#c7eced`, parks `#bae5ce`, POIs hidden, roads desaturated. This avoids depending on a Mapbox Studio style in someone's account.
- **Transitions:** `react-transition-group` (`CSSTransition` with `nodeRef`) to keep the existing enter/leave class names and timings (about 600 ms, nav 400 ms, sidebar 1000 ms, slider forward/backward 400 ms).
- **CSS:** plain CSS Modules with native nesting and custom properties.
  - Sass variables become custom properties in one tokens file.
  - `mix()` and `darken()` become precomputed hex values or `color-mix()`.
  - `%placeholder` / `@extend` become `composes:`.
  - Mixins are inlined.
  - Class names and breakpoints (500 / 660 / 1200 px) stay the same.
  - `normalize.css` stays.
- **Fonts:** self-hosted Roboto (400, 500) and Source Serif Pro (600, 700) via `@fontsource` instead of Google Fonts.
- **Dates:** `Intl.DateTimeFormat` instead of `dateformat`, same "Tuesday, November 29" format.
- **Data loading:** `tapas.json` is imported at build time from `src/data/`. The "Loading Map" loader stays and waits on the map's `load` event.
- **Data import script** (`scripts/import-draft`, Node):
  - Reads the draft and strips `_`-prefixed fields and `id`.
  - Resolves each image from the folder its `_src` names.
  - Resizes to 800 px JPEG with `sharp` into `public/images/`.
  - Writes `src/data/tapas.json`.
  - It's run by hand when the data changes. Its output is committed.
- **Config:** `VITE_MAPBOX_TOKEN` in `.env` (gitignored), with `.env.example` committed. The token should be URL-restricted in Mapbox.
- **Head tags:** title, description and Open Graph tags kept. The old `tapas_og.png` is lost, so `og:image` becomes a 1200×630 screenshot of the new site with a pin open, saved in `public/`. (My call.)
- **Tests:** Vitest + Testing Library for:
  - prev/next wrap-around
  - slide direction
  - keyboard handling
  - sorting
  - star rendering (full, half, empty)
  - visit count ("once", "twice", "N times")

  Mapbox is mocked in tests.
- **Old code:** the old `public/app/`, webpack, Babel, Sass and Redux files are deleted in one commit once the new app covers them.
- **README:** updated stack list and run/build/import instructions.

## Commit sequence (shape, not the plan)

1. Scaffold the Vite + React + TS app at the repo root, replacing `package.json` and the webpack/Babel config. The old app already doesn't build on current Node, so the old `public/app/` files stay only as a reference until commit 9 and aren't built. (My call.)
2. Data import script and committed data and images.
3. Design tokens, fonts, base CSS.
4. Static layout: header, footer, app window, about overlay.
5. Map with pins.
6. Sidebar and tapas list.
7. Navigation: nav buttons, keyboard, transitions.
8. Head tags and og image.
9. Delete the old app and tooling; update README.

## Left to the builder

- File layout under `src/`, component names, and how to split hooks.
- Exact Mapbox layer IDs to recolor and how close the colors get.
- JPEG quality and whether to also emit WebP.
- Test file layout and which cases go in which spec.
- Node version pin (`.nvmrc` / `engines`).

## Answered by the user

- **Hosting:** the site stays on its current host, Netlify, at the root of `tapas.larutadelmahr.com`. The plan doesn't change how deploys happen. Vite builds to `build/`, the folder webpack used, so the existing publish directory still works. The build command becomes `pnpm build`, which may need changing in the host's settings. `og:url` and `og:image` use `https://tapas.larutadelmahr.com/`. The Mapbox token is restricted to that domain and localhost.
- **Images in git:** yes. The import script writes the 800 px images to `public/images/`, and they're committed, so a fresh clone builds with no extra steps.
- **Unrated tapas:** the user rates the 3 unrated tapas in the review tool before import. The import script fails if any tapa has no rating, so `rating` stays a plain `number`.
