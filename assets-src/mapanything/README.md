# The scanned room

`studio.jpg` is https://polyhaven.com/a/poly_haven_studio (CC0), made smaller. It is a sample room, not Vivek's office.

1. `~/3d-toolkit/venvs/mapanything/bin/python assets-src/mapanything/scan.py scan.npz`: MapAnything (Apache-2.0 weights) measures 16 views cut from the photo, about 30 seconds.
2. `blender -b --python-exit-code 1 -P assets-src/mapanything/exhibit.py -- scan.npz`: writes `public/models/scan.glb`.

To show another room, replace `studio.jpg` with its 360-degree photo, choose the open side with `FRONT`, and change the sign in `src/office/exhibit.js`.
