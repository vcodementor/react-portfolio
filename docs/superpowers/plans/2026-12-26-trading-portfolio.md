# Trading-Style 3D Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the portfolio with a 3D candlestick background, skill ticker, tilt cards and Google palette.

**Architecture:** Same single-page app (`Portfolio.jsx` switches sections). Pure logic goes in small tested modules; `ThreeBackground.jsx` is replaced by `TradingBackground.jsx`; colors come from Tailwind tokens.

**Tech Stack:** React 19 (after Task 1b), Astryx, react-scripts 5.0.1, Tailwind 3, three 0.166, Jest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-26-trading-portfolio-design.md`

## Global Constraints
- New npm packages only as listed in Tasks 1b and 2. No changes to text content or links.
- Palette: blue `#4285F4`, red `#EA4335`, yellow `#FBBC04`, green `#34A853`; text/button blue `#1A73E8` light, `#8AB4F8` dark.
- Surfaces: light `#FFFFFF`/`#F8F9FA`, text `#202124`, muted `#5F6368`. Dark `#202124`/`#303134`, text `#E8EAED`, muted `#9AA0A6`.
- No fake prices or percentages.
- Test command: `CI=true npx react-scripts test --watchAll=false <path>`.
- Use the `ui-ux-pro-max` and `frontend-design` skills for visual choices not fixed here. Font: Inter (link in `public/index.html`, set as Tailwind `font-sans` in Task 2). Dark theme stays default.
- Before Tasks 3-5, look up references with the `21st` skill (`npx -y @21st-dev/cli find "<query>"`, needs `21st login` by the owner). Adapt ideas; add no packages. If not signed in, skip and say so.
- Reduced motion is read live (`matchMedia` `change` listener), not once.
- `src/components/SkillsSection.jsx` has the owner's uncommitted skill additions: keep them.

## Review Focus
1. WebGL unavailable: page renders, no crash (Task 3).
2. Theme toggled many times: old animation loop and renderer are released (Task 3).
3. Reduced motion: no animation loop (Task 3).
4. Touch pointer on cards: no stuck tilt (Task 5).
5. Narrow screen: ticker causes no horizontal page scroll (Task 4).

---

### Task 1: Make the app run again

**Files:** Modify `package.json`, `package-lock.json`; delete `src/App.test.jsx` (stale CRA test for "learn react" text).

**Interfaces:** Produces: working `npm start`, `npm run build`, test command.

- [ ] Set aside broken dependency changes (reversible): `git stash push -m "audit-fix leftovers" -- package.json package-lock.json`
- [ ] `npm ci`. Expected: exit 0, `node_modules/.bin/react-scripts` exists. Do not run `npm audit fix --force`.
- [ ] `npm run build`. Expected: "Compiled" (warnings allowed).
- [ ] `git rm src/App.test.jsx`, commit `fix: restore working dependencies`

### Task 1b: React 19 (required by Astryx)

**Files:** Modify `package.json`, `package-lock.json`.

- [ ] `npm uninstall @react-three/fiber @react-three/drei` (nothing in `src` imports them, and their installed versions do not support React 19).
- [ ] `npm install react@^19 react-dom@^19 @testing-library/react@^16 @testing-library/dom`
- [ ] `npm run build`, then click through all four sections: no console errors.
- [ ] Commit `chore: upgrade to React 19`

### Task 2: Astryx and Google palette

**Files:** Modify `tailwind.config.js`, `public/index.html` (theme-color `#202124`), every file in `src/components/` except `ThreeBackground.jsx`.

**Interfaces:** Produces Tailwind colors:
`gblue {DEFAULT:#4285F4, strong:#1A73E8, soft:#8AB4F8}`, `gred #EA4335`, `gyellow #FBBC04`, `ggreen #34A853`, `ink {DEFAULT:#202124, surface:#303134, text:#E8EAED, muted:#9AA0A6}`, `paper {DEFAULT:#FFFFFF, surface:#F8F9FA, muted:#5F6368}`.

