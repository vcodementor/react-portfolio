# PRD: VcodeMentor 3D agency portfolio

Status: waiting for Vivek's approval. Date: 2026-12-27.
Replaces the unbuilt `2026-12-27-connected-office-design.md`.

Items marked **(call)** were decided by the author, not by Vivek. Change any of them.

## 1. Intent

The site is a visit to an IT company. A client walks up to the gate, the doors open, reception asks how it can help, and the client is taken to the manager, Vivek. Scrolling then leads through the AI team, the projects and the AI Lab.

It serves two visitors equally:

| Visitor | Must learn | Leaves by |
|---|---|---|
| Client with a project | Vivek can build this, and how he works | Sending an enquiry or booking a call |
| Recruiter | Vivek's role, skills and AI depth | Opening the resume or emailing |

Vivek is a solo developer. His team is made of AI agents, and the site says so plainly.

## 2. Goals

1. One continuous 3D scroll journey, with no visible page breaks.
2. Neat and clean: few objects, a lot of light and empty space, one text panel at a time.
3. Any room, project or contact option within two clicks from anywhere.
4. Skills connected to the projects that used them.
5. AI concepts explained with moving 3D diagrams.
6. Usable on phones, with a keyboard, with reduced motion and without 3D.

### Not goals
- Sport room, canteen or meeting room.
- Free walking with keys or a joystick.
- An admin panel, or hosting blog posts on this site. Medium stays the source.
- GitHub or source code links on projects.
- Sound. Dark mode **(call:** one light look is cleaner and halves the lighting work; the AI Lab dims by itself**)**.

### This fails if
- A visitor cannot find the projects or contact details because of the animation.
- Someone believes a concept is a delivered client project, or that an AI agent is a human employee.
- It stutters or overheats an ordinary phone.

## 3. Journey

| # | Scene | What happens | Content |
|---|---|---|---|
| 1 | Gate | Building in daylight. Client character walks up, doors slide open, camera follows. | Name, "Full Stack AI Developer", "Scroll to enter" |
| 2 | Reception | Client stops at the desk. Robot receptionist greets and asks how it can help. | Three choices, below |
| 3 | Manager office | Vivek's character stands to greet; client sits. | Intro, how I work (idea, plan, build, test, launch), actions for this visitor |
| 4 | AI team | Robots working at desks, grouped by team. | Section 5 |
| 5 | Projects | Each project opens as its own 3D moment. | Section 6 |
| 6 | AI Lab | Lights dim, holograms appear. | Section 7 |
| 7 | Exit | Back to daylight. | Reviews, final actions, social links, blog link |

### Reception choices

| Choice | Walks to | Manager and exit show |
|---|---|---|
| I have a project | Manager | Send enquiry, Book a call |
| I'm hiring | Manager | Resume, Email |
| Just looking around | AI team | All actions |

- The choice changes wording and buttons only. The building and room order stay the same.
- Scrolling past without choosing counts as "Just looking around", but stops at the manager as normal.
- The choice can be changed from the menu. It is not stored after the visit.

### Movement
- Scroll position drives the journey. Scrolling back turns the character around and walks it back; it never walks backwards.
- The camera follows behind the client character. When a project, robot or concept opens, the camera moves past the character to it. Closing returns to the same spot.
- The room menu jumps to any scene with a short fade, not a fast run through the building.
- Scrolling is never locked. Text stays still long enough to read.
- Doors and rooms are wide enough that the camera never passes through a wall.

## 4. Look

Stylized 3D: rounded shapes, soft daylight, friendly animated-film characters. The manager is recognisably a friendly human character; every agent, and the receptionist, is a robot.

| Use | Color |
|---|---|
| Sky blue: gate, reception, AI team | `#A8C7FA` |
| Mint: manager office | `#A8DAB5` |
| Butter yellow: projects | `#FDE293` |
| Lavender: AI Lab | `#D0BCFF` |
| Soft coral: exit and small accents | `#F6AEA9` |
| Walls and page | `#FAFAF7` |
| Text | `#202124` |
| Buttons and links | `#1A73E8` with white text |

