import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { free } from './greeter';
import { exhibitSpot, occupy } from './path';
import { drawPlate } from './screens';

// A room rebuilt from one 360-degree photo (assets-src/mapanything), open at the front, in a dark case.
// It is a sample, not Vivek's office, and its sign says so. A missing file leaves no case behind.
export function createExhibit(loader, scene, onReady) {
  let stand;
  let photo;
  let leave;
  let night = false;
  let gone = false;

  const dim = (dark) => {
    night = dark;
    photo?.color.setScalar(dark ? 0.45 : 1);
  };
  const box = (size, at, material) => {
    const part = new Mesh(new BoxGeometry(...size), material);
    part.position.set(...at);
    part.castShadow = part.receiveShadow = true;
    return part;
  };
  loader.load('/models/scan.glb', (file) => {
    if (gone) {
      free(file.scene);
      return;
    }
    const white = new MeshStandardMaterial({ color: '#F1F3F4', roughness: 0.45 });
    const dark = new MeshStandardMaterial({ color: '#202124', roughness: 0.6 });
    stand = new Group();
    stand.add(
      box([2.06, 0.86, 1.14], [0, 0.43, 0], white),
      box([2.06, 0.04, 1.14], [0, 0.88, 0], dark),
      box([2.06, 0.78, 0.03], [0, 1.28, -0.555], dark),
      box([0.03, 0.78, 1.14], [-1.015, 1.28, 0], dark),
      box([0.03, 0.78, 1.14], [1.015, 1.28, 0], dark),
    );
    file.scene.traverse((o) => {
      if (!o.isMesh) return;
      const { map } = o.material;
      o.material.dispose();
      photo = new MeshBasicMaterial({ map }); // the light is already in the photo
      o.material = photo;
    });
    file.scene.position.y = 0.905;
    stand.add(file.scene);
    const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 160 });
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawPlate(ctx, 'Sample room, scanned from one photo');
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      const sign = new Mesh(new PlaneGeometry(1.7, 0.266), new MeshBasicMaterial({ map, toneMapped: false }));
      sign.position.set(0, 0.6, 0.575);
      stand.add(sign);
    }
    stand.position.set(exhibitSpot.x, 0, exhibitSpot.z);
    dim(night);
    scene.add(stand);
    leave = occupy(exhibitSpot, 1.03, 0.57);
    onReady?.();
  }, undefined, () => {});

  const dispose = () => {
    gone = true;
    if (!stand) return;
    leave();
    scene.remove(stand);
    free(stand);
    stand = null;
  };
  return { dim, dispose };
}