- [ ] `npm install @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex@^0.19`
- [ ] In `src/index.jsx` import `@astryxdesign/core/reset.css`, `astryx.css` and `theme-neutral/theme.css` before `./index.css`. No StyleX build plugin is needed.
- [ ] Look up custom theming in Context7 (`/meta/astryx`) and create an Astryx theme with the palette above, light and dark, following `darkMode`.
- [ ] Use Astryx `Button` and `Card` for the hero buttons and the skill, project and review cards (Task 5 tilts these). Tailwind stays for layout. Mock `@astryxdesign/core` in Jest tests if it fails to load.
- [ ] Add the colors under `theme.extend.colors`.
- [ ] Replace cyan/indigo/purple/gray classes: light accent `gblue-strong`, dark accent `gblue-soft`; backgrounds and text per surfaces above; gradients become flat fills; review stars `gyellow`; "Available for hire" `ggreen` border and tint.
- [ ] Check: `grep -rnE "cyan|indigo|purple" src/components --exclude=ThreeBackground.jsx` returns nothing; `npm run build` passes.
- [ ] Commit `style: apply Google color theme`

### Optional: Stitch mockup before Task 3

Needs the Stitch MCP server, which is not set up (owner adds it with an API key). If set up: use `stitch::generate-design` for a hero mockup with the palette, and get the owner's pick. If not: skip and say so.

### Task 3: 3D candlestick background

**Files:** Create `src/three/candles.js`, `src/three/candles.test.js`, `src/components/TradingBackground.jsx`, `src/components/TradingBackground.test.jsx`; modify `src/components/Portfolio.jsx`; delete `ThreeBackground.jsx`.

**Interfaces:** Produces `makeCandles(count: number, seed = 1): {open, high, low, close}[]` and default export `TradingBackground({ darkMode: boolean })`.

- [ ] Write `candles.test.js`:
```js
import { makeCandles } from './candles';
test('candles are valid, continuous, repeatable', () => {
  const c = makeCandles(40);
  expect(c).toHaveLength(40);
  c.forEach((k, i) => {
    expect(k.high).toBeGreaterThanOrEqual(Math.max(k.open, k.close));
    expect(k.low).toBeLessThanOrEqual(Math.min(k.open, k.close));
    if (i) expect(k.open).toBe(c[i - 1].close);
  });
  expect(makeCandles(40)).toEqual(c);
  expect(c.some(k => k.close > k.open)).toBe(true);
  expect(c.some(k => k.close < k.open)).toBe(true);
});
```
- [ ] Write `TradingBackground.test.jsx`. Mock `three` with `jest.mock` (CRA Jest cannot load its `.cjs` build): a `WebGLRenderer` mock with `domElement = document.createElement('canvas')` and `jest.fn` `setSize`, `setClearColor`, `render`, `dispose`; stubs for the other classes used. Three tests:
  - `renders when WebGL is unavailable`: renderer constructor throws; `render()` does not throw.
  - `releases loop and renderer on unmount`: `unmount()` calls `cancelAnimationFrame` and `dispose`.
  - `no animation loop with reduced motion`: `window.matchMedia` returns `matches: true`; `requestAnimationFrame` not called, `render` called once.
- [ ] Run both test files. Expected: FAIL, modules not found.
- [ ] Implement `makeCandles` (small seeded PRNG, not `Math.random`).
- [ ] Implement `TradingBackground`: one box (body) and one thin box (wick) per candle, `ggreen` if `close >= open` else `gred`; faint `gblue` grid; 20 candles under 768px, else 40; group rotates toward mouse; opacity low enough (about 0.35 light, 0.45 dark) to keep text readable; handle resize. Renderer creation in `try/catch`. Cleanup: cancel frame, remove listeners and canvas, dispose geometries, materials, renderer. Wrapper `aria-hidden`, `fixed inset-0 -z-10 pointer-events-none`.
- [ ] In `Portfolio.jsx` use it and add `relative isolate` to the root div (without it the root background paints over the `-z-10` canvas).
- [ ] Run tests (PASS), `npm run build`, view in browser in both themes.
- [ ] Commit `feat: 3D candlestick background`

### Task 4: Skill ticker

**Files:** Create `src/components/Ticker.jsx`, `Ticker.test.jsx`; modify `Navigation.jsx` (render under the nav row), `HomeSection.jsx` (`pt-16` to `pt-28`), Projects/Blogs/Contact sections (top padding `pt-28`), `tailwind.config.js` (`ticker` keyframes, translateX 0 to -50%).

**Interfaces:** Produces default export `Ticker({ darkMode: boolean })`.

