import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeCandles } from '../three/candles';

const TradingBackground = ({ darkMode }) => {
  const mountRef = useRef(null);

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
    camera.position.set(0, 1, 10);

    const opacity = darkMode ? 0.45 : 0.35;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const [up, down] = [0x34a853, 0xea4335].map(
      (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
    );
    const chart = new THREE.Group();
    const candles = makeCandles(window.innerWidth < 768 ? 20 : 40);
    const mid = candles.reduce((sum, c) => sum + c.close, 0) / candles.length;
    candles.forEach((c, i) => {
      const material = c.close >= c.open ? up : down;
      const x = (i - candles.length / 2) * 0.45;
      const body = new THREE.Mesh(box, material);
      body.scale.set(0.28, Math.max(Math.abs(c.close - c.open), 0.05), 0.28);
      body.position.set(x, (c.open + c.close) / 2 - mid, 0);
      const wick = new THREE.Mesh(box, material);
      wick.scale.set(0.04, c.high - c.low, 0.04);
      wick.position.set(x, (c.high + c.low) / 2 - mid, 0);
      chart.add(body);
      chart.add(wick);
    });

    const grid = new THREE.GridHelper(30, 30, 0x4285f4, 0x4285f4);
    grid.position.y = -4;
    grid.material.transparent = true;
    grid.material.opacity = 0.2;
    scene.add(chart);
    scene.add(grid);

    const target = { x: 0, y: 0 };
    const onPointer = (e) => {
      target.y = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.x = (e.clientY / window.innerHeight - 0.5) * 0.2;
    };

    const draw = () => renderer.render(scene, camera);
    let prop;
    let gone = false;
    const disposeProp = (model) => model?.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    if (window.innerWidth >= 1024) {
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(3, 5, 8);
      scene.add(sun);
      scene.add(new THREE.AmbientLight(0xffffff, 1));
      new GLTFLoader().load(
        '/models/trading-prop.glb',
        (gltf) => {
          if (gone) return disposeProp(gltf.scene);
          prop = gltf.scene;
          prop.position.set(6, -3, 1);
          prop.rotation.y = -0.6;
          chart.add(prop);
          draw();
        },
        undefined,
        () => {} // decoration only: the chart stays without it
      );
    }
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frame;
    const loop = () => {
      chart.rotation.x += (target.x - chart.rotation.x) * 0.05;
      chart.rotation.y += (target.y - chart.rotation.y) * 0.05;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (motion?.matches) draw();
      else loop();
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      draw();
    };

    window.addEventListener('pointermove', onPointer);
    window.addEventListener('resize', onResize);
    motion?.addEventListener('change', start);
    start();

    return () => {
      cancelAnimationFrame(frame);
      gone = true;
      disposeProp(prop);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      motion?.removeEventListener('change', start);
      mount.removeChild(renderer.domElement);
      [box, up, down, grid.geometry, grid.material, renderer].forEach((o) => o.dispose());
    };
  }, [darkMode]);

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none" />;
};

export default TradingBackground;
