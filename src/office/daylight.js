import { EquirectangularReflectionMapping, Scene } from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

// Light and reflections from a photographed sky. The office looks fine without it, so a failed file is no error.
// Returns what stops the loading and frees the memory.
export function loadDaylight(pmrem, url, onReady) {
  let target;
  let gone = false;
  new RGBELoader().load(url, (picture) => {
    if (!gone) {
      picture.mapping = EquirectangularReflectionMapping;
      // not fromEquirectangular: its result has another size than the studio light, and every shader would be built again
      target = pmrem.fromScene(Object.assign(new Scene(), { background: picture }));
      onReady(target.texture);
    }
    picture.dispose();
  }, undefined, () => {});
  return () => {
    gone = true;
    target?.dispose();
  };
}
