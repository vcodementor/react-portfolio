# Portfolio

One page, built with Next.js (App Router) and three.js.

- `npm start`: development server on http://localhost:3000
- `npm test`: tests in watch mode
- `npm run build`: writes the static site to `build/`, ready for any static host

The page is `src/app/page.jsx`; title, meta tags, fonts and analytics are in `src/app/layout.jsx`.

The 3D office is made by scripts. After a change, run both, in this order:

    blender -b --python-exit-code 1 -P assets-src/office.py
    blender -b -P assets-src/ao.py
