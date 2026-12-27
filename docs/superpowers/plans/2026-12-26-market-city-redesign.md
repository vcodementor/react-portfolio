# Market City Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the portfolio as a scroll-driven 3D market city in Google colors.

**Architecture:** One scrolling page of HTML sections over a fixed three.js canvas. Pure modules decide where towers stand and where the camera is for a given scroll position; one component draws.

**Tech Stack:** React 19, three 0.166 (plain), Tailwind 3, Astryx buttons, Jest. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-26-market-city-redesign.md`

## Global Constraints
- Colors: `#4285F4`, `#EA4335`, `#FBBC04`, `#34A853`; surfaces `#F8F9FA`/`#202124`; neutrals `#DADCE0`, `#E8EAED`; text blue `#1A73E8`/`#8AB4F8`.
- Font Google Sans (Google Fonts link in `public/index.html`). Light theme by default.
- No invented projects, clients or numbers. Text and links come from the current components.
- Stay on branch `trading-portfolio`. Test: `CI=true npx react-scripts test --watchAll=false`. Build: `CI=true npm run build`.
- Use `ui-ux-pro-max` and `frontend-design` for choices not fixed here.

## Review Focus
1. No WebGL: every section readable and usable (Task 4).
2. Reduced motion: camera does not fly, nothing loops (Task 4).
3. 375px: no sideways scroll, city does not cover text (Task 6).
4. Fast scroll or nav jump: camera lands on the right stop (Task 3).
5. Feed or market offline: sections still look finished (Task 5).

---

### Task 1: Fix review findings that survive the redesign

**Files:** `src/blog/format.js`, `src/market/useMarket.js` and their tests; `Ticker.jsx`, `ProjectsSection.jsx`.

- [ ] Tests first: `formatPost({title:'t', link:'javascript:x'}).link` is `'#'` and missing `content`/`categories` do not throw; with no `window.WebSocket`, `status` becomes `'offline'`; two ticks within 500 ms leave the candle `close` at the second price (throttle quotes only, not candles).
- [ ] Run (FAIL), fix, run (PASS).
- [ ] `Ticker`: add a button `aria-label="Pause ticker"` (test: click sets `aria-pressed="true"`); scrollable under reduced motion.
- [ ] Replace the `<button>` nested in the project `<a>` with a `<span>`.
- [ ] Commit `fix: review findings`

### Task 2: Day/night tokens and layout shell

**Files:** `tailwind.config.js`, `public/index.html`, `src/theme/google.js`, `src/redux/useGlobalState.jsx`, `Portfolio.jsx`, `Navigation.jsx`; create `src/data/projects.js`.

**Interfaces:** Produces `projects: {title, category, tech: string[], description, link, color: string}[]` (moved from `ProjectsSection.jsx`, AI/ML first, colors cycle the four); section ids `home, projects, skills, market, reviews, blogs, contact`.

- [ ] Test `navigation links point to every section`: each id above except `reviews` has a link `href="#id"`.
- [ ] `darkMode` starts `false`. `Portfolio` renders all sections in order; `activeSection` and section switching are removed.
- [ ] Text column: max 34rem, left side on screens 1024px and wider.
- [ ] Run tests, build, commit `feat: single-page shell`

### Task 3: City layout and camera path

**Files:** Create `src/city/layout.js`, `path.js` and tests.

**Interfaces:** Produces
`cityLayout(projectCount: number, seed = 1): {x, z, height, project: number | null}[]`
`cameraAt(progress: number, stops: {position: number[], target: number[]}[]): {position: number[], target: number[]}`

- [ ] Tests: `cityLayout(6)` has 6 entries with distinct `project` 0 to 5, each taller than every `null` block; no two blocks share `x,z`; same seed gives same result. `cameraAt(0, s)` equals `s[0]`; `cameraAt(1, s)` equals the last; `cameraAt(0.5, [a, b])` is the midpoint; `-1`, `2` and `NaN` clamp to an end.
- [ ] Run (FAIL), implement with smoothstep between neighbouring stops, run (PASS), commit `feat: city layout and camera path`

### Task 4: CityScene

**Files:** Create `src/city/CityScene.jsx` and test; delete `TradingBackground.jsx`, its test, `src/three/framing*`.

**Interfaces:** Consumes Task 3, `projects`, `candles`, `bullish`. Produces `CityScene({darkMode, projects, candles, bullish})`.

- [ ] Port the three tests from `TradingBackground.test.jsx` (no WebGL, cleanup, reduced motion). Add: cleanup calls `forceContextLoss`. Run (FAIL).
- [ ] Implement: orthographic-style view, one box per block, project towers in their color and grey otherwise, soft shadows, towers rise on load; scroll position drives `cameraAt`; reuse bull/bear/coin models, loaded once, not per theme change; night theme lights some tower windows.
- [ ] Live chart district shows real candles only; with no data it stays flat (never `makeCandles`).
- [ ] Run (PASS), build, screenshot day and night, commit `feat: 3D market city`

### Task 5: Sections

**Files:** Rewrite `HomeSection.jsx`, `ProjectsSection.jsx`, `SkillsSection.jsx`, `ReviewsSection.jsx`, `BlogsSection.jsx`, `ContactSection.jsx`, `MarketPanel.jsx`, `Footer.jsx`.

**Interfaces:** Each section is `<section id=...>` with one `h2` (`h1` for home).

- [ ] Test `projects tour lists every project with a safe link`: each title in `projects` is a heading and its link has `rel="noopener noreferrer"`. Test `blog section says when posts cannot load`: rejected fetch shows `Posts are unavailable. Read them on Medium.` with a link. Run (FAIL).
- [ ] Projects: one project per screen height, panel matching the tower color. Skills: seven groups as a compact grid (no carousel). Market panel and ticker sit in `#market`. Each section keeps its current text and links.
- [ ] Run (PASS), build, commit `feat: redesigned sections`

### Task 6: Browser check

- [ ] Screenshot every section at 1440px and 375px, day and night; block ad and analytics requests.
- [ ] Expected: no console errors from app code, no sideways scroll, text never covered by towers, buttons readable.
- [ ] Show the owner the screenshots; fix what fails; commit.

> **Superseded (2026-12-26):** the owner chose a virtual 3D office walkthrough instead. Built from `assets-src/office.py` and `src/office/`.
