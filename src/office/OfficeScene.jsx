import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { logos } from '../data/logos';
import { plan, rooms, stands, deskAt, roomAt, stationAt, roomTops, createWalker, isEmptyArea } from './path';
import { drawCode, drawBars, drawTitle, drawFlow, drawLogos } from './screens';

const EYE = 2.2; // standing eye height at the scale of the furniture
const INTRO = 2.6; // seconds from the bird's-eye view down to the entrance
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const OfficeScene = ({ darkMode, panelOpen, onReady, onPick }) => {
  const mountRef = useRef(null);
  const themeRef = useRef(null);
  const calls = useRef({});
  calls.current = { onReady, onPick, panelOpen };

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined; // no WebGL: the page reads fine without the office
    }
    const phone = window.innerWidth < 1024;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.NeutralToneMapping; // softer highlights, brand colors stay true
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    const sky = new THREE.HemisphereLight(0xffffff, 0x9aa0b8, 1.6);
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    scene.add(sky);
    scene.add(sun);
    // studio reflections, so metal and glass read as metal and glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room3d = new RoomEnvironment();
    const reflections = pmrem.fromScene(room3d, 0.04);
    scene.environment = reflections.texture;
    if (sun.shadow) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.04; // no striped self-shadows
      sun.shadow.radius = 4;
      Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, far: 90 });
      sun.position.set(-16, 40, 14);
      renderer.shadowMap.autoUpdate = false; // nothing that casts a shadow moves: draw it once
    }

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let tops = [];
    let walker = createWalker();
    let introAt = null;
    let lastGoal = 0;
    let settledAt = 0;
    const look = { yaw: 0, pitch: 0 }; // where a drag has turned the head
    const shift = { x: 0, y: 0 }; // keeps the room centred beside the panel
    let drag = null;
    let dragged = false;
    let office;
    let floor;
    let dark = false;
    let gone = false;
    const leds = [];
    const nodes = [];
    let ring;
    const screens = {};
    const bots = [];
    const disposables = [];

    const paint = (name, ...args) => {
      const s = screens[name];
      if (!s) return;
      s.draw(s.ctx, ...args);
      s.texture.needsUpdate = true;
    };
    const addScreen = (mesh, draw, height = 360, width = 512) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const texture = new THREE.CanvasTexture(canvas);
      texture.flipY = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      mesh.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      mesh.castShadow = false;
      disposables.push(texture, mesh.material);
      screens[mesh.name] = { ctx, texture, draw };
      paint(mesh.name, 99);
    };

    const render = (t, dt) => {
      const goal = stationAt(tops, window.scrollY, window.innerHeight * 0.9);
      if (goal !== lastGoal) {
        lastGoal = goal;
        settledAt = t + 0.12;
      }
      const still = motion?.matches;
      const pose = still
        ? { ...stands[Math.round(goal)], moving: false }
        : walker.step(goal, dt, t >= settledAt);
      if (pose.moving) {
        look.yaw *= Math.exp(-dt * 4);
        look.pitch *= Math.exp(-dt * 4);
      }
      const yaw = pose.yaw + look.yaw;
      let position = [pose.x, EYE, pose.z];
      let target = [pose.x + Math.sin(yaw) * 8, EYE - 0.55 + look.pitch * 8, pose.z + Math.cos(yaw) * 8];
      if (introAt !== null) {
        const f = Math.min((t - introAt) / INTRO, 1);
        const s = f * f * (3 - 2 * f);
        position = mix([0, 46, 40], position, s);
        target = mix([0, 0, 0], target, s);
        if (f === 1) introAt = null;
      }
      camera.position.set(...position);
      camera.lookAt(...target);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const open = calls.current.panelOpen;
      const k = still ? 1 : 1 - Math.exp(-dt * 6);
      shift.x += ((open && w >= 1024 ? 216 : 0) - shift.x) * k;
      shift.y += ((open && w < 1024 ? h * 0.17 : 0) - shift.y) * k;
      camera.setViewOffset(w, h, shift.x, shift.y, w, h);

      bots.forEach((bot, i) => {
        bot.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.35;
      });
      nodes.forEach((node, i) => node.scale.setScalar(1 + Math.max(0, Math.sin(t * 3 - i * 0.55)) * 0.7));
      if (ring) ring.rotation.y = t * 0.6;
      leds.forEach((led, i) => {
        led.visible = Math.sin(t * 5 + i * 2.3) > -0.55;
      });
      // only repaint the monitors when they can be seen
      if (Math.round(goal) === 4) {
        paint('screen_code', t);
        paint('screen_side0', t);
      }
      renderer.render(scene, camera);
    };

    let frame;
    let last = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      render(now / 1000, dt);
      frame = requestAnimationFrame(loop);
    };
    const still = () => motion?.matches && render(performance.now() / 1000, 0);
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
      camera.fov = w < h ? 84 : 55; // an upright phone needs the taller view to see a room's width
      camera.updateProjectionMatrix();
      tops = roomTops();
      still();
    };
    // drag sideways to look around; up and down stays the page scroll
    const onDown = (e) => {
      dragged = false;
      drag = isEmptyArea(e.target) ? { x: e.clientX, y: e.clientY, yaw: look.yaw, pitch: look.pitch } : null;
    };
    const onMove = (e) => {
      if (!drag) return;
      const dx = (e.clientX - drag.x) / window.innerWidth;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) dragged = true;
      look.yaw = Math.max(-1.3, Math.min(1.3, drag.yaw + dx * 1.8));
      if (e.pointerType === 'mouse') look.pitch = Math.max(-0.35, Math.min(0.35, drag.pitch + ((e.clientY - drag.y) / window.innerHeight) * 0.8));
      still();
    };
    const onUp = () => { drag = null; };

    // click a thing to read about it, or a room to walk there; the menu is the keyboard route
    const onClick = (e) => {
      if (!office || dragged || !isEmptyArea(e.target)) return;
      const at = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(at, camera);
      const hit = ray.intersectObject(office, true).find(({ object }) => !/^(glass|ceiling)/.test(object?.name || ''));
      const id = hit && roomAt(hit.point.x, hit.point.z);
      if (!id) return;
      if (id !== rooms[Math.round(lastGoal)][0]) {
        document.getElementById(id)?.scrollIntoView();
        return;
      }
      const project = hit.object?.name.match(/^screen_p(\d)$/);
      const flow = hit.object?.name.match(/^screen_a(\d)$/);
      const tab = { screen_tech: 'skills', screen_blog: 'blogs' }[hit.object?.name];
      const near = team.findIndex((_, i) => Math.hypot(deskAt(i).x - hit.point.x, deskAt(i).z - hit.point.z) < 2.6);
      if (project) calls.current.onPick?.({ project: Number(project[1]) });
      else if (flow) calls.current.onPick?.({ flow: Number(flow[1]) });
      else if (tab) calls.current.onPick?.({ tab });
      else if (id === 'team' && near >= 0) calls.current.onPick?.({ member: team[near].id });
      else calls.current.onPick?.(null);
    };

    const applyTheme = (next) => {
      dark = next;
      sky.intensity = dark ? 0.35 : 0.7;
      sun.intensity = dark ? 0.7 : 1.7;
      scene.environmentIntensity = dark ? 0.25 : 0.65;
      floor?.material.color.set(dark ? '#77787c' : '#ffffff'); // tints the wood
      still();
    };
    themeRef.current = applyTheme;

    new GLTFLoader().load(
      '/models/office.glb',
      ({ scene: model }) => {
        if (gone) return;
        office = model;
        model.traverse((o) => {
          if (o.name === 'floor') floor = o;
          if (o.name === 'ring') ring = o;
          if (o.name.startsWith('node_')) nodes.push(o);
          if (o.name.startsWith('bot_')) bots.push(o);
          if (!o.isMesh) return;
          o.castShadow = !/^(floor|ceiling)/.test(o.name);
          o.receiveShadow = true;
          if (o.name.startsWith('glass')) {
            o.material = o.material.clone(); // shared with the rugs otherwise
            o.material.transparent = true;
            o.material.opacity = 0.22;
            o.material.roughness = 0.05;
            o.material.depthWrite = false;
            o.castShadow = false;
          }
          const member = team.find((m) => `sign_${m.id}` === o.name);
          if (member) {
            addScreen(o, (ctx) => drawTitle(ctx, member.name, member.role, member.color), 210);
            paint(o.name);
          }
          const door = plan.find(([id]) => `door_${id}` === o.name);
          if (door) {
            addScreen(o, (ctx) => drawTitle(ctx, door[1], '', door[6]), 130);
            paint(o.name);
          }
          if (o.name.startsWith('led_')) leds.push(o);
          if (o.name === 'screen_code') addScreen(o, drawCode);
          if (o.name.startsWith('screen_side')) addScreen(o, drawBars);
          const project = o.name.match(/^screen_p(\d)$/);
          if (project && projects[project[1]]) {
            const p = projects[project[1]];
            addScreen(o, (ctx) => drawTitle(ctx, p.title, p.category, p.color));
            paint(o.name);
          }
          if (o.name === 'screen_manager') {
            addScreen(o, (ctx) => drawTitle(ctx, 'Vivek Patel', 'Full Stack AI Developer', '#1A73E8'), 226);
          }
          if (o.name === 'screen_welcome') addScreen(o, (ctx) => drawTitle(ctx, 'I am Vivek Patel', 'Full Stack AI Developer', '#4285F4'), 156);
          if (o.name === 'screen_blog') addScreen(o, (ctx) => drawTitle(ctx, 'My blog', 'Click to read', '#34A853'), 320);
          if (o.name === 'screen_tech') addScreen(o, (ctx) => drawLogos(ctx, Object.keys(logos).slice(0, 40)), 640, 1024);
          const flow = o.name.match(/^screen_a(\d)$/);
          if (flow) addScreen(o, (ctx) => drawFlow(ctx, architectures[flow[1]]), 284);
        });
        scene.add(model);
        const start = Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9));
        walker = createWalker(start);
        if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
        if (!start && !motion?.matches) introAt = performance.now() / 1000;
        applyTheme(dark);
        calls.current.onReady?.();
      },
      undefined,
      (error) => console.warn('office model failed to load', error) // the page works without the office
    );

    // section heights change when blog posts arrive
    const observer = window.ResizeObserver && new window.ResizeObserver(() => {
      tops = roomTops();
      still();
    });
    observer?.observe(document.body);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', resize);
    window.addEventListener('click', onClick);
    window.addEventListener('scroll', still, { passive: true });
    motion?.addEventListener('change', start);
    resize();
    start();

    return () => {
      gone = true;
      themeRef.current = null;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', still);
      motion?.removeEventListener('change', start);
      mount.removeChild(renderer.domElement);
      office?.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      disposables.forEach((d) => d.dispose());
      reflections.dispose();
      pmrem.dispose();
      room3d.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  useEffect(() => {
    themeRef.current?.(darkMode);
  }, [darkMode, panelOpen]);

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-500" />;
};

export default OfficeScene;
