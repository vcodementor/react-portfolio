import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { projects } from '../data/projects';
import { rooms, stationAt, cameraAt, roomTops } from './path';
import { drawCode, drawBars, drawMarket, drawTitle } from './screens';

const SPACING = 14; // matches assets-src/office.py
const ease = (from, to, k) => from + (to - from) * k;

// desktop keeps the left side free for text; phones look above the furniture so it sits low
const stopsFor = (wide) =>
  rooms.map((_, i) => ({
    position: [wide ? -1.5 : 0, wide ? 6.2 : 9, -i * SPACING + (wide ? 12.5 : 17)],
    target: [wide ? -4.2 : 0.3, wide ? 1.4 : 6.8, -i * SPACING],
  }));

const OfficeScene = ({ darkMode, candles = [] }) => {
  const mountRef = useRef(null);
  const themeRef = useRef(null);
  const candlesRef = useRef(candles);
  const marketRef = useRef(null);
  candlesRef.current = candles;

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined; // no WebGL: the page reads fine without the office
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    if (renderer.shadowMap) renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 120);
    const sky = new THREE.HemisphereLight(0xffffff, 0x9aa0b8, 1.6);
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    scene.add(sky);
    scene.add(sun);
    if (sun.shadow) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 });
      scene.add(sun.target);
    }

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0 };
    let tops = [];
    let stops = stopsFor(true);
    let eye = null;
    let office;
    let agent;
    let floor;
    let dark = false;
    let gone = false;
    const leds = [];
    const screens = {};
    const disposables = [];

    const paint = (name, ...args) => {
      const s = screens[name];
      if (!s) return;
      s.draw(s.ctx, ...args);
      s.texture.needsUpdate = true;
    };
    const addScreen = (mesh, draw) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const texture = new THREE.CanvasTexture(canvas);
      texture.flipY = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      mesh.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      mesh.castShadow = false;
      disposables.push(texture, mesh.material);
      screens[mesh.name] = { ctx, texture, draw };
      paint(mesh.name, mesh.name.startsWith('screen_market') ? candlesRef.current : 99);
    };

    const render = (t, k) => {
      const room = stationAt(tops, window.scrollY, window.innerHeight * 0.9);
      const goal = cameraAt(room, stops);
      goal.position[0] += pointer.x * 2.2;
      goal.position[1] -= pointer.y * 1.2;
      // first frame starts high and far, then walks in
      if (!eye) eye = k === 1 ? goal : { position: [goal.position[0], goal.position[1] + 5, goal.position[2] + 7], target: goal.target };
      eye = {
        position: eye.position.map((v, i) => ease(v, goal.position[i], k)),
        target: eye.target.map((v, i) => ease(v, goal.target[i], k)),
      };
      camera.position.set(...eye.position);
      camera.lookAt(...eye.target);
      sun.position.set(-6, 12, eye.target[2] + 8);
      sun.target?.position.set(0, 0, eye.target[2]);

      if (agent) {
        agent.position.y = 1.9 + Math.sin(t * 1.8) * 0.18;
        agent.rotation.y = -0.3 + pointer.x * 1.4 + Math.sin(t * 0.6) * 0.3;
      }
      leds.forEach((led, i) => {
        led.visible = Math.sin(t * 5 + i * 2.3) > -0.55;
      });
      // only repaint the monitors of the room being looked at
      if (room < 1.6) {
        paint('screen_code', t);
        paint('screen_side0', t);
        paint('screen_side1', t + 3);
      }
      // phones: the office shows below the headline, then fades behind the panels
      const narrow = window.innerWidth < 1024;
      mount.style.opacity = narrow && room > 0.4 ? '0.18' : '1';
      const fade = narrow && room <= 0.4 ? 'linear-gradient(transparent 68%, #000 86%)' : '';
      mount.style.maskImage = fade;
      mount.style.webkitMaskImage = fade;
      renderer.render(scene, camera);
    };

    let frame;
    let last = performance.now();
    const loop = () => {
      const now = performance.now();
      const k = 1 - Math.exp(-(now - last) / 220);
      last = now;
      render(now / 1000, k);
      frame = requestAnimationFrame(loop);
    };
    const still = () => motion?.matches && render(2, 1);
    const start = () => {
      cancelAnimationFrame(frame);
      if (motion?.matches) still();
      else loop();
    };
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      stops = stopsFor(w >= 1024);
      tops = roomTops();
      still();
    };
    const onPointer = (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };

    const applyTheme = (next) => {
      dark = next;
      sky.intensity = dark ? 0.55 : 1.6;
      sun.intensity = dark ? 0.7 : 1.8;
      floor?.material.color.set(dark ? '#292a2d' : '#e8eaed');
      still();
    };
    themeRef.current = applyTheme;
    marketRef.current = () => {
      paint('screen_market', candlesRef.current);
      paint('screen_market2', candlesRef.current.slice(-20));
      still();
    };

    new GLTFLoader().load(
      '/models/office.glb',
      ({ scene: model }) => {
        if (gone) return;
        office = model;
        model.traverse((o) => {
          if (o.name === 'agent') agent = o;
          if (o.name === 'floor') floor = o;
          if (!o.isMesh) return;
          o.castShadow = o.name !== 'floor';
          o.receiveShadow = true;
          if (o.name.startsWith('led_')) leds.push(o);
          if (o.name === 'screen_code') addScreen(o, drawCode);
          if (o.name.startsWith('screen_side')) addScreen(o, drawBars);
          if (o.name.startsWith('screen_market')) addScreen(o, drawMarket);
          const project = o.name.match(/^screen_p(\d)$/);
          if (project && projects[project[1]]) {
            const p = projects[project[1]];
            addScreen(o, (ctx) => drawTitle(ctx, p.title, p.category, p.color));
            paint(o.name);
          }
          if (o.name === 'screen_reception') {
            addScreen(o, (ctx) => drawTitle(ctx, 'Say hello', 'Reception', '#1A73E8'));
            paint(o.name);
          }
        });
        scene.add(model);
        eye = null; // walk in once the office is there
        applyTheme(dark);
        marketRef.current();
      },
      undefined,
      () => {} // the page works without the office
    );

    // section heights change when blog posts arrive
    const observer = window.ResizeObserver && new window.ResizeObserver(() => {
      tops = roomTops();
      still();
    });
    observer?.observe(document.body);
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', still, { passive: true });
    motion?.addEventListener('change', start);
    resize();
    start();

    return () => {
      gone = true;
      themeRef.current = null;
      marketRef.current = null;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', still);
      motion?.removeEventListener('change', start);
      mount.removeChild(renderer.domElement);
      office?.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  useEffect(() => {
    themeRef.current?.(darkMode);
  }, [darkMode]);

  useEffect(() => {
    marketRef.current?.();
  }, [candles]);

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-500" />;
};

export default OfficeScene;
