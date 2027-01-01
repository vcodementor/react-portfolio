import { AnimationMixer, LoopOnce } from 'three';
import { greeterSpot, occupy } from './path';

// The robot at the entrance. It is made by assets-src/robot.py with two clips, idle and wave.
const NEAR = 7; // covers the welcome spot, where every visit starts
export const clipFor = (distance, reduced) => {
  if (reduced) return null;
  return distance < NEAR ? 'wave' : 'idle';
};

// gives back the memory of a loaded model
export const free = (root) => root.traverse((o) => {
  o.geometry?.dispose();
  if (!o.material) return;
  Object.values(o.material).forEach((value) => value?.isTexture && value.dispose());
  o.material.dispose();
});

// The office is complete without it: a missing file is no error.
export function createGreeter(loader, scene, { reduced, onReady }) {
  let model;
  let mixer;
  let idle;
  let wave;
  let now;
  let leave;
  let gone = false;

  loader.load('/models/robot.glb', (file) => {
    if (gone) {
      free(file.scene);
      return;
    }
    model = file.scene;
    model.position.set(greeterSpot.x, 0, greeterSpot.z);
    model.rotation.y = greeterSpot.yaw;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false; // the raised arm leaves the box of the resting pose
    });
    mixer = new AnimationMixer(model);
    const clip = (name) => mixer.clipAction(file.animations.find((a) => a.name === name));
    [idle, wave] = [clip('idle'), clip('wave')];
    wave.setLoop(LoopOnce);
    wave.clampWhenFinished = true;
    mixer.addEventListener('finished', () => idle.reset().crossFadeFrom(wave, 0.3).play());
    if (!reduced) idle.play();
    scene.add(model);
    leave = occupy(greeterSpot, 0.35, 0.35);
    onReady?.();
  }, undefined, () => {});

  const update = (dt, camera) => {
    if (!model) return;
    const next = clipFor(Math.hypot(camera.position.x - model.position.x, camera.position.z - model.position.z), reduced);
    if (!next) return;
    if (next !== now && next === 'wave') wave.reset().crossFadeFrom(idle, 0.2).play();
    now = next;
    mixer.update(dt);
  };
  const dispose = () => {
    gone = true;
    if (!model) return;
    leave();
    mixer.stopAllAction();
    scene.remove(model);
    free(model);
    model = null;
  };
  return { update, dispose };
}
