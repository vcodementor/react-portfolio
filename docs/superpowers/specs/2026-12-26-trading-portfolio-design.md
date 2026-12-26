# Trading-style 3D portfolio: design

## Intent
Vivek's portfolio stays a portfolio (goal: get hired). Restyle it with a trading look, 3D, and Google colors.

## Goals
- 3D candlestick chart behind the pages (green up, red down), tilts with mouse.
- Ticker under the nav showing skills as symbols. No prices or percentages.
- Google palette in light and dark themes.
- Skills, project and review cards tilt in 3D on hover.

## Non-goals
Real market data, login, trading features, new pages, text/link changes.

## Approaches
1. Restyled portfolio with existing `three` (picked): small, keeps content.
2. Real trading product: needs data source and backend. Not wanted.
3. Courses/signals site: new content and pages. Not wanted.

## Constraints
- Palette: blue #4285F4, red #EA4335, yellow #FBBC04, green #34A853. Text/button blue #1A73E8 (light), #8AB4F8 (dark) for contrast.
- Surfaces: light #FFFFFF / #F8F9FA, text #202124, muted #5F6368. Dark #202124 / #303134, text #E8EAED, muted #9AA0A6.
- Reduced motion: still chart, still ticker. Screens under 768px: fewer candles. No WebGL: page still works.

## Added by owner: more 3D and design tools
- Blender: models a small trading prop (bull and candles) exported as GLB for the hero.
- MapAnything: turns `src/assets/images/profile.png` into a 3D point cloud portrait in the hero. Runs offline once; only the output file ships. Use the `facebook/map-anything-apache` checkpoint (default checkpoint is non-commercial).
- ui-ux-pro-max: dark theme first, Inter font. Its colors are ignored; Google palette wins.
- 21st.dev: reference for tilt card, ticker and hero (needs `21st login`).
- Meta Astryx: buttons and cards, themed with the Google palette. Needs React 19, so React is upgraded and unused `@react-three` packages removed.
- Stitch: optional hero mockup.

## Update: Full Stack AI Developer portfolio
Owner request: "make Full stack AI developer portfolio website". The site presents Vivek Patel as a Full Stack AI Developer; AI work comes first. This replaces the "no text changes" non-goal for positioning text. Trading look, 3D and Google palette stay. No invented projects, clients or numbers.
