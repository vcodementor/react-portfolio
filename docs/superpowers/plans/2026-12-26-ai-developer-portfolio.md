# Full Stack AI Developer Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present the site as a Full Stack AI Developer portfolio and fix what an employer would notice.

**Architecture:** Same single-page React app, on branch `trading-portfolio`. Pure logic goes in small tested modules.

**Tech Stack:** React 19, react-scripts 5.0.1, Tailwind 3, Astryx, three 0.166, Jest.

**Spec:** `docs/superpowers/specs/2026-12-26-trading-portfolio-design.md`

## Current state
- Done and committed: working build, Google colors, 3D candlesticks, ticker, tilt cards, Blender bull.
- Uncommitted and not yet tested or built: AI positioning text in `HomeSection.jsx`, `Ticker.jsx`, `SkillsSection.jsx`, `public/index.html`.
- Browser check was stopped part way. Its desktop dark screenshots show the problems in Tasks 2 and 3.

## Global Constraints
- No invented projects, clients, results or numbers. No new npm packages.
- Palette and surfaces as in the spec.
- Test: `CI=true npx react-scripts test --watchAll=false`. Build: `CI=true npm run build`.

## Review Focus
1. Blog feed fails or is empty: heading stays, no crash (Task 3).
2. Post with no image: no grey placeholder (Task 3).
3. Narrow or very wide screen: bull not cut off (Task 2).
4. Light theme: hero text readable over the chart (Task 2).
5. 375px wide: no sideways scroll, menu works (Task 5).

---

### Task 1: Finish the AI positioning

**Files:** the four uncommitted files above.

- [ ] Review `git diff`. It should show: heading "Full Stack AI Developer", AI-first rotating list, AI-focused intro, AI-first ticker, "AI/ML" skill card first, new title and meta description.
- [ ] Run test and build. Expected: all pass.
- [ ] Commit `feat: position portfolio as Full Stack AI Developer`

### Task 2: Readable hero, whole bull

**Files:** Create `src/three/framing.js`, `framing.test.js`; modify `src/components/TradingBackground.jsx`.

**Interfaces:** Produces `propX(aspect: number): number`, the bull's x position: `9 * Math.tan(Math.PI / 6) * aspect - 3.5` (camera distance 9, field of view 60).

- [ ] Test: `expect(propX(1.6)).toBeCloseTo(4.81, 2)`; `expect(propX(2.4)).toBeCloseTo(8.97, 2)`. Run, expected FAIL.
- [ ] Implement; use it on load and on resize. Run, expected PASS.
- [ ] Lower candle opacity to 0.22 dark, 0.2 light.
- [ ] Check in browser, both themes: intro paragraph easy to read, bull fully visible.
- [ ] Commit `fix: readable hero and framed bull`

### Task 3: Fix blog cards

Seen now: "Invalid Date", `&amp;` in titles, "600 × 400" grey boxes.

**Files:** Create `src/blog/format.js`, `format.test.js`; modify `src/components/BlogsSection.jsx`.

**Interfaces:** Produces `formatPost(item): {title, excerpt, date, readTime, category, link, image: string | null}` from an rss2json item.

- [ ] Test:
```js
const post = formatPost({
  title: 'A &amp; B', link: 'https://x', categories: [],
  pubDate: '2025-07-20 10:00:00', description: '<p>Hi</p>',
  content: '<img src="https://medium.com/_/stat?x"><img src="https://cdn/a.png">',
});
expect(post.title).toBe('A & B');
expect(post.date).toBe(new Date(2025, 6, 20).toLocaleDateString());
expect(post.image).toBe('https://cdn/a.png');
expect(post.category).toBe('General');
expect(formatPost({ title: 't', content: '', description: '', categories: [] }))
  .toMatchObject({ image: null, date: '' });
```
- [ ] Run, expected FAIL.
- [ ] Implement: decode entities with `DOMParser`; format the date once, from the `YYYY-MM-DD` part; first image that is not the `/_/stat` tracking pixel.
- [ ] In the component, render `date` as is and skip the image block when `image` is null (keep the category label).
- [ ] Run (PASS), build, commit `fix: blog dates, titles and images`

### Task 4: Projects (needs owner's facts)

**Files:** Modify `src/components/ProjectsSection.jsx`.

- [ ] Ask the owner for: AI projects to add (name, one line, tech, link), and correct descriptions. "Hotel booking" now says "Patient management system with telemedicine features" and has a hospital icon.
- [ ] Put AI/ML projects first; apply the owner's text.
- [ ] Commit `content: AI projects first`

### Task 5: Browser check

- [ ] Serve `build/` and screenshot Home, Projects, Blogs, Contact at 1440px and 375px, dark and light; block ad and analytics requests.
- [ ] Expected: no console errors from app code, no sideways scroll, mobile menu works, Astryx buttons have a fill color.
- [ ] Fix what fails; record it.

### Task 6 (optional): 3D portrait

As Task 7 of `2026-12-26-trading-portfolio.md`. Needs the owner's OK for a download of several GB.