Pastels are for surfaces, never for text. The font stays Google Sans **(call)**. No AI company logos on robots and no partnership claims; the team carries the line "AI tools I work with".

## 5. AI team

Opening a robot shows its name, team, job, and one or two sentences on how Vivek uses it.

| Team | Agent | Job | Status |
|---|---|---|---|
| Developer | Claude | Architecture and main code | From current site |
| Developer | Codex | Code review and tests | From current site |
| Developer | Antigravity | Frontend build and browser checks | From current site |
| Designer | Meta Muse | Visual directions and creative assets | From current site |
| SEO | Perplexity | Research and keywords | Keywords need confirming |
| Marketing | Gemini | Campaign ideas and copy drafts | Needs confirming |
| Social media | Grok | Trends and post ideas | Post ideas need confirming |

This replaces the current "SEO & Social Agent" entry.

## 6. Projects

Two clearly separated groups, with a filter: All, Client work, AI concepts.

### Client work
The eight existing client projects, with their live site links: AI Content Generator, E-commerce Platform, Hotel booking, Real Estate Platform, Tour guide, Tour booking, Education and LMS platform, Beauty and cosmetics store. Text comes from `src/data/projects.js`. "3D AI Office (this site)" is listed separately as own work and rewritten for the new build.

### AI concepts
Each carries a visible **Concept** badge in 3D and in the panel, plus the line "A design idea, not a client project". No client names, results, links or numbers.

| Concept | Problem | How it would work | AI ideas shown |
|---|---|---|---|
| Support Desk Agent | Teams answer the same questions every day | Answers from company documents, shows sources, hands hard cases to a person | Agentic RAG, guardrails, human review |
| Contract Reader | Finding one clause in long documents is slow | Finds clauses by meaning and keyword, and links to the exact page | Hybrid search, reranking, structured output |
| Property Match Assistant | Buyers struggle to describe what they want through filters | Chats, remembers preferences, searches listings, suggests viewings | Tool calling, MCP, memory |
| Trip Planner Crew | Planning needs many separate searches | A lead agent splits work between route, stay and budget agents | Orchestration, agent loop |
| Store Insights Copilot | Shop owners cannot query their own data | Turns a question into a safe read-only query and explains the answer | Harness, context, approval before actions |
| AI Quality Monitor | AI answers get worse without anyone noticing | Tests each version, traces each step, alerts on quality or cost | Evals, tracing, cost tracking |

A concept's 3D moment is its own flow running step by step. A client project's 3D moment is its name, category and technologies on a large screen **(call:** no screenshots exist yet**)**.

## 7. AI Lab

Four zones. Each concept has a name, a plain one-sentence explanation, its steps, and a moving flow diagram.

| Zone | Concepts |
|---|---|
| RAG | Embeddings and chunking, basic, hybrid search, reranking, graph, agentic, corrective, multimodal, RAG with memory |
| Agent engineering | Harness, agent loop, context, memory, tools, MCP, orchestration |
| Models and reliability | Prompting, structured output, fine-tuning, guardrails, evals, human review, monitoring and cost |
| Skill wall | All skills, grouped as in the current data |

- Existing text in `src/data/ai.js` and `src/data/architectures.js` is reused; missing concepts are written in the same style.
- All diagrams use one shared component fed by a list of steps. No hand-built scene per concept.
- A concept links to the projects that show it. A link to a concept project keeps the Concept badge.
- The skill wall has two groups. **Used in projects:** opening a skill lists its projects, taken only from the technologies recorded on client work and this site. **Also in my toolkit:** every other skill, with no project claim. AI concept projects never count as proof of a skill.

## 8. Blog

- `/blog` is a clean 2D page in the same colors, reached from the menu and the exit.
- It reuses the existing Medium feed code. Opening a post goes to Medium in a new tab.
- If the feed fails, it shows a message and a link to the Medium profile, as today.
- The feed carries only recent posts, so the page also links to all posts on Medium.

## 9. Actions and contact

