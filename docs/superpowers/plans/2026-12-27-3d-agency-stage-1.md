# 3D Agency Portfolio, Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A visitor scrolls a client character through the gate, to reception, to Vivek's office, on desktop and phone, and can choose, jump and get in touch.

**Architecture:** The page is ordinary HTML text, one `<section>` per scene, pre-rendered at build time. After load, a lazy chunk adds a fixed 3D canvas behind it and stretches the sections to give the walk its length. Scroll scrubs one GSAP timeline that changes a plain `state` object; the 3D scene only reads that object, so all movement can be tested without a browser.

**Tech Stack:** Vite 8, React 19.3, Three.js, React Three Fiber 9, Drei 10, GSAP 3 + ScrollTrigger, Lenis, Blender 5.3 (`/opt/homebrew/bin/blender`), Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-27-3d-agency-portfolio-prd.md`

## Scope

This plan is PRD stage 1 only. Stages 2 to 5 get their own plans after Vivek approves the look, because that approval may change the characters, camera and scene format they build on.

| Later plan | Adds |
|---|---|
| Stage 2 | `team` and `projects` scenes, concept projects |
| Stage 3 | `lab` scene, flow diagrams, skill wall, glow (React Postprocessing is installed then) |
| Stage 4 | `exit` scene, `/blog` page, analytics |
| Stage 5 | Final checks, move `agency/` to the root, delete the old site |

Adding a scene later means: one entry in `scenes.js`, one room in `layout.json`, tweens in `timeline.js`, one section component.

## Global Constraints

- All new code lives in `agency/`, with its own `package.json`. Do not edit the current site; it stays live.
- Runtime dependencies: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`. Nothing else. React must stay below 19.4 (Fiber's limit).
- Colors: sky `#A8C7FA`, mint `#A8DAB5`, butter `#FDE293`, lavender `#D0BCFF`, coral `#F6AEA9`, walls `#FAFAF7`, text `#202124`, buttons `#1A73E8` with white text. Pastels never color text. Light look only.
- Font: Google Sans. No Google ads. No AI company logos.
- Never lock scrolling. Every action works as normal HTML with a keyboard.
- 3D files for this stage: 3 MB or less in total.
- Units are metres, in Three.js axes: `x` right, `y` up, `z` toward the street. Heading `0` faces `+z`; heading is `atan2(dx, dz)`.
- Copy is first person and plain, with no invented results.

## Review Focus

1. **Flicking or dragging the scrollbar across the whole page:** the character must not spin its legs wildly or slide backwards. (Task 2)
2. **The browser drops the 3D context mid-visit** (common on phones): the visitor gets the readable page, not a blank one. (Task 5)
3. **Reloading halfway down:** the visitor stays in the scene they were in when 3D takes over. (Task 5)
4. **Changing the reception answer later:** the manager's text and buttons follow the new answer. (Task 3)
5. **Rotating a phone or its address bar collapsing:** the visitor stays in the same scene. (Task 7)

## Files

| File in `agency/` | Responsibility |
|---|---|
| `index.html`, `vite.config.js`, `scripts/prerender.mjs` | Shell, build, text into HTML |
| `src/main.jsx`, `src/entry-server.jsx` | Browser start, build-time render |
| `src/App.jsx` | Page mode or world mode, visitor choice |
| `src/content/scenes.js` | Scene order, lengths, lookup |
| `src/content/contact.js` | Actions per visitor |
| `src/ui/Menu.jsx`, `Gate.jsx`, `Reception.jsx`, `Manager.jsx` | Text sections |
| `src/world/layout.json` | Sizes shared by Blender and the browser |
| `src/world/motion.js` | Path, walking, camera; pure functions |
| `src/world/timeline.js` | What happens at each scroll position |
| `src/world/driver.js` | Lenis + ScrollTrigger, jumping |
| `src/world/World.jsx`, `People.jsx`, `quality.js` | 3D scene |
| `assets/arrival.py`, `assets/people.py` | Blender models |

---

### Task 1: Project shell with readable page text

**Files:**
- Create: `agency/package.json`, `agency/vite.config.js`, `agency/index.html`, `agency/scripts/prerender.mjs`, `agency/src/main.jsx`, `agency/src/entry-server.jsx`, `agency/src/App.jsx`, `agency/src/styles.css`, `agency/src/content/scenes.js`, `agency/src/ui/Gate.jsx`
- Modify: `.gitignore` (add `/agency/node_modules`, `/agency/dist`, `/agency/test-results`)
- Test: `agency/src/content/scenes.test.js`, `agency/scripts/prerender.test.mjs`

**Interfaces:**
- Produces:
  - `scenes: {id, label, start, length, rest}[]`; units are screen heights
  - `DURATION: number`, the scrollable length
  - `sceneAt(t: number): scene`
  - `targetFor(choice: 'project'|'hiring'|'looking'): string`, a scene id
  - `render(): string` from `entry-server.jsx`
  - npm scripts `dev`, `build`, `preview`, `test`

- [ ] **Step 1: Create the package.** Install the runtime dependencies above and dev dependencies `vite @vitejs/plugin-react vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @playwright/test`. Scripts: `dev: vite`, `preview: vite preview`, `test: vitest run`, `build: vite build --outDir dist/client && vite build --outDir dist/server --ssr src/entry-server.jsx && node scripts/prerender.mjs`. Set `preview` to serve `dist/client`. Vitest uses `jsdom` and excludes `e2e/`. If jsdom refuses the installed Node 22.16, use its newest major that accepts it.

- [ ] **Step 2: Write the failing tests**

```js
// scenes.test.js
test('scenes follow each other without gaps', () => {
  expect(scenes.map((s) => s.id)).toEqual(['gate', 'reception', 'manager']);
  scenes.forEach((s, i) => expect(s.start).toBe(i ? scenes[i - 1].start + scenes[i - 1].length : 0));
  const last = scenes.at(-1);
  expect(DURATION).toBe(last.start + last.length - 1); // the last screen does not scroll away
});
test('every rest point lies inside its own scene', () => {
  scenes.forEach((s) => expect(sceneAt(s.rest).id).toBe(s.id));
});
test('sceneAt survives positions outside the page', () => {
  expect(sceneAt(-1).id).toBe('gate');
  expect(sceneAt(99).id).toBe('manager');
});
test('reception choices lead to a room that exists', () => {
  expect(targetFor('project')).toBe('manager');
  expect(targetFor('hiring')).toBe('manager');
  expect(targetFor('looking')).toBe('manager'); // becomes "team" in stage 2
});
```

```js
// prerender.test.mjs: runs `npm run build` once in beforeAll (timeout 120 s)
test('text is in the delivered HTML', () => {
  const html = readFileSync('dist/client/index.html', 'utf8');
  expect(html).toContain('Vivek Patel');
  expect(html).toContain('Full Stack AI Developer');
  expect(html).not.toContain('<!--ssr-outlet-->');
  expect(html).not.toContain('adsbygoogle');
});
```

- [ ] **Step 3: Run** `cd agency && npm test`. Expected: FAIL, modules not found.

- [ ] **Step 4: Implement.**
  - `scenes`: gate `start 0, length 2, rest 0`; reception `2, 2, 2.6`; manager `4, 2.5, 4.8`. `DURATION` is 5.5. Labels: "Gate", "Reception", "Manager's office".
  - `targetFor('looking')` returns `'team'` if that scene exists, otherwise the last scene.
  - `prerender.mjs` replaces `<!--ssr-outlet-->` in `dist/client/index.html` with `render()`, using a function replacement so `$` in text is safe.
  - `main.jsx` uses `hydrateRoot` when the root has content, otherwise `createRoot`.
  - `index.html`: title `Vivek Patel | Full Stack AI Developer`, the description from the current `public/index.html`, viewport with `viewport-fit=cover`, Google Sans 400/500/700. Copy the current favicon.
  - Gate copy: heading "Vivek Patel", line "Full Stack AI Developer", line "One developer. A team of AI agents.", hint "Scroll to enter".

- [ ] **Step 5: Run** `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `feat: agency site shell with pre-rendered text`

---

### Task 2: Movement rules

**Files:**
- Create: `agency/src/world/layout.json`, `agency/src/world/motion.js`, `agency/src/world/timeline.js`
- Test: `agency/src/world/motion.test.js`, `agency/src/world/timeline.test.js`

**Interfaces:**
- Consumes: `scenes`, `DURATION`
- Produces:
  - `initialState(): {walk, doors, shotReception, shotManager, sit, greet}`, all numbers
  - `createTimeline(state): gsap.core.Timeline`, paused, duration `DURATION`
  - `pointAt(s: number): {x, z}`, `headingAt(s: number): number`; `s` is metres walked
  - `stepClient(prev, walk: number, dt: number): {walk, heading, phase, amount}`
  - `gait(phase, amount): {hipL, hipR, kneeL, kneeR, shoulderL, shoulderR, bob}` in radians and metres
  - `cameraAt(state): {position: [x,y,z], target: [x,y,z]}`

- [ ] **Step 1: Write `layout.json`**

```json
{
  "path": [[0, 16], [0, -5.6], [9.6, -5.6]],
  "stops": { "gate": 0, "reception": 21.6, "manager": 31.2 },
  "wallHeight": 3.6,
  "walls": [
    [-5, 0, -2, 0], [2, 0, 5, 0],
    [-5, 0, -5, -11], [-5, -11, 5, -11],
    [5, 0, 5, -3.6], [5, -7.6, 5, -11],
    [5, 0, 15, 0], [15, 0, 15, -11], [15, -11, 5, -11]
  ],
  "gate": { "width": 4, "height": 2.8 },
  "receptionDesk": { "at": [0, -8.5], "size": [3.6, 1] },
  "robot": { "at": [0, -9.6], "heading": 0 },
  "managerDesk": { "at": [11.6, -5.6], "size": [1, 2.4] },
  "manager": { "at": [13, -5.6], "heading": -1.5708 },
  "clientChair": [9.6, -5.6],
  "camera": {
    "behind": 3.2, "height": 2.1,
    "reception": { "position": [1.8, 1.9, -3.2], "target": [-0.2, 1.4, -8.5] },
    "manager": { "position": [8.2, 1.9, -3], "target": [12.4, 1.3, -5.4] }
  }
}
```

Walls are `[x1, z1, x2, z2]`. The gaps are the gate and the office doorway, each 4 m wide.

- [ ] **Step 2: Write the failing tests**

```js
// timeline.test.js; at(t) = the state after createTimeline(state).time(t)
test('doors are fully open whenever the client is in the gate', () => {
  for (let t = 0; t <= DURATION; t += 0.02) {
    const s = at(t);
    if (s.walk > 14 && s.walk < 18) expect(s.doors).toBe(1);
  }
});
test('the client stands still while each scene is read', () => {
  expect(at(2.45).walk).toBeCloseTo(21.6);
  expect(at(3.0).walk).toBeCloseTo(21.6);
  expect(at(4.5)).toMatchObject({ sit: 1, greet: 1, shotManager: 1 });
  expect(at(DURATION).walk).toBeCloseTo(31.2);
});
test('scrolling back restores the start', () => {
  const state = initialState();
  const tl = createTimeline(state);
  tl.time(DURATION); tl.time(0);
  expect(state).toEqual(initialState());
});
```

```js
// motion.test.js
test('nobody walks or films through a wall', () => {
  // distance(point, wall) = distance from a point to the wall's line segment
  for (let t = 0; t <= DURATION; t += 0.02) {
    const s = at(t);
    const [x, , z] = cameraAt(s).position;
    layout.walls.forEach((w) => {
      expect(distance(pointAt(s.walk), w)).toBeGreaterThan(0.4);
      expect(distance({ x, z }, w)).toBeGreaterThan(0.3);
    });
  }
});
test('walking back turns the client around, stopping faces forward again', () => {
  let c = { walk: 10, heading: headingAt(10), phase: 0, amount: 0 };
  for (let i = 1; i <= 60; i += 1) c = stepClient(c, 10 - i * 0.02, 1 / 60);
  expect(Math.cos(c.heading - headingAt(9))).toBeLessThan(-0.9);
  for (let i = 0; i < 120; i += 1) c = stepClient(c, c.walk, 1 / 60);
  expect(Math.cos(c.heading - headingAt(9))).toBeGreaterThan(0.99);
  expect(c.amount).toBeLessThan(0.01);
});
test('a huge scroll jump does not spin the legs', () => {
  const c = stepClient({ walk: 0, heading: Math.PI, phase: 0, amount: 0 }, 31.2, 1 / 60);
  expect(c.phase).toBeLessThan(0.4);
  expect(c.amount).toBeLessThanOrEqual(1);
});
test('legs swing in opposition and rest when still', () => {
  const g = gait(1, 1);
  expect(g.hipL).toBeCloseTo(-g.hipR);
  expect(Math.sign(g.shoulderL)).toBe(-Math.sign(g.hipL));
  expect(g.kneeL).toBeGreaterThanOrEqual(0);
  Object.values(gait(1, 0)).forEach((v) => expect(v).toBeCloseTo(0));
});
```

- [ ] **Step 3: Run** `npm test`. Expected: FAIL, modules not found.

- [ ] **Step 4: Implement `timeline.js`.** All tweens use `power1.inOut`:

| Value | From, to | Timeline position |
|---|---|---|
| `doors` | 0 → 1 | 0.5 to 1.1 |
| `walk` | 0 → 21.6 | 0.4 to 2.2 |
| `shotReception` | 0 → 1 | 2.0 to 2.4 |
| `shotReception` | 1 → 0 | 3.0 to 3.3 |
| `walk` | 21.6 → 31.2 | 3.1 to 4.2 |
| `shotManager` | 0 → 1 | 4.0 to 4.4 |
| `greet` | 0 → 1 | 4.1 to 4.4 |
| `sit` | 0 → 1 | 4.2 to 4.5 |

- [ ] **Step 5: Implement `motion.js`.**
  - `pointAt` below 0 continues the first line backwards, so the camera can start outside.
  - One walking cycle (`2π` of phase) covers 1.4 m. Phase advances by distance, forwards or backwards, capped at 3 cycles a second. `amount` eases toward `min(1, speed / 1.2)`.
  - Moving means more than 0.05 m/s. Heading eases along the shorter way round with a time constant of 0.15 s.
  - `cameraAt`: the base position is `pointAt(walk - 3.2)` at height 2.1, looking at the client at height 1.3. Blend linearly to the reception shot by `shotReception`, then to the manager shot by `shotManager`.

- [ ] **Step 6: Run** `npm test`. Expected: PASS.

- [ ] **Step 7: Commit** `feat: walk, camera and scroll timeline rules`

---

### Task 3: Text sections, choices and menu

**Files:**
- Create: `agency/src/content/contact.js`, `agency/src/ui/Menu.jsx`, `agency/src/ui/Reception.jsx`, `agency/src/ui/Manager.jsx`
- Modify: `agency/src/App.jsx`, `agency/src/styles.css`
- Test: `agency/src/content/contact.test.js`, `agency/src/App.test.jsx`

**Interfaces:**
- Consumes: `scenes`, `targetFor`
- Produces:
  - `actionsFor(visitor: 'project'|'hiring'|'looking'|null, links = {bookingUrl, resumeUrl}): {id, label, href}[]`
  - `<Menu here onGo visitor onVisitor />`, `<Reception visitor onChoose />`, `<Manager visitor />`
  - App function `go(id: string, {walk?: boolean})`; before 3D is ready it calls `scrollIntoView` on the section

- [ ] **Step 1: Write the failing tests**

```js
// contact.test.js
const links = { bookingUrl: 'https://book.example', resumeUrl: '/cv.pdf' };
const ids = (v, l = links) => actionsFor(v, l).map((a) => a.id);
test('each visitor gets their own actions', () => {
  expect(ids('project')).toEqual(['enquiry', 'call']);
  expect(ids('hiring')).toEqual(['resume', 'email']);
  expect(ids('looking')).toEqual(['enquiry', 'call', 'resume', 'email']);
  expect(ids(null)).toEqual(ids('looking'));
});
test('actions without a link are hidden', () => {
  const none = { bookingUrl: '', resumeUrl: '' };
  expect(ids('project', none)).toEqual(['enquiry']);
  expect(ids('hiring', none)).toEqual(['email']);
});
test('the enquiry email is filled in', () => {
  const { href } = actionsFor('project', links)[0];
  expect(href).toMatch(/^mailto:vcodementor@gmail\.com\?subject=Project%20enquiry&body=/);
});
```

```jsx
// App.test.jsx
test('changing the reception answer changes the manager', async () => {
  render(<App />);
  const office = screen.getByRole('region', { name: "Manager's office" });
  await user.click(screen.getByRole('button', { name: 'I have a project' }));
  expect(within(office).getByRole('link', { name: 'Send enquiry' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: "I'm hiring" }));
  expect(within(office).queryByRole('link', { name: 'Send enquiry' })).toBeNull();
  expect(within(office).getByRole('link', { name: 'Email me' })).toBeVisible();
});
test('the menu lists every scene and marks the current one', () => {
  render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Rooms' });
  scenes.forEach((s) => expect(within(nav).getByRole('button', { name: s.label })).toBeInTheDocument());
  expect(within(nav).getByRole('button', { name: 'Gate' })).toHaveAttribute('aria-current', 'true');
});
```

Stub `scrollIntoView` in the test setup, and load jest-dom matchers (`@testing-library/jest-dom`, dev dependency).

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement with this copy**
  - Reception: "Welcome to VcodeMentor. How can I help?" Buttons: "I have a project", "I'm hiring", "Just looking around". The chosen button has `aria-pressed="true"`.
  - Manager heading: "Hi, I'm Vivek." Text by visitor:
    - project: "Tell me what you want to build. I plan it with you, build it with my AI team, and check every part myself."
    - hiring: "I'm a Full Stack AI Developer. I decide what gets built, check the work and ship it."
    - looking or none: "I run this office with a team of AI agents. I decide what gets built, check the work and ship it."
  - "How I work" as an ordered list: Idea, Plan, Build, Test, Launch.
  - Action labels: "Send enquiry", "Book a call", "Resume", "Email me". Email body prompts, one per line: "What do you want to build?", "Who will use it?", "When do you need it?". `bookingUrl` and `resumeUrl` are exported as `''` from `contact.js`.
  - The menu also contains the visitor choice as a `<select>` labelled "I am here because", so it can be changed from anywhere.
  - A choice calls `go(targetFor(choice), { walk: true })`. A menu button calls `go(id)`.

- [ ] **Step 4: Style.** One white panel per scene: rounded 24 px, on the right at 1024 px and wider (380 px wide), at the bottom on smaller screens (at most 45% of the height, scrolling inside if longer). Menu: top bar on desktop, a `<details>` button on phones. Visible focus rings and touch targets of at least 44 px. Without 3D, sections stack as a normal page, at most 720 px wide.

- [ ] **Step 5: Run** `npm test`. Expected: PASS. Then run `npm run dev` and check at 1440 px and 390 px wide.

- [ ] **Step 6: Commit** `feat: reception choices, manager actions and room menu`

---

### Task 4: Building and characters in Blender

**Files:**
- Create: `agency/assets/arrival.py`, `agency/assets/people.py`, `agency/public/models/arrival.glb`, `agency/public/models/people.glb`
- Copy: `public/draco/` to `agency/public/draco/`
- Test: `agency/src/world/models.test.js`

**Interfaces:**
- Consumes: `layout.json`. A Three.js point `(x, y, z)` is Blender `(x, -z, y)`.
- Produces: named nodes in the GLB files:
  - `arrival.glb`: `building`, `door_left`, `door_right`, `reception`, `office`
  - `people.glb`: `client`, `manager`, `robot`, each standing at the origin and facing `+z` in Three.js. Human joints use the prefix `client_` or `manager_`: `body`, `head`, `hip_L`, `hip_R`, `knee_L`, `knee_R`, `shoulder_L`, `shoulder_R`, `elbow_L`, `elbow_R`. Robot: `robot_head`, `robot_arm_R`

- [ ] **Step 1: Write the failing test.** Read each GLB's JSON chunk directly (bytes 12 to 16 hold its length, the JSON starts at byte 20).

```js
test.each(Object.entries(expected))('%s has every part the site moves', (file, names) => {
  const nodes = gltfJson(file).nodes.map((n) => n.name);
  names.forEach((n) => expect(nodes).toContain(n));
});
test('stage 1 models stay within 3 MB', () => {
  const total = files.reduce((n, f) => n + statSync(f).size, 0);
  expect(total).toBeLessThanOrEqual(3 * 1024 * 1024);
});
```

`expected` lists exactly the names above.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL, files missing.

- [ ] **Step 3: Write `arrival.py`.** Read walls, doors and desks from `layout.json`.
  - Rounded edges of 3 to 6 cm; plain colors, no image textures.
  - Outside: path, lawn, two trees, sign "VcodeMentor" above the gate, two sliding glass doors.
  - Reception: sky accent wall, curved desk, one plant, one bench, one pendant light.
  - Office: mint accent wall, desk, laptop, two chairs, one shelf, large window.
  - Nothing else: the PRD asks for few objects.
  - No roof over the rooms, only a thin ceiling the camera cannot see from above.
  - At the end, assert that no furniture is within 0.6 m of the walking line, except the client's chair.

- [ ] **Step 4: Write `people.py`.** Do not use a skeleton. Each limb is a rounded mesh whose origin sits at its joint, parented hip → knee and shoulder → elbow, so the browser turns joints directly.
  - Humans: 1.7 m tall with a slightly large head, simple eyes, brows and smile, and solid hair. Client: coral jacket, small backpack. Manager: based on `src/assets/images/profile.png` for hair and beard only, mint shirt.
  - Robot: 1.4 m, white body, sky face screen with two eyes and a smile.

- [ ] **Step 5: Build and look.** Run `blender -b -P assets/arrival.py` and `blender -b -P assets/people.py`, exporting with Draco compression. Each script also renders one preview PNG into a git-ignored `assets/preview/`. Open both images and fix visible faults: gaps at joints, floating parts, faces that look unfriendly.

- [ ] **Step 6: Run** `npm test`. Expected: PASS.

- [ ] **Step 7: Commit** `feat: stage 1 building and characters`

---

### Task 5: 3D world connected to scroll

**Files:**
- Create: `agency/src/world/World.jsx`, `agency/src/world/People.jsx`, `agency/src/world/driver.js`, `agency/src/world/quality.js`
- Modify: `agency/src/App.jsx`, `agency/src/styles.css`
- Test: `agency/src/world/driver.test.js`, `agency/src/world/quality.test.js`, `agency/src/App.test.jsx`

**Interfaces:**
- Consumes: everything Task 2 produces, the GLB node names, `go` from App
- Produces:
  - `createDriver({ main, state, reduced, fade, onScene }): { go(id, {walk}), destroy() }`
  - `restScroll(id, scrollable: number): number`, in pixels
  - `<World visitor onReady={(driver) => void} onScene={(id) => void} onFail={() => void} />`, the default export
  - `firstQuality({ width, dpr }): Quality`, `lowerQuality(q): Quality`; `Quality = {dpr, shadows}`

- [ ] **Step 1: Write the failing tests**

```js
// driver.test.js
test('rest points map to scroll pixels', () => {
  expect(restScroll('gate', 5500)).toBe(0);
  expect(restScroll('reception', 5500)).toBe(2600);
  expect(restScroll('manager', 5500)).toBe(4800);
});
// quality.test.js
test('quality only steps down, and stops at the lowest', () => {
  expect(firstQuality({ width: 1440, dpr: 3 })).toEqual({ dpr: 2, shadows: true });
  expect(firstQuality({ width: 390, dpr: 3 })).toEqual({ dpr: 1.5, shadows: true });
  expect(lowerQuality({ dpr: 2, shadows: true })).toEqual({ dpr: 1.5, shadows: true });
  expect(lowerQuality({ dpr: 1.5, shadows: true })).toEqual({ dpr: 1, shadows: false });
  expect(lowerQuality({ dpr: 1, shadows: false })).toEqual({ dpr: 1, shadows: false });
});
```

```jsx
// App.test.jsx; vi.mock('./world/World.jsx') exposes onReady and onFail as buttons
test('losing 3D returns the readable page', async () => {
  const { container } = render(<App />);
  await user.click(await screen.findByText('mock ready'));
  expect(container.querySelector('[data-mode="world"]')).not.toBeNull();
  await user.click(screen.getByText('mock fail'));
  expect(container.querySelector('[data-mode="page"]')).not.toBeNull();
  expect(screen.getByRole('heading', { name: "Hi, I'm Vivek." })).toBeVisible();
});
test('a visitor already at the manager stays there when 3D starts', async () => {
  const goTo = vi.fn(); // the mock driver's go
  // getBoundingClientRect is stubbed so the manager section is at the top of the screen
  render(<App />);
  await user.click(await screen.findByText('mock ready'));
  expect(goTo).toHaveBeenCalledWith('manager', { walk: false });
});
```

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `driver.js`.**
  - One ScrollTrigger on `main`, `start: 'top top'`, `end: 'bottom bottom'`, `scrub: 0.5`, driving `createTimeline(state)`.
  - Lenis runs with `autoRaf: false`, advanced from `gsap.ticker` (`raf(time * 1000)`), with `lagSmoothing(0)` and `lenis.on('scroll', ScrollTrigger.update)`.
  - `go` with `walk: true` scrolls over 4 s. Otherwise it calls `fade(change)`: canvas to transparent in 250 ms, run `change` (an immediate scroll, with the scrub finished at once), then back.
  - `reduced`: do not create Lenis. Scrolling sets the timeline to the current scene's `rest`, through `fade` when the scene changes; `go` always jumps.
  - `destroy` removes the ticker callback, the trigger, the timeline and Lenis.

- [ ] **Step 4: Implement `World.jsx`, `People.jsx` and `quality.js`.**
  - `useGLTF(url, '/draco/')` for both files. Doors slide 1.9 m sideways by `state.doors`.
  - Each frame: `stepClient`, `gait`, `cameraAt`. Sitting blends hips to −90° and knees to +90° and lowers the body to seat height. The manager rises and raises one hand by `greet`. The robot's head follows the client and it waves during the reception shot. Idle breathing is 1 cm at most.
  - Light: one hemisphere light and one shadow-casting sun. Background `#FAFAF7`, with fog in the same color outside.
  - At 1024 px and wider, shift the view 190 px with `setViewOffset` so the subject is not under the panel. On upright screens, widen the field of view from 45 up to 70.
  - `PerformanceMonitor` calls `lowerQuality` in `onDecline`, with bounds `[50, 58]` on desktop and `[28, 50]` under 1024 px. Quality never rises again.
  - `webglcontextlost`, a failed model (error boundary) and missing WebGL all call `onFail`.
  - Call `onReady` after the first frame with both models is drawn. The canvas is `aria-hidden`.

- [ ] **Step 5: Connect in `App.jsx`.** Load `World` with `lazy` after mount, so the first text never waits. `data-mode` is `page` until `onReady`, then `world`; `onFail` sets it back for good. World mode gives each section its `length * 100vh` and makes its panel sticky. On `onReady`, if the visitor is past the gate, call `driver.go(currentScene, { walk: false })`.

- [ ] **Step 6: Run** `npm test`. Expected: PASS.

- [ ] **Step 7: Commit** `feat: 3D arrival driven by scroll`

---

### Task 6: Click the 3D as an extra way in

**Files:**
- Modify: `agency/src/world/World.jsx`, `agency/src/world/People.jsx`, `agency/src/App.jsx`
- Test: `agency/src/App.test.jsx`

**Interfaces:**
- Consumes: `go`
- Produces: `World` prop `onPick(id: 'reception'|'manager')`

- [ ] **Step 1: Write the failing test.** The mocked World calls `onPick('manager')`; expect the driver's `go` to be called with `('manager', { walk: true })`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** Clicking the building or the robot picks `reception`; clicking Vivek picks `manager`. Ignore a click that moved more than 8 px. Show a pointer cursor over both. The canvas receives the page's events through Fiber's `eventSource`, so panels keep their normal clicks and scrolling.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: walk by clicking people and the building`

---

### Task 7: Check in real browsers and measure

**Files:**
- Create: `agency/playwright.config.js`, `agency/e2e/arrival.spec.js`, `docs/superpowers/plans/2026-12-27-stage-1-results.md`

- [ ] **Step 1: Write the browser tests** against `npm run build && npm run preview`, on desktop Chromium (1440×900) and WebKit with an iPhone profile:
  - `scrolls from gate to manager`: scroll to the end; the menu marks "Manager's office" as current; no console errors.
  - `works with the keyboard`: Tab to "I'm hiring", press Enter; the "Email me" link comes into view and can be focused.
  - `works without WebGL`: `getContext` returns null; `data-mode` stays `page`; all three headings are visible.
  - `works when models fail`: block `**/*.glb`; same expectations.
  - `respects reduced motion`: emulate it, choose "I have a project"; the manager section is current within 1 s.
  - `keeps the scene when the screen changes`: at the manager, swap width and height; the menu still marks "Manager's office".
  - `page never scrolls sideways`: `scrollWidth` equals `clientWidth`.
- [ ] **Step 2: Run** `npx playwright install chromium webkit`, then `npx playwright test`. Fix the product, not the tests, until they pass.
- [ ] **Step 3: Look at it.** Save screenshots at timeline positions 0, 1.4, 2.6, 3.6 and 4.8 for both sizes, and open every one. Check that the subject is not hidden by the panel, feet touch the floor, the face looks friendly, no wall blocks the view, and text is readable. Fix and repeat. Camera numbers may change here; the wall test from Task 2 must still pass.
- [ ] **Step 4: Measure** and record in the results file: total GLB size; compressed JavaScript size, first load and 3D chunk separately; average frames a second during a 10 s scroll on this Mac. Compare with PRD section 10 and mark each target met or missed.
- [ ] **Step 5: Phone check by Vivek.** Run `npm run dev -- --host` and give Vivek the local network address. Record the phone model and whether it felt smooth. If Vivek has not done it yet, write "not tested on a real phone" in the results.
- [ ] **Step 6: Commit** `test: stage 1 browser checks and measurements`

**Stop here.** Vivek judges the look, characters and movement. Stage 2 is planned only after that approval.

## PRD coverage for stage 1

| PRD section | Task |
|---|---|
| 3 Journey: gate, reception, manager, choices, movement | 1, 2, 3, 5, 6 |
| 4 Look | 3, 4 |
| 9 Actions | 3 |
| 10 First view, weak devices, no 3D, reduced motion, keyboard, Google text | 1, 5, 7 |
| 10 Loading and smoothness targets | 4, 7 |
| 5 to 8, exit scene, analytics | Later plans |
