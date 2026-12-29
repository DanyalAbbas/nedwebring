# NED CSIT Webring — Agent Instructions

This is a **static webring site** for CSIT students at NED University, Karachi. No build step, no package manager, no framework. The entire site is plain HTML, CSS, and vanilla JavaScript.

---

## Project structure

```
nedwebring/
├── index.html                  # entry point — also holds webringData.sites[]
├── css/style.css               # all styles, including mobile breakpoints
├── javascript/
│   ├── helpers.js              # formatUrl(), fuzzyMatch(), resolveSiteHref() — loaded synchronously before webringData
│   ├── d3.v7.min.js            # local D3 v7 bundle (do not upgrade or swap)
│   ├── d3-ring-chart.js        # interactive ring map, exposes window.NEDRing
│   └── script.js               # directory rendering, search, prev/next routing, mobile drawer
├── portfolios/
│   ├── portfolio.css           # shared CSS for all demo portfolios
│   ├── example-1/index.html   # demo portfolio — editorial dark-sidebar layout
│   ├── example-2/index.html   # demo portfolio — terminal theme
│   ├── example-3/index.html   # demo portfolio — dark sidebar + light content
│   ├── example-4/index.html   # demo portfolio — centred with SVG doodles
│   └── example-5/index.html   # demo portfolio — warm dark numbered list
├── webAssets/
│   ├── ned-logo.png
│   ├── fonts/                  # local Latin Modern fonts (woff/woff2)
│   └── icons/                  # close.svg, expand.svg
├── icon.black.svg
├── icon.white.svg
├── icon.red.svg
└── icon.custom.tsx
```

---

## Running locally

No install required.

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

Opening `index.html` over `file://` also works. The helpers include a `file://` guard so prev/next navigation resolves `index.html` correctly in that mode.

---

## Adding a member to the webring

Edit the `webringData.sites` array in `index.html`. Append new entries **above the closing comment**, never at the top (Danyal Abbas stays first):

```js
const webringData = {
  "sites": [
    { "name": "Danyal Abbas", "year": 2028, "website": "https://danyalabbas.dev" },
    // ↓↓↓ DEMO ENTRIES — replace with real student websites ↓↓↓
    { "name": "Example 1", "year": 2028, "website": "portfolios/example-1/" },
    // ↑ ADD YOUR SITE ABOVE THIS LINE ↑
  ]
};
```

Fields:
- `name` — display name, shown in the directory
- `year` — graduation year as a number, not a string
- `website` — absolute URL (`https://...`) for external sites, relative path (`portfolios/example-1/`) for local demo portfolios

---

## Script load order — do not change

```html
<script src="./javascript/helpers.js"></script>   <!-- sync, defines formatUrl/fuzzyMatch/resolveSiteHref -->
<script>const webringData = { ... };</script>      <!-- inline, must come after helpers -->
<script src="./javascript/d3.v7.min.js" defer></script>
<script src="./javascript/d3-ring-chart.js" defer></script>
<script src="./javascript/script.js" defer></script>
```

`helpers.js` must be synchronous because `webringData` (also synchronous) calls nothing — but `d3-ring-chart.js` and `script.js` both call `formatUrl` and `fuzzyMatch` at runtime. The three `defer` scripts execute in document order, so `d3-ring-chart.js` always runs before `script.js`.

---

## How navigation works

### Prev / next (from a portfolio widget)

Portfolio widgets link to:
```
../../#portfolios/example-1?nav=prev
../../#portfolios/example-1?nav=next
```

`navigateWebring()` in `script.js`:
1. Reads the hash, strips everything after `?` to get the current site key (`portfolios/example-1`)
2. Runs `formatUrl()` on both the key and each `website` entry — this strips trailing slashes, so `portfolios/example-1` matches `portfolios/example-1/`
3. Finds the index, steps ±1 (wrapping), and calls `window.location.replace()` on the next site

### Ring home link (highlight on arrival)