| Action | Behaviour |
|---|---|
| Send enquiry | Opens an email with a subject and short prompts filled in **(call:** no form service to run**)** |
| Book a call | Opens Vivek's booking link. Hidden until there is one |
| Resume | Opens the PDF. Hidden until there is one |
| Email, social links | Same addresses as today |

The three existing reviews stay, word for word.

## 10. Quality requirements

The numbers are proposed targets **(call)**, to be measured in stage 1 and corrected if they prove wrong.

| Area | Requirement |
|---|---|
| First view | Name, role and menu readable before the 3D finishes loading |
| Loading | Up to 3 MB of 3D files before scene 1 starts; the rest loads during the visit; 8 MB in total |
| Smoothness | 60 frames a second on a recent laptop; at least 30 on a mid-range phone |
| Weak devices | Resolution, shadows and glow step down automatically |
| No 3D or failed load | The same content as a normal readable page |
| Reduced motion | Fades between still views; no camera travel or smooth-scroll effect |
| Keyboard and screen reader | All content and actions reachable as normal text and buttons; 3D objects are an extra way in |
| Google | Page text is present in the delivered HTML, not only after scripts run |
| Measurement | Existing Google Analytics records reception choice, scenes reached, project opens and contact clicks |

Success is more enquiry, call, resume and email clicks per visit. Clicks are not recorded today as far as the code shows, so the first month sets the baseline.

## 11. Approaches

1. **Live 3D world (picked by Vivek).** Drawn in the browser, driven by scroll. Supports choices, clickable objects and the menu. Most engineering, and phones need care.
2. **Pre-made film controlled by scroll.** Best lighting, but large downloads, a separate film per route and a new render for every content change.
3. **Visual 3D tool (Spline).** Quick to design, but less control over a long connected walk and dependent on an outside tool.

### Technology

| Tool | Job |
|---|---|
| Three.js, React Three Fiber, Drei | 3D world. The current React 19.3 is within Fiber's supported range |
| GSAP with ScrollTrigger | Ties movement to scroll. Free under GSAP's own no-charge license |
| Lenis | Smooth scrolling, advanced by GSAP's ticker so both share one clock |
| React Postprocessing | Hologram glow, AI Lab only |
| Blender | Building, characters, robots; exported as compressed GLB files |
| Vite | Replaces Create React App |

Left out: physics, a second 3D engine and a second animation library.

### Start from zero
Building, characters, furniture, lighting, camera and scene code are all new. Carried over: content data, contact details, reviews, Medium feed code, analytics. The current site stays live until the new one is approved; then the old code and models are deleted.

## 12. Stages

Each stage ends with something Vivek can open and judge.

| Stage | Delivers | Continue when |
|---|---|---|
| 1 | Gate, reception, manager; client character; scroll, choices, menu; phone and reduced-motion versions | Vivek approves the look and movement, and section 10 numbers are measured |
| 2 | AI team and projects, including concepts | All projects open by click and keyboard |
| 3 | AI Lab and skill wall | Every concept and skill is reachable |
| 4 | Exit, blog page, no-3D page, analytics | Full journey works on desktop and phone |
| 5 | Final checks, replace the old site, remove old code | Vivek approves going live |

## 13. Risks

| Risk | Response |
|---|---|
| Characters look cheap or walk badly | Hardest part, so it is judged in stage 1 before other rooms are made |
| Phones are too slow | Test on a real phone in stage 1; reduce objects before reducing content |
| The long scroll tires visitors | Menu always visible; reception choice shortens the route |
| Medium feed service stops working | Fallback message and link already exist |

## 14. Needed from Vivek

None of these block stage 1.

1. **Google ads:** the current page loads AdSense. Default: removed from the new site, because ads work against a clean agency look. Say so if you want to keep them.
2. Booking link for calls, and resume PDF.
3. Confirm the jobs of Perplexity, Gemini and Grok.
4. Missing technologies, your role, and any real result for each client project.
5. Confirm you may show each client project and link publicly.

## 15. Left to the builder

Exact room sizes, furniture, camera angles, robot shapes, animation timing, panel layout, scene file structure, wording in the site's existing first-person voice, and how page text gets into the delivered HTML.
