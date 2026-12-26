import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeCandles } from '../three/candles';
import { propX } from '../three/framing';
import { fitCandles } from '../market/coinbase';

const CHART_Y = -1.8;
const ease = (from, to, k = 0.08) => from + (to - from) * k;

const TradingBackground = ({ darkMode, candles = [], bullish = true }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const bullishRef = useRef(bullish);
  bullishRef.current = bullish;
  const flownRef = useRef(false);

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined; // no WebGL: plain background
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    camera.position.set(0, 1, motion?.matches || flownRef.current ? 10 : 18); // fly-in, first load only
    flownRef.current = true;

    const opacity = darkMode ? 0.3 : 0.4;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const [up, down] = [0x34a853, 0xea4335].map(
      (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
    );
    const chart = new THREE.Group();
    const count = window.innerWidth < 768 ? 20 : 40;
    const slots = Array.from({ length: count }, (_, i) => {
      const body = new THREE.Mesh(box, up);
      const wick = new THREE.Mesh(box, up);
      chart.add(body);
      chart.add(wick);
      return { body, wick, x: (i - count / 2) * 0.45, mid: 0, size: 0, wickMid: 0, range: 0, to: null };
    });

    const grid = new THREE.GridHelper(30, 30, 0x4285f4, 0x4285f4);
    grid.position.y = -4.5;
    grid.material.transparent = true;
    grid.material.opacity = 0.2;
    scene.add(chart);
    scene.add(grid);

    const place = (s, k) => {
      if (!s.to) return;
      for (const key of ['mid', 'size', 'wickMid', 'range']) s[key] = ease(s[key], s.to[key], k);
      s.body.scale.set(0.28, s.size, 0.28);
      s.body.position.set(s.x, s.mid + CHART_Y, 0);
      s.wick.scale.set(0.04, s.range, 0.04);
      s.wick.position.set(s.x, s.wickMid + CHART_Y, 0);
    };

    const pointer = { x: 0, y: 0 };
    const onPointer = (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };

    // Blender models: bull when the market is up, bear when down, plus floating coins.
    const mascots = {};
    const coins = [];
    const loaded = [];
    let gone = false;
    const disposeModel = (model) => model.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });

    const draw = () => {
      if (mascots.bull) mascots.bull.visible = bullishRef.current;
      if (mascots.bear) mascots.bear.visible = !bullishRef.current;
      renderer.render(scene, camera);
    };

    if (window.innerWidth >= 1024) {
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(3, 5, 8);
      scene.add(sun);
      scene.add(new THREE.AmbientLight(0xffffff, 1));
      const loader = new GLTFLoader();
      const load = (url, onModel) =>
        loader.load(
          url,
          ({ scene: model }) => {
            if (gone) return disposeModel(model);
            loaded.push(model);
            onModel(model);
            draw();
          },
          undefined,
          () => {} // decoration only: the chart stays without it
        );
      const mascot = (name) => (model) => {
        mascots[name] = model;
        model.position.set(propX(camera.aspect), -3.2, 1);
        scene.add(model);
      };
      load('/models/trading-prop.glb', mascot('bull'));
      load('/models/bear.glb', mascot('bear'));
      load('/models/coin.glb', (model) => {
        [[-8.5, 1.5], [-7.5, -2.5], [8.5, 2.2], [8, 0]].forEach(([x, y], i) => {
          const coin = i ? model.clone() : model;
          coin.position.set(x, y, -1);
          coins.push({ coin, y, phase: i * 1.7 });
          scene.add(coin);
        });
      });
    }

    let frame;
    const loop = () => {
      const t = performance.now() / 1000;
      camera.position.z = ease(camera.position.z, 10, 0.03);
      chart.rotation.y = ease(chart.rotation.y, pointer.x * 0.5, 0.05);
      chart.rotation.x = ease(chart.rotation.x, pointer.y * 0.2, 0.05);
      slots.forEach((s) => place(s, 0.08));
      const live = slots[slots.length - 1].body;
      live.scale.x = live.scale.z = 0.28 + Math.sin(t * 4) * 0.04; // the current candle breathes
      for (const model of Object.values(mascots)) {
        model.position.y = -3.2 + Math.sin(t * 1.6) * 0.18;
        model.rotation.y = -0.6 + Math.sin(t * 0.5) * 0.25 + pointer.x * 0.6;
        model.rotation.z = Math.sin(t * 1.6) * 0.04;
      }
      coins.forEach(({ coin, y, phase }) => {
        coin.position.y = y + Math.sin(t + phase) * 0.35;
        coin.rotation.y = t * 0.9 + phase;
      });
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (!motion?.matches) loop();
    };

    sceneRef.current = {
      apply(list) {
        const data = fitCandles(list.length ? list.slice(-count) : makeCandles(count), 4);
        const offset = count - data.length;
        data.forEach((c, i) => {
          const s = slots[offset + i];
          s.body.material = s.wick.material = c.close >= c.open ? up : down;
          s.to = {
            mid: (c.open + c.close) / 2,
            size: Math.max(Math.abs(c.close - c.open), 0.05),
            wickMid: (c.high + c.low) / 2,
            range: c.high - c.low,
          };
        });
        if (motion?.matches) {
          slots.forEach((s) => place(s, 1));
          draw();
        }
      },
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      Object.values(mascots).forEach((m) => { m.position.x = propX(camera.aspect); });
      draw();
    };

    window.addEventListener('pointermove', onPointer);
    window.addEventListener('resize', onResize);
    motion?.addEventListener('change', start);
    start();

    return () => {
      cancelAnimationFrame(frame);
      gone = true;
      sceneRef.current = null;
      loaded.forEach(disposeModel);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      motion?.removeEventListener('change', start);
      mount.removeChild(renderer.domElement);
      [box, up, down, grid.geometry, grid.material, renderer].forEach((o) => o.dispose());
    };
  }, [darkMode]);

  // declared after the scene effect so a rebuilt scene gets the data again
  useEffect(() => {
    sceneRef.current?.apply(candles);
  }, [candles, darkMode]);

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none" />;
};

export default TradingBackground;