Portfolio widgets also link to:
```
../../#portfolios/example-1
```

`handleHash()` in `script.js` calls `applySearch("portfolios/example-1")`, which:
- Highlights the matching row in the directory list
- Calls `NEDRing.update()` to highlight the matching node in the D3 chart

`d3-ring-chart.js` syncs on chart init: after `makeGraph()` builds the SVG, it immediately reads the current search input and calls `highlight()` if a term is already set. This handles the race where `handleHash` runs before the deferred chart script has built the SVG.

---

## Mobile layout

The breakpoint is `820px`. Below it:

- `.site-header`, `.top-links`, `.ring-panel` are `display: none`
- `.mobile-search-bar` appears fixed at the top
- `.mobile-footer` appears fixed at the bottom, containing:
  - a CLOSE/MORE INFO toggle button
  - `.mobile-drawer` with the ring chart (starts **open** by default — no `hidden` attribute)
  - `.mobile-brand` wordmark

The mobile footer drawer is open on page load. `script.js` calls `NEDRing.initMobile()` on `init()` for mobile viewports so the chart renders immediately without waiting for the toggle.

Page bottom padding (`340px` on mobile) must be tall enough to clear the open drawer. Adjust in `.page` inside the `@media (max-width: 820px)` block in `style.css` if the drawer height changes.

---

## D3 ring chart

The chart lives in `d3-ring-chart.js` and exposes `window.NEDRing`:

```js
window.NEDRing.initDesktop()   // builds chart in #chart-container
window.NEDRing.initMobile()    // builds chart in #chart-container-mobile
window.NEDRing.update(term)    // highlights nodes matching `term`, zooms to them
```

Charts are cached in a `Map` keyed by container ID — calling `initDesktop()` twice is safe.

The stats badge (e.g. `Sites: 6 | Highlighted: 1`) sits at the **top-left** of the SVG (`x:8, y:8`). Its width is measured with `getBBox()`, which returns actual rendered bounds. Do not switch this to `getComputedTextLength()` — it undersizes italic text.

---

## Demo portfolios

The five `portfolios/example-N/` folders are demo entries only — they showcase different visual styles so contributors can see what a portfolio widget looks like in context.

Each portfolio:
- Uses `../portfolio.css` for all styles
- Has a webring widget in its footer with links pointing to `../../#portfolios/example-N?nav=prev/next`
- Uses `../../icon.black.svg` or `../../icon.white.svg` depending on its background colour
- Is listed in `webringData.sites` with a relative path (`portfolios/example-N/`)

**Do not rename or move these folders** without updating both `webringData.sites` in `index.html` and the `ring-arrow`/`ring-home` href values inside the portfolio's own `index.html`.

---

## CSS conventions

- CSS custom properties are defined in `:root` in `style.css`. Use them for colours — do not hardcode hex values inline.
- The mobile breakpoint (`820px`) matches `DESKTOP_BP = 821` in both JS files. If you change one, change all three.
- `portfolio.css` is separate from `style.css` and shared only among demo portfolios. Do not import it from `index.html`.

---

## What NOT to do

- Do not add a build step, bundler, or package manager. This is intentionally zero-dependency.
- Do not upgrade D3. `d3.v7.min.js` is vendored locally on purpose (avoids CDN dependency and version drift).
- Do not move `helpers.js` to a `defer` script — it must be synchronous so `webringData` can safely reference its functions.
- Do not add `hidden` to `#mobile-drawer` in `index.html` — the drawer starts open.
- Do not put `Danyal Abbas` anywhere other than the first entry in `webringData.sites`.
- Do not change icon SVG filenames — portfolios and the README reference them by exact name.

---

## Commit style

Use conventional commits:

```
feat:     new feature
fix:      bug fix
fix(mobile): mobile-specific fix
docs:     README or AGENTS.md only
refactor: restructure without behaviour change
style:    CSS-only change
```

Make separate commits per concern. Do not bundle unrelated changes.
