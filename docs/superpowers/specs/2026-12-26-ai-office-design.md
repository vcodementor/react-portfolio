# Design: Virtual AI Office

> **Changed on 2026-12-26:** the office now has five stops: About me (always first), Team, Contact, Project Lab, AI Skills. Visitors walk between them through a hallway; details open in a side panel (a bottom sheet on phones), not in a popup. The room list lives in `src/office/path.js`. The text below is the first version.

## Intent
Get Vivek hired as a Full Stack AI Developer. The site is a 3D software company: Vivek is the manager, AI agents are the employees. A recruiter reaches any person or project in one click.

## Goals
- Every person has a named cabin.
- Clicking a cabin, or its name in the directory, flies the camera there.
- A project opens its story: problem, idea, plan, what was built, result.
- All page copy matches the office story.

## Not goals
- Free walking with keys. Real human staff. Invoices. Company logos of the AI tools.
- Anti-goal: a recruiter cannot tell what Vivek did, or has to play a game to find it.

## Approaches
1. Extend the current Blender + Three.js office (picked). No new libraries; keeps scroll tour and mobile support.
2. Rebuild in React Three Fiber. Cleaner scene code, same result for visitors, rewrite of working code.
3. Game-style free walk. Most impressive, slow for recruiters and weak on phones.

## Rooms, in page order
Work comes first, team second.

| id | Cabin | Panel content |
|----|-------|---------------|
| home | Lobby | Hero: "Full Stack AI Developer", buttons "Meet the manager", "See the work" |
| contact | Manager: Vivek | Who he is, email, socials, resume button, map |
| ai | AI Skills | Existing AI skills and agent flow |
| stack | Server room | Existing stack |
| projects | Project wall | Six projects; click opens story |
| perplexity | Perplexity | Research and ideas |
| claude | Claude | Architecture and main development |
| muse | Meta Muse | Creative design |
| antigravity | Antigravity | Frontend build and browser checks |
| codex | Codex | Code review and tests |
| grok | Grok | Trends and market check |
| reviews | Lounge | Existing reviews |
| blogs | Library | Existing Medium feed |

## Behaviour
- Cabin: glass walls, name sign, desk, screen, and a robot with its own colour and shape.
- Team panel: name, job, two or three lines in first person from Vivek ("I use Claude for ..."). A line under the team reads "AI tools I work with". No partnership claim.
- Click: a click on empty page area is tested against the 3D cabins; the hit cabin's section scrolls into view and the camera follows. Panels and links keep normal clicks.
- Directory: the existing bottom-right room map lists cabin names; on phones the top menu does this. Keyboard users use these, not the 3D.
- Navigation: AI Skills, Projects, Team, Blogs, and a "Meet the manager" button.
- Project story: native dialog with the fields above plus tech and live link. A field with no text is hidden. Nothing is invented.
- Footer: repeats "Meet the manager", since the page now ends at the Library.
- Unchanged: light/dark, reduced motion, page works with no WebGL.

## Needed from Vivek (site ships without them)
- Resume PDF. No file, no resume button.
- Problem, idea, plan, result for each project.
- Which of the six AI tools he really uses. Others are removed.

## Content problems found
- "Hotel booking" is described as a patient management system. Rewrite as hotel booking.
- Reviews on the page make claims ("sales by 40%", "Investment management system") that do not appear in the testimonials in `src/assets/file/Data.jsx`. Vivek confirms they are real quotes before they stay; otherwise use the Data.jsx wording.

## Constraints
- No new dependencies. One GLB, built by `assets-src/office.py`; keep it under about 5 MB.
- Existing tests pass; click-to-cabin and the project dialog get tests. Line coverage stays at 80% or more.

## Left to the builder
Robot shapes, cabin decoration, camera angles, panel copy.
