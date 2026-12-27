import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { logos } from '../data/logos';
import { plan, rooms, stands, deskAt, roomAt, stationAt, roomTops, createWalker, isEmptyArea } from './path';
import { drawTitle, drawLogos, drawConcept, drawHire, drawLoop, drawProfile, drawName } from './screens';
import { trending } from '../data/ai';

const loop5 = (title, stages) => (ctx, t) => drawLoop(ctx, t, title, stages);
// screens that move: [room, painter]
const boards = {
  screen_hire: ['contact', drawHire],
  screen_loop: ['contact', loop5('How I build', ['Idea', 'Plan', 'Build', 'Test', 'Ship'])],
  screen_flow: ['team', loop5('How we work', ['Research', 'Design', 'Build', 'Review', 'Ship'])],
};
const EYE = 2.2; // standing eye height at the scale of the furniture

const OfficeScene = ({ darkMode, panelOpen, onReady, onPick, onProgress, onFail }) => {
  const mountRef = useRef(null);
  const themeRef = useRef(null);
  const calls = useRef({});
  calls.current = { onReady, onPick, onProgress, onFail, panelOpen };

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      calls.current.onFail?.();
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
    let tick = -1; // last repaint of the moving boards
    let ring;
    const screens = {};
    const bots = [];
    const arms = [];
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
      const position = [pose.x, EYE, pose.z];
      const target = [pose.x + Math.sin(yaw) * 8, EYE - 0.55 + look.pitch * 8, pose.z + Math.cos(yaw) * 8];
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
        // the host looks around; seated people barely shift in their chairs
        bot.rotation.y = Math.sin(t * 0.7 + i * 2) * (bot.name === 'bot_host' ? 0.35 : 0.03);
      });
      arms.forEach((arm, i) => {
        if (arm.name !== 'arm_host') {
          arm.rotation.x = still ? 0 : Math.sin(t * 11 + i * 1.7) * 0.05; // typing
          return;
        }
        const up = still ? 0 : Math.min(1, Math.max(0, Math.sin(t * 0.9 + 1.5) * 2)); // waves hello
        arm.rotation.z = -up * (2.5 + Math.sin(t * 9) * 0.3);
      });
      nodes.forEach((node, i) => node.scale.setScalar(1 + Math.max(0, Math.sin(t * 3 - i * 0.55)) * 0.7));
      if (ring) ring.rotation.y = t * 0.6;
      leds.forEach((led, i) => {
        led.visible = Math.sin(t * 5 + i * 2.3) > -0.55;
      });
      // moving boards: repaint a few times a second, only in the room being visited
      if (!still && Math.floor(t * 8) !== tick) {
        tick = Math.floor(t * 8);
        const here = rooms[Math.round(goal)][0];
        Object.entries(boards).forEach(([name, [room]]) => room === here && paint(name, t));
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
      // an upright phone needs a much taller view to fit a room's width
      camera.fov = w < h ? Math.min(104, (2 * Math.atan(0.6 / (w / h)) * 180) / Math.PI) : 55;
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
      const concept = hit.object?.name.match(/^screen_c(\d)$/)?.[1];
      const tab = { screen_tech: 'skills', screen_blog: 'blogs' }[hit.object?.name];
      const near = team.findIndex((_, i) => Math.hypot(deskAt(i).x - hit.point.x, deskAt(i).z - hit.point.z) < 1.05);
      const card = hit.object?.name.match(/^sign_(\w+)/)?.[1];
      if (card) calls.current.onPick?.({ member: card });
      else if (project) calls.current.onPick?.({ project: Number(project[1]) });
      else if (flow) calls.current.onPick?.({ flow: Number(flow[1]) });
      else if (concept !== undefined) calls.current.onPick?.({ concept: Number(concept) });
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

    const draco = new DRACOLoader().setDecoderPath('/draco/');
    new GLTFLoader().setDRACOLoader(draco).load(
      '/models/office.glb',
      ({ scene: model }) => {
        if (gone) return;
        office = model;
        model.traverse((o) => {
          if (o.name === 'floor') floor = o;
          if (o.name === 'ring') ring = o;
          if (o.name.startsWith('node_')) nodes.push(o);
          if (o.name.startsWith('bot_')) bots.push(o);
          if (o.name.startsWith('arm_')) arms.push(o);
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
            addScreen(o, (ctx) => drawProfile(ctx, member), 236, 712);
            paint(o.name);
          }
          const door = plan.find(([id]) => `door_${id}` === o.name);
          if (door) {
            addScreen(o, (ctx) => drawTitle(ctx, door[1], '', door[6]), 130);
            paint(o.name);
          }
          if (o.name.startsWith('led_')) leds.push(o);
          if (boards[o.name]) addScreen(o, boards[o.name][1], 662, 1024);
          const project = o.name.match(/^screen_p(\d)$/);
          if (project && projects[project[1]]) {
            const p = projects[project[1]];
            addScreen(o, (ctx) => drawTitle(ctx, p.title, p.category, p.color), 252);
            paint(o.name);
          }
          if (o.name === 'screen_manager') {
            addScreen(o, (ctx) => drawTitle(ctx, 'Vivek Patel', 'Full Stack AI Developer', '#1A73E8'), 226);
          }
          if (o.name === 'screen_welcome') addScreen(o, (ctx) => drawTitle(ctx, 'I am Vivek Patel', 'Full Stack AI Developer', '#4285F4'), 156);
          if (o.name === 'screen_blog') addScreen(o, (ctx) => drawConcept(ctx, 'My blog  ·  click to see all posts', '#34A853'), 100, 2048);
          if (o.name === 'screen_tech') addScreen(o, (ctx) => drawLogos(ctx, Object.keys(logos).slice(0, 24), 6), 732, 1024);
          const concept = o.name.match(/^screen_c(\d)$/);
          if (concept) addScreen(o, (ctx) => drawConcept(ctx, trending[concept[1]][0], trending[concept[1]][2]), 354);
          const flow = o.name.match(/^screen_a(\d)$/);
          if (flow) addScreen(o, (ctx) => drawConcept(ctx, architectures[flow[1]].title, architectures[flow[1]].color), 248);
          const desk = team.find((m) => `screen_n_${m.id}` === o.name);
          if (desk) addScreen(o, (ctx) => drawName(ctx, desk.name, desk.role, desk.color), 320, 1024);
        });
        scene.add(model);
        const start = Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9));
        walker = createWalker(start);
        if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
        applyTheme(dark);
        render(performance.now() / 1000, 0); // draw once while the loader still covers the page
        calls.current.onReady?.();
      },
      ({ loaded, total }) => total && calls.current.onProgress?.(Math.min(loaded / total, 1)),
      (error) => {
        console.warn('office model failed to load', error); // the page works without the office
        calls.current.onFail?.();
      }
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
      draco.dispose();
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
