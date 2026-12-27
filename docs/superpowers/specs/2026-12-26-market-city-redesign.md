# Redesign: Market City

## Intent
Owner dislikes the current design and wants a creative, animated 3D redesign of the whole site in Google colors. Goal of the site: get Vivek hired as a Full Stack AI Developer.

## Approaches (mockups: `../mockups/redesign.html`)
- A. Market City (recommended): an isometric 3D city of candlestick towers; scrolling flies the camera from project to project. Keeps the trading idea, work is the centre. Most effort.
- B. Agent Orbit: AI core with skills in orbit. Says "AI" clearly; drops trading, projects are hidden behind clicks.
- C. 3D Bento: bright tiles that tilt and flip. Fastest and clearest; least 3D.
Owner's pick: pending. The plan assumes A.

## Design (A)
- One scrolling page: Hero, Projects tour, Skills, Live market, Reviews, Blog, Contact. Nav links jump to sections.
- Light "day city" first, dark "night city" toggle.
- Colors: blue #4285F4, red #EA4335, yellow #FBBC04, green #34A853; surfaces #F8F9FA / #202124; neutrals #DADCE0, #E8EAED. Text blue #1A73E8 (light), #8AB4F8 (dark).
- Type: Google Sans. Pill buttons. Left-aligned text beside the city; no centred stack.
- Boldness goes into the city and camera flight. Panels stay quiet.
- All content is normal HTML; the 3D is behind it. Works with no WebGL. Reduced motion: no flight, no idle animation.
- Kept: live Coinbase data, blog feed, bull/bear/coin models, text and links.

## Not done / blocked
21st.dev (needs `21st login`), Stitch (not set up), 3D portrait (needs a real photo; `profile.png` is a placeholder).
