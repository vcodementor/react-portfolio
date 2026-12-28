# Stage 1 results

Measured on 2026-12-27 on an Apple M5 Pro Mac, production build, local server.

| PRD target | Measured | Result |
|---|---|---|
| Up to 3 MB of 3D files before scene 1 | 0.33 MB (building 184 KB, characters 150 KB) | Met |
| Name, role and menu readable before 3D | Text is in the delivered HTML; 71 KB of compressed JavaScript for the page, 316 KB more for 3D, loaded afterwards | Met |
| 60 frames a second on a recent laptop | 60 during a 10 s scroll at 2880 x 1800; slowest 5% of frames 16.7 ms | Met on this Mac |
| At least 30 on a mid-range phone | Not tested on a real phone. A phone-sized window on this Mac ran at 60, which says nothing about a phone's speed | Open |
| Plain page without 3D, failed models or lost 3D | Browser tests pass on Chromium and WebKit | Met |
| Reduced motion, keyboard | Browser tests pass on Chromium and WebKit | Met |

3D was ready 0.8 s after loading from the local server. A real connection will be slower.

## Phone check, for Vivek

1. `cd agency && npm run dev -- --host`
2. Open the "Network" address on a phone on the same Wi-Fi.
3. Note the phone model, and whether scrolling felt smooth.

## Bugs the browser tests found, fixed

- Reloading returned to an earlier scene.
- Resizing or rotating the screen moved the visitor to another scene.
