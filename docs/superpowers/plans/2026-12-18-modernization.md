# Tapas Map Modernization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the 2016 tapas map on Vite + React 19 + TypeScript with Mapbox, so it looks and behaves the same, with data and images bundled.

**Architecture:** A single-page React app. State is one `useReducer` in `App`. Pure logic (sorting, navigation, camera, formatting) lives in `src/lib/` and is unit-tested. Components are ports of `public/app/components/*`, with the same markup and class names, styled by CSS Modules. A Node script converts the reviewed draft into `src/data/tapas.json` and `public/images/`.

**Tech Stack:** pnpm, Vite, React 19, TypeScript (strict), react-map-gl (`react-map-gl/mapbox`) + mapbox-gl v3, react-transition-group, CSS Modules (native nesting), @fontsource, sharp (script only), Vitest + Testing Library + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-18-modernization-design.md`

## Global Constraints

- Same UI as the 2016 site: keep the markup, class names, copy, breakpoints (500 / 660 / 1200 px) and transition timings of `public/app/components/*`.
- No Sass, no Redux, no `react-css-modules`, no analytics, no Google Fonts link.
- Fonts: Roboto 400 and 500, Source Serif Pro 600 and 700, via `@fontsource`.
- Colors come from `public/styles/resources.scss`: white `#FFFFFF`, cadet `#6195a0`, black `#040403`, orange `#E6AF2E`, grey-dark `#373F51`. `grey-light` is `mix(black, #F5F5F2, 2%)` and `grey` is `mix(black, grey-light, 5%)`: precompute both as hex.
- Ease is `cubic-bezier(0.645, 0.045, 0.355, 1)`. Gutter is 18px and border width is 2px.
- Build output goes to `build/`. Site URL: `https://tapas.larutadelmahr.com/`. Base path `/`.
- Mapbox token comes from `VITE_MAPBOX_TOKEN` in `.env` (gitignored). `.env.example` is committed.
- Data: `src/data/tapas.json`; images: `public/images/`, 800 px JPEG. Both committed.
- Commits: lowercase imperative single line, no prefixes (e.g. `add tapas data import script`). One task, one commit.
- Code style: early returns over `else` and over ternaries in return position. Blank lines around blocks, before non-first `return`, and between test paragraphs (setup / render / actions / expects).

## Review Focus

1. **Date shifted a day.** `new Date('2016-11-29')` is UTC midnight, which is Nov 28 in the Americas. `formatDate` must show "Tuesday, November 29" in any timezone (Task 4).
2. **Missing or bad Mapbox token.** Expected: the map area shows a short message, and the sidebar and nav still work. Not a blank grey box (Task 6).
3. **Image fails to load.** Expected: the spinner stops and the empty state shows. The spinner must not spin forever (Task 7).
4. **Key held down or pressed rapidly.** Expected: one move per press, debounced on the leading edge with 400 ms, like `just-debounce(fn, 400, true)` (Task 8).
5. **Import with bad data.** If a rating is null, an image file is missing, or two images map to the same output name (macOS is case-insensitive: `IMG_3579.jpg` vs `IMG_3579.JPG`), the script fails and names the tapa. It must not write partial output (Task 2).

---

### Task 1: Scaffold the Vite app

**Files:**
- Delete: `webpack.config.js`, `.babelrc`, `postcss.config.js`, `.scss-lint.yml`, `index.ejs`, `yarn.lock`
- Replace: `package.json`
- Create: `index.html`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`, `.env.example`, `.nvmrc` (`24`)
- Modify: `.gitignore` (add `.env` if missing, `build`, `node_modules`)
- Test: `src/App.test.tsx`

The old `public/app/` and `public/styles/` stay untouched as reference until Task 10. Vite copies `public/` into `build/`, so the old sources show up in `build/` until then. That's fine.

- [ ] **Step 1:** Write `package.json`.
  - Fields: name `mapas`, `"private": true`, `"type": "module"`.
  - Scripts: `dev`: `vite`; `build`: `tsc --noEmit && vite build`; `preview`: `vite preview`; `test`: `vitest run`; `import-draft`: `node scripts/import-draft.ts`.
  - Install: `pnpm add react react-dom` and `pnpm add -D vite @vitejs/plugin-react typescript @types/react @types/react-dom vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`.
- [ ] **Step 2:** Write `vite.config.ts`.
  - Settings: `build.outDir: 'build'`, the react plugin, and `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', globals: false }`.
  - `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`.
  - `tsconfig.json`: strict, `jsx: react-jsx`, `moduleResolution: bundler`, `types: ["vite/client"]`, includes `src` and `scripts`.
- [ ] **Step 3:** Write `index.html`.
  - Head: the same `<meta>` description and viewport as `index.ejs`.
  - Title: "The Official Scott & Alanna Andalucian Tapas Tally 2016".
  - Body: `<div id="app">` and `<script type="module" src="/src/main.tsx">`.
  - Leave out the Google Fonts link and the analytics snippet. OG tags come in Task 9.
- [ ] **Step 4:** Write the failing test `src/App.test.tsx`:

```tsx
it('renders the app heading', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: /Andalucian Tapas Tally 2016/ })).toBeInTheDocument();
});
```

- [ ] **Step 5:** Run `pnpm test`. Expected: FAIL, because `App` doesn't exist yet.
- [ ] **Step 6:** Write a minimal `App` that renders `<h1>The Official Scott &amp; Alanna<br /> Andalucian Tapas Tally 2016</h1>`. `main.tsx` mounts it with `createRoot(document.getElementById('app')!)`.
- [ ] **Step 7:** Run `pnpm test && pnpm build`. Expected: the test passes and `build/index.html` exists.
- [ ] **Step 8:** Commit: `replace webpack build with vite, react 19 and typescript`.

---

### Task 2: Data import script and committed data

**Prerequisite:** the user has rated the 3 unrated tapas in the review tool. If they haven't, Step 6 fails by design.

**Files:**
- Create: `src/types.ts`, `scripts/import-draft.ts`, `scripts/import-draft.test.ts`, `src/data/tapas.json` (generated), `public/images/*.jpg` (generated)
- Delete: `public/sampleData.json`

**Interfaces:**
- Produces, in `src/types.ts`:

```ts
export type Tapa = { title: string; image: string; rating: number; date: string };

export type Place = { title: string; where: string; latitude: number; longitude: number; tapas: Tapa[] };
```

- Produces, in `scripts/import-draft.ts`:
  - `type DraftTapa = Omit<Tapa, 'rating'> & { rating: number | null; _src?: 'site' | 'export'; [k: `_${string}`]: unknown }`
  - `DraftPlace` is the same idea for places.
  - `toSiteData(draft: DraftPlace[], dirs: { site: string; export: string }, exists: (path: string) => boolean): { places: Place[]; images: { from: string; to: string }[] }`

`toSiteData` is pure apart from `exists`:
- It drops every key starting with `_`, plus `id`.
- It maps each tapa's `image` to an output name: the basename lowercased, with the extension forced to `.jpg`.
- `from` is resolved from `_src`, defaulting to `'export'`.

- [ ] **Step 1:** Write the failing tests in `scripts/import-draft.test.ts`:
  - `strips review fields`: the output place has exactly the keys `title, where, latitude, longitude, tapas`, and each tapa has exactly `title, image, rating, date`.
  - `resolves image paths by _src`: a `_src: 'site'` tapa `kalsoum-1.jpg` gives `{ from: '<site>/kalsoum-1.jpg', to: 'kalsoum-1.jpg' }`. An export tapa `IMG_3183.JPG` gives `to: 'img_3183.jpg'` and `image: 'img_3183.jpg'`.
  - `throws on a null rating`: `expect(() => toSiteData(...)).toThrow(/Bar Aixa.*Croquettes.*rating/)`.
  - `throws on a missing image file`: `exists` returns false, and the error names the image.
  - `throws on duplicate output names`: `IMG_3579.jpg` (site) and `IMG_3579.JPG` (export) give `/duplicate.*img_3579\.jpg/i`.
- [ ] **Step 2:** Run `pnpm test scripts`. Expected: FAIL, because `toSiteData` isn't defined.
- [ ] **Step 3:** Implement `toSiteData`. Collect all errors and throw one `Error` that lists them all, so the user sees every problem at once.
- [ ] **Step 4:** Run `pnpm test scripts`. Expected: PASS.
- [ ] **Step 5:** Add `main()` to the script.
  - Arguments: a draft path, `--site <dir>` (default `~/Desktop/images`) and `--export <dir>` (default `~/Desktop/spain`).
  - It calls `toSiteData` before writing anything.
  - Then it empties `public/images/`, resizes each image with `sharp(from).rotate().resize(800, 800, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true })`, and writes `src/data/tapas.json` (2-space indent, UTF-8).
  - `rotate()` applies EXIF orientation. `cover` square-crops the non-square export photos.
  - Run `main()` only when the file is executed directly (`import.meta.url === pathToFileURL(process.argv[1]).href`).
  - Install: `pnpm add -D sharp @types/node`.
- [ ] **Step 6:** Run `pnpm import-draft ~/Desktop/spain-tapas-draft/tapas.draft.json`. Expected: 34 places, 129 tapas, and 129 files in `public/images/`, totalling about 10–15 MB (check with `du -sh public/images`).
- [ ] **Step 7:** Commit: `add tapas data import script and recovered data`.

---

### Task 3: Design tokens, fonts and base styles

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/text.module.css`
- Modify: `src/main.tsx` (import `normalize.css`, the fonts and `base.css`)
- Test: none. This is CSS only, so verify visually in Step 3.

- [ ] **Step 1:** Port `public/styles/resources.scss`.
  - Into `tokens.css` as `:root` custom properties: `--white`, `--cadet`, `--black`, `--orange`, `--grey-light`, `--grey`, `--grey-dark`, `--gutter`, `--border-width`, `--ease`, `--body-font: "Roboto"`, `--heading-font: "Source Serif Pro"`.
  - Breakpoints stay as literal `500px / 660px / 1200px` in media queries, because custom properties don't work there.
  - The `%reset-button`, `%heading1`, `%heading2` and `%smallcaps` placeholders become classes `.resetButton`, `.heading1`, `.heading2` and `.smallcaps` in `text.module.css`, used through `composes: x from '../../styles/text.module.css'`.
  - Port the `sidebar-widths` mixin by inlining it where it's used.
- [ ] **Step 2:** Port `public/styles/base.scss` to `base.css`.
  - Install `pnpm add normalize.css @fontsource/roboto @fontsource/source-serif-pro`.
  - In `main.tsx`, import `@fontsource/roboto/400.css`, `@fontsource/roboto/500.css`, `@fontsource/source-serif-pro/600.css` and `@fontsource/source-serif-pro/700.css`.
- [ ] **Step 3:** Run `pnpm dev`. Check that the h1 renders in Roboto with the old background color. Then run `pnpm build`. Expected: passes.
- [ ] **Step 4:** Commit: `add design tokens, fonts and base styles`.

---

### Task 4: Pure app logic

**Files:**
- Create: `src/lib/sortPlaces.ts`, `src/lib/navigation.ts`, `src/lib/formatDate.ts`, `src/lib/visitCount.ts`, `src/state.ts`, `src/data/places.ts`
- Test: `src/lib/*.test.ts`, `src/state.test.ts`

**Interfaces:**
- Consumes: `Place`, `Tapa` from Task 2.
- Produces:
  - `sortPlaces(places: Place[]): Place[]`
    - Returns new arrays and never mutates its input.
    - Drops places with no tapas.
    - Sorts each place's tapas by date, newest first.
    - Sorts places ascending by their newest tapa's date. This matches `processTapas.js`, which sorts by `tapas[0]` after the descending sort.
  - `nextIndex(current: number, count: number): number` and `prevIndex(current: number, count: number): number`: both wrap around.
  - `slideDirection(from: number | null, to: number, count: number): 'forward' | 'backward'`
    - Same rules as `SidebarChild.getDirection`: going first → last is backward, last → first is forward, otherwise compare the indexes.
    - From `null`, it's `'forward'`.
  - `formatDate(isoDate: string): string`: `Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })`.
  - `visitCount(tapas: Tapa[]): number`: the number of distinct dates.
  - In `state.ts`:
    - `type State = { currentIndex: number | null; mapZoomed: boolean; aboutVisible: boolean }`
    - `type Action = { type: 'select'; index: number | null } | { type: 'next' } | { type: 'prev' } | { type: 'close' } | { type: 'toggleAbout' } | { type: 'setMapZoomed'; zoomed: boolean }`
    - `initialState: State`
    - `reducer(count: number): (state: State, action: Action) => State`
  - In `data/places.ts`: `export const places: Place[] = sortPlaces(raw)`.

Reducer rules:
- `next` and `prev` do nothing when `currentIndex` is null.
- `close` hides About if it's visible; otherwise it sets `currentIndex` to null. This matches `navHelpers.onClose`.

- [ ] **Step 1:** Write the failing tests. Each `it` is its own paragraph.
  - `sortPlaces`: tapas end up newest first. Places end up ordered by their newest tapa. A place with `tapas: []` is dropped. The input array is unchanged (`expect(input).toEqual(copy)`).
  - `nextIndex(33, 34)` is `0`, and `prevIndex(0, 34)` is `33`.
  - `slideDirection`:
    - `(0, 33, 34)` is `'backward'`
    - `(33, 0, 34)` is `'forward'`
    - `(4, 5, 34)` is `'forward'`
    - `(5, 4, 34)` is `'backward'`
    - `(null, 7, 34)` is `'forward'`
  - `formatDate('2016-11-29')` is `'Tuesday, November 29'`. Also run the test under `process.env.TZ = 'America/Los_Angeles'` (Review Focus 1).
  - `visitCount`: two tapas dated `2016-11-17` and one dated `2016-11-25` give `2`.
  - `reducer(34)`:
    - `close` with About visible hides About and keeps `currentIndex`.
    - `close` with About hidden clears `currentIndex`.
    - `next` from 33 goes to 0.
    - `next` from null stays null.
- [ ] **Step 2:** Run `pnpm test src/lib src/state.test.ts`. Expected: FAIL, because the modules don't exist.
- [ ] **Step 3:** Implement the functions with the signatures above.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: `add sorting, navigation and formatting logic`.

---

### Task 5: Static layout (header, footer, about, app window)

**Files:**
- Create: `src/components/Header/Header.tsx` + `.module.css`, `Footer`, `About`, `AppWindow` (same pattern), `src/lib/transitionClasses.ts`
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`
- Port from `public/app/components/{Header,Footer,About,AppWindow}/*`

**Interfaces:**
- `transitionClasses(name: string): CSSTransitionClassNames` returns `{ appear: `${name}-enter`, appearActive: `${name}-enter-active`, enter: `${name}-enter`, enterActive: `${name}-enter-active`, exit: `${name}-leave`, exitActive: `${name}-leave-active` }`.
  - These are global class names, so the `:global(.about-enter)` rules port unchanged.
- `Footer({ aboutVisible, pinActive, onAboutClick }: { aboutVisible: boolean; pinActive: boolean; onAboutClick: () => void })`
- `About({ visible, onClose }: { visible: boolean; onClose: () => void })`
- `AppWindow({ sliderActive, mapLoaded, children }: { sliderActive: boolean; mapLoaded: boolean; children: ReactNode })`
  - The old `pinsLoaded` prop becomes `mapLoaded`, which is true after the map's `load` event (wired in Task 6). Until then it shows "Loading Map".

Transitions use `react-transition-group` `CSSTransition` with `nodeRef` and `unmountOnExit`. Timeouts:
- About: 600 / 600
- loader: exit 600, no enter

- [ ] **Step 1:** Write the failing tests in `App.test.tsx`:
  - `toggles the about overlay`:
    1. Click "What are Tapas?".
    2. Expect heading "Tapas in Andalucia" to be visible, and the button to read "OK Thanks".
    3. Click "×".
    4. `await waitFor` until the heading is gone.
  - `shows the loading message until the map loads`: render, then `expect(screen.getByText('Loading Map'))`.
- [ ] **Step 2:** Run `pnpm test src/App.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Port the four components and their SCSS to CSS Modules.
  - Use the same markup, copy, SVGs and class names.
  - `styleName='x'` becomes `className={styles.x}`, and a kebab-case class becomes `styles['about-inner']`.
  - Wire `aboutVisible` and `toggleAbout` through `useReducer(reducer(places.length), initialState)` in `App`.
  - Install `pnpm add react-transition-group` and `pnpm add -D @types/react-transition-group`.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. Then run `pnpm dev` and compare the header, footer and About overlay against the old screenshots or the live 2018 build at `tapas.larutadelmahr.com`.
- [ ] **Step 5:** Commit: `port header, footer, about overlay and app window`.

---

### Task 6: Map and pins

**Files:**
- Create: `src/components/TapasMap/TapasMap.tsx` + `.module.css`, `src/components/TapasPin/TapasPin.tsx` + `.module.css`, `src/lib/mapCamera.ts`, `src/config.ts`
- Modify: `src/App.tsx`, `.env.example` (`VITE_MAPBOX_TOKEN=pk.your-token`)
- Test: `src/lib/mapCamera.test.ts`, `src/components/TapasMap/TapasMap.test.tsx`

**Interfaces:**
- `MAPBOX_TOKEN: string | undefined` comes from `import.meta.env.VITE_MAPBOX_TOKEN`.
- `boundsFor(places: Place[], where: string): [[number, number], [number, number]]` returns `[[west, south], [east, north]]`.
- `distanceKm(a: LngLat, b: LngLat): number` uses the haversine formula. `type LngLat = { lng: number; lat: number }`.
- `nextCenter(prev: CameraState, next: CameraState, places: Place[]): LngLat | null`, with `type CameraState = { activeIndex: number | null; zoomed: boolean }`.
  - It's a port of `getUpdatedBounds`.
  - It returns `null`, meaning keep the current center, on zoom-in start (`prev.activeIndex === null`, `next.activeIndex !== null` and zoomed unchanged) and on zoom-out end (zoomed changed and `prev.activeIndex === null`).
  - Otherwise it returns the new active place's coordinates, falling back to the previous active place's.
- `TapasMap({ places, activeIndex, zoomed, onSelect, onLoad }: { places: Place[]; activeIndex: number | null; zoomed: boolean; onSelect: (i: number) => void; onLoad: () => void })`
- `TapasPin({ active, onClick }: { active: boolean; onClick: () => void })`

Map setup:
- `<Map mapboxAccessToken={MAPBOX_TOKEN} mapStyle="mapbox://styles/mapbox/light-v11" keyboard={false} initialViewState={{ bounds: boundsFor(places, 'Granada'), fitBoundsOptions: { padding: { top: 10vh, bottom: 10vh, left: 5vw, right: 5vw } } }}>`. The padding values are computed in px from `window.innerWidth` and `window.innerHeight`, which gives the old 90% × 80% fit.
- A `<NavigationControl position="bottom-left" showCompass={false} />`.
- One `<Marker>` per place, with a `TapasPin` as its child.
- On `load`: recolor to match `public/app/config/mapStyles.json`:
  - land/background `#f5f5f2`
  - water `#c7eced`
  - parks `#bae5ce`
  - hide POI labels
  - desaturate roads

  Then call `onLoad()`.
- When `activeIndex` or `zoomed` changes:
  - Call `map.resize()`, since the container width changes with the sidebar.
  - Apply `nextCenter`.
  - Use `easeTo({ center, duration: 600 })`. If `distanceKm` from the current center is over 50, use `jumpTo` instead.
- With no `MAPBOX_TOKEN`, render `<div className={styles.error}>Map unavailable: missing Mapbox token.</div>` instead of `<Map>`, and still call `onLoad()` so the loader clears (Review Focus 2).

- [ ] **Step 1:** Write the failing tests.
  - `mapCamera.test.ts`:
    - `boundsFor` with 3 Granada places and 1 Sevilla place covers only the Granada ones.
    - `distanceKm` from Granada (37.1773, -3.5986) to Sevilla (37.3891, -5.9845) is `toBeCloseTo(212, 0)`.
    - `nextCenter`:
      - zoom-in start returns `null`
      - zoom-out end returns `null`
      - moving between pins 2 → 3 returns place 3's coordinates
      - closing (`activeIndex` 3 → null, zoomed unchanged) returns place 3's coordinates
  - `TapasMap.test.tsx`:
    - Mock `react-map-gl/mapbox` with `vi.mock`: `Map` renders its children in a div, and `Marker` renders its children.
    - `renders one pin per place and marks the active one`: 3 places with `activeIndex: 1`. Expect 3 pin buttons, and only the second has the active class.
    - `selects a place when its pin is clicked`: clicking pin 3 calls `onSelect(2)`.
    - `shows a message when the token is missing`: `vi.stubEnv('VITE_MAPBOX_TOKEN', '')`. Expect the text "Map unavailable" and that `onLoad` was called.
- [ ] **Step 2:** Run `pnpm test src/lib/mapCamera.test.ts src/components/TapasMap`. Expected: FAIL.
- [ ] **Step 3:** Implement `mapCamera.ts`, `TapasPin` and `TapasMap`.
  - The pin is a `<button type="button" aria-label={place.title}>` styled as the old `.pin` / `.active` div. That makes it focusable and gives tests a role.
  - Replace `darken($orange, 5%)` and `darken($orange, 10%)` with hex values computed from `#E6AF2E` by lowering HSL lightness 5 and 10 points (Sass `darken` semantics). Add them as `--orange-dark-5` and `--orange-dark-10` in `tokens.css`.
  - Install `pnpm add react-map-gl mapbox-gl`.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS.
- [ ] **Step 5:** Manual check. This needs the user's `pk.` token in `.env`.
  1. Run `pnpm dev`.
  2. The map fits the Granada pins, looks like the old muted style, and the pins are orange.
  3. Clicking a pin pans to it.
- [ ] **Step 6:** Commit: `add mapbox map with tapas pins`.

---

### Task 7: Sidebar and tapas list

**Files:**
- Create: `src/components/Sidebar/Sidebar.tsx` (port of `SidebarParent`), `SidebarPanel.tsx` (port of `SidebarChild`), `TapasList.tsx`, `Sidebar.module.css`, `src/components/TapasListItem/TapasListItem.tsx` + `.module.css`, `src/components/Rating/Rating.tsx`, `src/components/ImageLoader/ImageLoader.tsx` + `.module.css`
- Modify: `src/App.tsx`
- Test: `src/components/Sidebar/Sidebar.test.tsx`, `src/components/ImageLoader/ImageLoader.test.tsx`

**Interfaces:**
- Consumes: `formatDate`, `visitCount`, `slideDirection` (Task 4) and `transitionClasses` (Task 5).
- `Sidebar({ places, currentIndex }: { places: Place[]; currentIndex: number | null })`
  - Outer transition `sidebar`, 1000 / 1000.
  - Inner slider: a `TransitionGroup` keyed by place title, with class `slider-${direction}`, 400 / 400.
  - Use `childFactory` so the exiting panel gets the new direction class.
  - Keep the previous index in a ref so `slideDirection(prev, current, count)` can be computed.
- `TapasListItem({ tapa }: { tapa: Tapa })`: the image src is `/images/${tapa.image}`.
- `Rating({ rating }: { rating: number })`: 5 SVG stars, each with `data-star="full" | "half" | "empty"` for tests. The half-star logic is from `TapasListItem.js`.
- `ImageLoader({ src }: { src: string })`: states are `unloaded`, `loaded` and `empty`. An `onError` sets `empty` and stops the spinner (Review Focus 3).
- `TapasList`: the scroll container gets the `untopped` class when `scrollTop > 0`.

- [ ] **Step 1:** Write the failing tests.
  - `Sidebar.test.tsx`:
    - `shows the place header`: a place with 3 tapas on 2 dates gives heading `title`, the text `where`, "Visited twice" and "3 tapas total".
    - `uses singular tapa`: a place with 1 tapa gives "1 tapa total" and "Visited once".
    - `says N times for 3+ visits`: 3 distinct dates give "Visited 3 times".
    - `renders nothing when no place is selected`: `currentIndex: null` gives no `heading` with the place title.
    - `lists tapas with formatted dates`: shows "Tuesday, November 29".
  - `Rating` (in the same file):
    - `3.5` gives `['full','full','full','half','empty']`
    - `0` gives five `'empty'`
    - `5` gives five `'full'`
  - `ImageLoader.test.tsx`:
    - `stops spinning when the image fails`: `fireEvent.error(img)`, then expect the container's empty-state class and no spinner class.
- [ ] **Step 2:** Run `pnpm test src/components/Sidebar src/components/ImageLoader`. Expected: FAIL.
- [ ] **Step 3:** Port the components and SCSS. Wire `<Sidebar places={places} currentIndex={state.currentIndex} />` into `AppWindow` after the map.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. In `pnpm dev`, click a pin: the sidebar slides in with photos, stars and dates.
- [ ] **Step 5:** Commit: `port sidebar and tapas list`.

---

### Task 8: Navigation: nav buttons, keyboard and map zoom timing

**Files:**
- Create: `src/components/ListNav/ListNav.tsx` + `.module.css`, `src/hooks/useKeyboardNav.ts`
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- `ListNav({ visible, onNavClick }: { visible: boolean; onNavClick: (target: 'next' | 'prev' | 'close') => void })`
  - Transition `nav`, 400 / 400.
  - Visible when `currentIndex !== null && !aboutVisible`.
- `useKeyboardNav(dispatch: Dispatch<Action>, active: boolean): void`
  - Listens on `window` `keydown`.
  - Does nothing unless `active` (a pin is selected).
  - Keys: ArrowRight and ArrowDown → `next`; ArrowLeft and ArrowUp → `prev`; Escape → `close`.
  - Debounced on the leading edge with 400 ms: the first key fires, and later keys are ignored until 400 ms pass with no key.
- In `App`: when `currentIndex === null` flips (opened or closed), dispatch `setMapZoomed(currentIndex !== null)` after a 600 ms `setTimeout` in a `useEffect`, cleared on cleanup.

- [ ] **Step 1:** Write the failing tests in `App.test.tsx`. Use `vi.useFakeTimers({ shouldAdvanceTime: true })` and the mocked map from Task 6.
  - `moves between places with the nav buttons`:
    1. Click pin 1.
    2. Click "next". Expect place 2's heading.
    3. Click "prev". Expect place 1's heading.
  - `wraps from the first place to the last`: open pin 1, press `{ArrowLeft}`, and expect the last place's heading.
  - `ignores arrow keys when no place is open`: press `{ArrowRight}`, and expect no sidebar heading.
  - `escape closes about before closing the place`:
    1. Open a pin, then open About.
    2. Press `{Escape}`. Expect the About heading gone and the place heading still there.
    3. Wait 400 ms, then press `{Escape}`. Expect the place heading gone.
  - `ignores repeated keys within 400ms` (Review Focus 4): open pin 1 and press `{ArrowRight}` three times with 50 ms gaps. Expect place 2, not place 4.
  - `hides the nav while about is open`: open a pin and About. Expect no "next" button.

  The nav buttons need accessible names, so add `aria-label`s: "previous", "next", "close".
- [ ] **Step 2:** Run `pnpm test src/App.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Port `ListNav` and its SCSS, write `useKeyboardNav`, and wire the zoom timer.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. In `pnpm dev`, check:
  - Arrow keys and Esc work.
  - The slide direction matches the key.
  - Moving between Granada and Sevilla jumps instead of animating.
  - The map recenters after the sidebar opens.
  - At 375 px width, the layout matches the old mobile layout.
- [ ] **Step 5:** Commit: `add pin navigation with buttons and arrow keys`.

---

### Task 9: Head tags and og image

**Files:**
- Modify: `index.html`
- Create: `public/og.png` (1200×630)

- [ ] **Step 1:** Add the OG and itemprop tags from `index.ejs` to `index.html`.
  - Change `og:url` to `https://tapas.larutadelmahr.com/`.
  - Change `og:image` and `itemprop=image` to `https://tapas.larutadelmahr.com/og.png`.
- [ ] **Step 2:** Make `og.png`:
  1. Run `pnpm build && pnpm preview`.
  2. Open the site at 1200×630 in a browser.
  3. Select Taberna La Tana and screenshot the viewport.
  4. Save it as `public/og.png`.
- [ ] **Step 3:** Run `pnpm build`, then `grep -c 'og:' build/index.html`. Expected: 6. Also check that `build/og.png` exists.
- [ ] **Step 4:** Commit: `add open graph tags and preview image`.

---

### Task 10: Remove the old app and update the README

**Files:**
- Delete: `public/app/`, `public/styles/`, and anything else left under `public/` except `images/` and `og.png`
- Modify: `README.md`

- [ ] **Step 1:** Run `git rm -r public/app public/styles`. Check that `ls public` shows only `images` and `og.png`.
- [ ] **Step 2:** Update the README.
  - Keep the intro paragraph.
  - Replace the "Built with" list with: Vite, React, TypeScript, Mapbox (react-map-gl).
  - Add "Develop": `pnpm install`, copy `.env.example` to `.env` and set `VITE_MAPBOX_TOKEN`, then `pnpm dev`.
  - Add "Build": `pnpm build` outputs to `build/`.
  - Add "Update data": edit in the review tool, then `pnpm import-draft <path to tapas.draft.json>`.
- [ ] **Step 3:** Run `pnpm test && pnpm build`. Expected: both pass, and `build/` has no `app/` or `styles/` folders.
- [ ] **Step 4:** Commit: `remove the old webpack app`.