- [ ] Test: `screen.getAllByText('REACT')` has 2 items; exactly one list has no `aria-hidden`; container class contains `overflow-hidden`; track class contains `motion-reduce:animate-none`; `container.textContent` does not match `/[$%]/`.
- [ ] Run, expected FAIL.
- [ ] Implement: symbols `REACT, NODE, PYTHON, AWS, DOCKER, NEXTJS, LANGCHAIN, SEO, SHOPIFY, FLUTTER`, each with `▲` in `ggreen`; list rendered twice for a seamless loop; pause on hover.
- [ ] Run (PASS). At 375px width: no horizontal page scroll, mobile menu still opens, headings not hidden.
- [ ] Commit `feat: skill ticker`

### Task 5: 3D tilt cards

**Files:** Create `src/three/tilt.js`, `tilt.test.js`; modify Skills, Projects, Reviews sections.

**Interfaces:** Produces `tiltAngles(x, y, width, height, max = 6): {rx, ry}` and `tiltHandlers = { onPointerMove, onPointerLeave }` (spread onto a card).

- [ ] Test:
```js
expect(tiltAngles(50, 50, 100, 100)).toEqual({ rx: 0, ry: 0 });
expect(tiltAngles(100, 0, 100, 100)).toEqual({ rx: 6, ry: 6 });
expect(tiltAngles(999, 999, 100, 100)).toEqual({ rx: -6, ry: 6 });
expect(tiltAngles(1, 1, 0, 0)).toEqual({ rx: 0, ry: 0 });
const el = document.createElement('div');
tiltHandlers.onPointerMove({ pointerType: 'touch', currentTarget: el });
expect(el.style.transform).toBe('');
```
- [ ] Run, expected FAIL.
- [ ] Implement: clamp to ±max; `perspective(800px) rotateX() rotateY()` on `currentTarget`; skip touch and reduced motion; leave resets to `''`.
- [ ] Spread on the three card types, remove their `hover:scale-105` (conflicts with `transform`).
- [ ] Run all tests, `npm run build`, check all four sections in both themes.
- [ ] Commit `feat: 3D tilt cards`

---

### Task 6: Blender trading prop

**Files:** Create `assets-src/trading_prop.py`, `public/models/trading-prop.glb`; modify `TradingBackground.jsx` and its test.

**Interfaces:** Produces `/models/trading-prop.glb`, loaded with `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js`.

- [ ] Write a Blender Python script (original low-poly bull beside three rising candles, Google colors) that exports the GLB. Run `blender -b -P assets-src/trading_prop.py`. Blender MCP is optional and currently disabled for this project.
- [ ] Check: file exists and `du -k public/models/trading-prop.glb` is 300 or less.
- [ ] Test (mock the loader module): `page renders when model load fails` (loader calls the error callback; no throw).
- [ ] Load it right of the hero on screens 1024px and wider; dispose on cleanup. Verify in browser.
- [ ] Commit `feat: Blender trading prop`

### Task 7: MapAnything 3D portrait

**Files:** Create `assets-src/portrait.md` (exact commands used), `public/models/portrait.glb`; modify `TradingBackground.jsx` or create `src/components/Portrait3D.jsx` and use it in `HomeSection.jsx`.

**Interfaces:** Consumes the `GLTFLoader` pattern from Task 6. Produces default export `Portrait3D()`.

- [ ] Outside the repo, in a new Python 3.12 environment: clone `https://github.com/facebookresearch/map-anything`, `pip install -e .` (downloads several GB; ask the owner first).
- [ ] Put a copy of `profile.png` alone in a folder, then `python scripts/demo_images_only_inference.py --apache --image_folder <folder> --save_glb --output_path portrait.glb`.
- [ ] Risks to check before going on: the README shows neither single-image use nor Apple Silicon support. If it fails or one photo gives only a flat or broken shape, stop and report; ask the owner for 10-20 photos taken around them.
- [ ] Reduce to at most 50,000 points and 1 MB; copy to `public/models/portrait.glb`.
- [ ] Test: `shows the flat photo when WebGL is unavailable`: an `img` with non-empty `alt` is rendered.
- [ ] Implement `Portrait3D` with slow mouse tilt, still under reduced motion. Verify in browser.
- [ ] Commit `feat: 3D portrait`
