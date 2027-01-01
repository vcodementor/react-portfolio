import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { plan, rooms, stands, deskAt, roomAt, stationAt, roomTops, createWalker, strollAt, stepTo, spotNear, standing, tours, EYE, isEmptyArea, fovFor, approach, doorsAt, walkedIn } from './path';
import { drawTitle, drawTools, drawPlate, drawHire, drawLoop, drawName, drawFront, drawSky } from './screens';
import { pickOf } from './picks';
import { polish } from './polish';
import { createSurface, isFar } from './surface';
import { loadDaylight } from './daylight';
import { createGreeter } from './greeter';
import { createExhibit } from './exhibit';
import { trending } from '../data/ai';

const loop5 = (title, stages) => (ctx, t) => drawLoop(ctx, t, title, stages);
// screens that move: [room, painter]
const boards = {
  screen_hire: ['contact', drawHire],
  screen_loop: ['contact', loop5('How I build', ['Idea', 'Plan', 'Build', 'Test', 'Ship'])],
};
// one tool per logo, named on the wall; the panel has them all
const wallTools = ['Python', 'TypeScript', 'LangGraph', 'LangChain', 'CrewAI', 'MCP', 'N8N', 'Claude', 'Gemini', 'Ollama', 'Hugging Face', 'pgvector', 'Qdrant', 'GitHub Copilot'];
const washes = { home: '#FFE3BC', team: '#FFF1DC', projects: '#FFE9C7', ai: '#E8F0FE' }; // rooms without a color of their own
const allSpots = new Set(Object.values(tours).flat());
const moves = { w: 'ahead', arrowup: 'ahead', s: 'back', arrowdown: 'back', a: 'left', d: 'right', arrowleft: 'turnLeft', arrowright: 'turnRight' };

// Colors by material name in office.glb: [day, night, night glow]
const skies = { 'DCEBFA_0.55': ['#D3E6FB', '#0B1530', 0.9], 'B9CDE2_0.4': ['#A9C2DE', '#27406F', 0.8], 'BFD3E8_0.25': ['#9DB9D8', '#16213F', 1],
  // downtown Toronto
  '8FB2CC_0.3': ['#7FA3BF', '#121B30', 1], '3A424C_0.3': ['#3A424C', '#0B101C', 1], 'C7A14E_0.3': ['#C7A14E', '#2A2416', 1],
  '9A4A3E_0.3': ['#9A5A4E', '#22151A', 1], 'DCE3E8_0.3': ['#C6CFD6', '#1C2436', 1], 'A5654E_0.3': ['#A5705C', '#261A1C', 1],
  'C3CAD0_0.35': ['#AEB8C2', '#2B3654', 1], 'EEF1F3_0.45': ['#D5DCE2', '#B4455A', 1] }; // the tower's pod is lit red at night
const PANES = 'DCEBFA_0.55';
const street3d = ['#6F97C2', '#FFC875']; // the same windows from the street: deeper by day, lit at night
const tinted = /^(D9E6FC|D6EDDC|FEF1CC|EAECED|DFDFE0|D5E4FC|D2EBD9|FEF0C7|E8EAEB|DBDCDD|F3F1EC|9CC490|D8D3C8|B4B0A8|E6E0D4|5E9A62|4A7F50|7FB069|55585C)_/; // floors, walls and the street

const OfficeScene = ({ darkMode, panelOpen, stick, onReady, onPick, onFocus, onProgress, onFail }) => {
  const mountRef = useRef(null);
  const tipRef = useRef(null);
  const themeRef = useRef(null);
  const calls = useRef({});
  calls.current = { onReady, onPick, onFocus, onProgress, onFail, panelOpen, stick };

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
    // washes the far wall of the visited room in its color
    const accent = new THREE.PointLight(0xffffff, 0, 16, 1.6);
    scene.add(accent);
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
      Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, far: 90 });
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
    const lean = { x: 0, y: 0, toX: 0, toY: 0 }; // the view follows the mouse a little
    let mouse = null; // where to look for something clickable
    let hovered = null;
    let walk = 1; // 0 on the street, 1 at the welcome spot
    let bottom = 0; // end of the page
    const off = { room: 0, x: 0, z: 0, yaw: 0, pitch: 0 }; // the stroll inside a room
    let roam = null; // on foot: where, and the scroll position this began at
    let lastPose = stands[0];
    const keys = new Set();
    const places = {}; // the objects of every tour, by name
    const thingParts = [];
    const focus = { now: undefined, next: undefined, since: 0 };
    let street = false; // the page has its street section
    const doors = [];
    let lit; // the window panes
    const panes = [0, 1].map((n) => [new THREE.Color(skies[PANES][n]), new THREE.Color(street3d[n])]); // day, night
    let sky3d;
    let endDaylight;
    const guests = new THREE.Group(); // the robot and the scan: not part of the office model
    scene.add(guests);
    let greeter;
    let exhibit;
    let mirror;
    let ceiling;
    const pace = { frames: 0, time: 0 };
    const skyParts = [];
    const tintedParts = [];
    const ray = new THREE.Raycaster();
    let office;
    let floor;
    let dark = false;
    let gone = false;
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
      screens[mesh.name] = { ctx, texture, draw, mesh };
      paint(mesh.name, 99);
    };

    const aim = (x, y) => ray.setFromCamera(new THREE.Vector2((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2), camera);
    // nothing behind the robot or the scan can be clicked through them
    const covered = (hit) => ray.intersectObject(guests, true)[0]?.distance < hit.distance;
    // lights up the screen under the mouse and says what a click does
    const hover = () => {
      const tip = tipRef.current;
      let label = '';
      let next = null;
      if (mouse) {
        aim(mouse.x, mouse.y);
        const [hit] = ray.intersectObjects([...Object.values(screens).map(({ mesh }) => mesh), ...thingParts], false);
        next = hit && !covered(hit) ? hit.object : null;
        const room = next && plan.find(([id]) => id === (thingParts.includes(next) ? (next.name.startsWith('model_') ? 'projects' : 'ai') : roomAt(next.position.x, next.position.z) || next.name.replace('door_', '')));
        if (walk < 0.9) label = next?.name === 'screen_front' ? 'Walk in' : '';
        else if (room && !roam && room[0] !== rooms[Math.round(lastGoal)][0]) label = `Go to ${room[1]}`;
        else label = pickOf(next?.name)?.label || '';
        if (!label) next = null;
      }
      if (next !== hovered) {
        if (screens[hovered?.name]) hovered.material.color.setScalar(1); // things share their paint with the room
        if (screens[next?.name]) next.material.color.set('#C6DAFC'); // a blue wash shows on white boards too
        hovered = next;
        document.body.style.cursor = next ? 'pointer' : '';
      }
      if (!tip) return;
      tip.textContent = label;
      tip.style.opacity = label ? 1 : 0;
      if (label) tip.style.transform = `translate(${Math.min(mouse.x + 16, window.innerWidth - 220)}px, ${mouse.y + 20}px)`;
    };

    const away = () => Math.hypot(off.x, off.z);
    // keys and the thumb stick: along the way in on the street, anywhere once inside
    const onFoot = (t, dt) => {
      const on = (key) => (keys.has(key) ? 1 : 0);
      const thumb = calls.current.stick?.current || { x: 0, y: 0 };
      const ahead = on('ahead') - on('back') + thumb.y;
      const side = on('right') - on('left');
      const spin = on('turnRight') - on('turnLeft') + thumb.x;
      if (roam && Math.abs(window.scrollY - roam.y) > 2) { // scrolling takes the tour up again
        walker.place(roam);
        roam = null;
        settledAt = t + 0.12;
      }
      if (!street || !(ahead || side || spin)) return;
      if (!roam && walk < 0.985) {
        window.scrollBy({ top: ahead * dt * 700, behavior: 'instant' });
        return;
      }
      if (!roam) {
        roam = { x: lastPose.x, z: lastPose.z, yaw: lastPose.yaw, y: window.scrollY };
        Object.assign(off, { x: 0, z: 0, yaw: 0, pitch: 0 });
      }
      if (!drag) {
        roam.yaw += look.yaw;
        look.yaw = 0;
      }
      roam.yaw -= spin * 1.9 * dt;
      const yaw = roam.yaw + look.yaw;
      const pace5 = (5.5 * dt) / Math.max(1, Math.hypot(ahead, side));
      const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
      Object.assign(roam, stepTo(roam, (sin * ahead - cos * side) * pace5, (cos * ahead + sin * side) * pace5));
      const id = roomAt(roam.x, roam.z);
      if (id && id !== rooms[Math.round(stationAt(tops, window.scrollY, window.innerHeight * 0.9))][0]) {
        // the page follows, so the menu and the details show this room
        window.scrollTo({ top: tops[rooms.findIndex(([room]) => room === id)], behavior: 'instant' });
        roam.y = window.scrollY;
      }
    };
    // tells the page which object the visitor is at: a name, a room for its overview, or null on the way
    const see = (name, t, now) => {
      if (name !== focus.next) Object.assign(focus, { next: name, since: t });
      if (focus.now === name || (!now && t - focus.since < 0.25)) return;
      focus.now = name;
      calls.current.onFocus?.(name);
    };
    const render = (t, dt) => {
      if (!motion?.matches) onFoot(t, dt);
      const goal = stationAt(tops, window.scrollY, window.innerHeight * 0.9);
      if (goal !== lastGoal) {
        lastGoal = goal;
        settledAt = t + 0.12;
      }
      const still = motion?.matches;
      if (!street && document.getElementById('street')) {
        street = true;
        walk = walkedIn(); // the loader still covers this
      }
      // first through the door, then to the rooms; back out only from the welcome spot
      const to = strollAt(tops, window.scrollY, window.innerHeight * 0.9, bottom, places, still);
      let pose = still || roam
        ? { ...(roam || stands[Math.round(goal)]), moving: false }
        : walker.step(walk < 0.985 ? 0 : (away() > 0.3 ? off.room : goal), dt, t >= settledAt); // back to the door before leaving
      const atWelcome = away() < 0.3 && Math.hypot(pose.x - stands[0].x, pose.z - stands[0].z) < 0.05;
      const way = atWelcome && !roam ? walkedIn() : 1;
      if (still) walk = Math.round(way);
      else walk += Math.max(-0.55 * dt, Math.min(0.55 * dt, (way - walk) * (1 - Math.exp(-dt * 5))));
      if (Math.abs(way - walk) < 0.0005) walk = way;
      if (walk < 1) pose = { ...approach(walk), moving: Math.abs(way - walk) > 0.01 };
      if (roam) see(spotNear({ ...roam, yaw: roam.yaw + look.yaw }, places), t);
      else if (still) {
        const here = walk === 1 && to.room === Math.round(goal);
        if (here) pose = { ...pose, x: pose.x + to.x, z: pose.z + to.z, yaw: pose.yaw + to.yaw };
        off.pitch = here ? to.pitch : 0;
        see(walk === 1 ? (here && to.spot) || rooms[Math.round(goal)][0] : null, t, true);
      } else {
        const spot = stands[to.room];
        if (away() < 0.02) off.room = to.room;
        const here = off.room === to.room && walk >= 0.985 && Math.hypot(pose.x - spot.x, pose.z - spot.z) < 0.6;
        const [dx, dz] = [(here ? to.x : 0) - off.x, (here ? to.z : 0) - off.z];
        const part = Math.min(1 - Math.exp(-dt * 5), (9 * dt) / (Math.hypot(dx, dz) || 1));
        off.x += dx * part;
        off.z += dz * part;
        const ease = 1 - Math.exp(-dt * 4);
        off.yaw += ((here ? to.yaw : 0) - off.yaw) * ease;
        off.pitch += ((here ? to.pitch : 0) - off.pitch) * ease;
        pose = { ...pose, x: pose.x + off.x, z: pose.z + off.z, yaw: pose.yaw + off.yaw };
        see(here ? to.spot || rooms[to.room][0] : null, t);
      }
      lastPose = pose;
      doors.forEach(({ door, x }) => { door.position.x = x + Math.sign(x) * doorsAt(pose.z) * 1.22; });
      if (lit) {
        const seen = Math.max(0, Math.min(1, (pose.z - 16) / 3));
        lit.emissive.lerpColors(...panes[dark ? 1 : 0], seen);
        if (!dark) lit.color.copy(lit.emissive);
      }
      if (pose.moving) {
        look.yaw *= Math.exp(-dt * 4);
        look.pitch *= Math.exp(-dt * 4);
      }
      const ease = 1 - Math.exp(-dt * 4);
      lean.x += (lean.toX - lean.x) * ease;
      lean.y += (lean.toY - lean.y) * ease;
      const yaw = pose.yaw + look.yaw - lean.x * 0.06;
      const eye = EYE + (pose.lift || 0);
      const position = [pose.x, eye, pose.z];
      const target = [pose.x + Math.sin(yaw) * 8, eye + 0.3 + (off.pitch + look.pitch - lean.y * 0.03) * 8, position[2] + Math.cos(yaw) * 8];
      camera.position.set(...position);
      camera.lookAt(...target);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const open = calls.current.panelOpen;
      const k = still ? 1 : 1 - Math.exp(-dt * 6);
      shift.x += ((open && w >= 1024 ? 216 : 0) - shift.x) * k;
      shift.y += ((w < 1024 ? h * (open ? 0.25 : walk < 0.8 && 0.13) : 0) - shift.y) * k;
      const here = plan[Math.round(goal)];
      const inside = fovFor(here[0], w / h, open && w >= 1024 ? 1 - 432 / w : 1);
      const fov = walk < 1 ? inside + (fovFor('street', w / h, 1) - inside) * (1 - walk) : inside;
      camera.fov = still ? fov : camera.fov + (fov - camera.fov) * (1 - Math.exp(-dt * 3));
      camera.setViewOffset(w, h, shift.x, shift.y, w, h);
      const lit3d = places[focus.now]; // the object being explained is the brightest
      if (lit3d) accent.position.set(lit3d.x + (pose.x - lit3d.x) * 0.35, 3, lit3d.z + (pose.z - lit3d.z) * 0.35);
      else accent.position.set(here[2], 3.4, here[3] - here[5] * 3.5 + (1 - walk) * 6);
      accent.color.set(washes[here[0]] || here[6]);
      hover();

      bots.forEach((bot, i) => {
        bot.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.03; // barely shifting in their chairs
      });
      arms.forEach((arm, i) => {
        arm.rotation.x = still ? 0 : Math.sin(t * 11 + i * 1.7) * 0.05; // typing
      });
      greeter?.update(dt, camera);
      if (ring) ring.rotation.y = t * 0.6;
      // moving boards: repaint a few times a second, only in the room being visited
      if (!still && Math.floor(t * 8) !== tick) {
        tick = Math.floor(t * 8);
        Object.entries(boards).forEach(([name, [room]]) => room === here[0] && paint(name, t));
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
      // a slow computer keeps the walk smooth and gives up the reflections first, then sharpness
      if (office && pace.frames < 90) {
        pace.frames += 1;
        pace.time += pace.frames > 30 ? dt : 0; // the first frames still compile
        if (pace.frames === 90 && pace.time / 60 > 0.04) {
          if (mirror?.visible) {
            mirror.visible = false;
            Object.assign(pace, { frames: 0, time: 0 });
          } else renderer.setPixelRatio(1);
        }
      }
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
      camera.updateProjectionMatrix();
      tops = roomTops();
      bottom = document.documentElement.scrollHeight;
      still();
    };
    // drag sideways to look around; up and down stays the page scroll
    const onDown = (e) => {
      dragged = false;
      drag = isEmptyArea(e.target) ? { x: e.clientX, y: e.clientY, yaw: look.yaw, pitch: look.pitch } : null;
    };
    const onMove = (e) => {
      if (e.pointerType === 'mouse' && !motion?.matches) {
        lean.toX = (e.clientX / window.innerWidth) * 2 - 1;
        lean.toY = (e.clientY / window.innerHeight) * 2 - 1;
      }
      mouse = e.pointerType === 'mouse' && !drag && isEmptyArea(e.target) ? { x: e.clientX, y: e.clientY } : null;
      if (!drag) {
        still();
        return;
      }
      const dx = (e.clientX - drag.x) / window.innerWidth;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) dragged = true;
      look.yaw = Math.max(-1.3, Math.min(1.3, drag.yaw + dx * 1.8));
      if (e.pointerType === 'mouse') look.pitch = Math.max(-0.35, Math.min(0.35, drag.pitch + ((e.clientY - drag.y) / window.innerHeight) * 0.8));
      still();
    };
    const onUp = () => { drag = null; };
    const onKey = (e) => {
      const move = moves[e.key.toLowerCase()];
      if (!move || !street || motion?.matches || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.key.length > 1 && e.target.closest?.('aside'))) return; // arrows scroll the details
      e.preventDefault();
      keys.add(move);
    };
    const onKeyUp = (e) => keys.delete(moves[e.key.toLowerCase()]);
    const letGo = () => keys.clear();

    // click a thing to read about it, or a room to walk there; the menu is the keyboard route
    const onClick = (e) => {
      if (!office || dragged || !isEmptyArea(e.target)) return;
      aim(e.clientX, e.clientY);
      const hit = ray.intersectObject(office, true).find(({ object }) => !/^(glass|slide|ceiling)/.test(object?.name || ''));
      const id = hit && roomAt(hit.point.x, hit.point.z);
      if (walk < 0.9) {
        if (hit && hit.point.z < 21) document.getElementById('home')?.scrollIntoView();
        return;
      }
      if (!id || covered(hit)) return;
      if (!roam && id !== rooms[Math.round(lastGoal)][0]) {
        document.getElementById(id)?.scrollIntoView();
        return;
      }
      const near = team.findIndex((_, i) => Math.hypot(deskAt(i).x - hit.point.x, deskAt(i).z - hit.point.z) < 1.05);
      const found = pickOf(hit.object?.name)?.pick;
      calls.current.onPick?.(found || (id === 'team' && near >= 0 ? { member: team[near].id } : null));
    };

    const applyTheme = (next) => {
      dark = next;
      sky.intensity = dark ? 0.55 : 0.55;
      sky.color.set(dark ? '#8AB4F8' : '#ffffff');
      sun.intensity = dark ? 0.35 : 1.3;
      sun.color.set(dark ? '#AECBFA' : '#FFF1DC'); // moonlight or late morning
      accent.intensity = dark ? 20 : 3;
      scene.environmentIntensity = dark ? 0.16 : 0.5;
      ceiling?.material.color.set(dark ? '#171A21' : '#E4DED3');
      floor?.material.color.set(dark ? '#77787c' : '#ffffff'); // tints the wood
      skyParts.forEach(([material, [day, night, glow]]) => {
        material.color.set(dark ? '#000000' : day);
        material.emissive.set(dark ? night : day);
        material.emissiveIntensity = dark ? glow : 0.5;
      });
      tintedParts.forEach(([material, base]) => material.color.copy(base).multiplyScalar(dark ? 0.42 : 0.76));
      if (sky3d) {
        drawSky(sky3d.ctx, dark);
        sky3d.texture.needsUpdate = true;
      }
      exhibit?.dim(dark);
      if (mirror) mirror.material.uniforms.strength.value = dark ? 0.5 : 0.26;
      still();
    };
    themeRef.current = applyTheme;

    const surface = createSurface();
    surface.load('/models/office-ao.png', () => still());
    const draco = new DRACOLoader().setDecoderPath('/draco/');
    const loader = new GLTFLoader().setDRACOLoader(draco);
    loader.load(
      '/models/office.glb',
      ({ scene: model }) => {
        if (gone) return;
        office = model;
        model.traverse((o) => {
          if (o.name === 'floor') floor = o;
          if (o.name === 'ring') ring = o;
          if (o.name.startsWith('bot_')) bots.push(o);
          if (o.name.startsWith('arm_')) arms.push(o);
          if (allSpots.has(o.name) && !standing[o.name]) places[o.name] = { x: o.position.x, y: o.position.y, z: o.position.z };
          if (!o.isMesh) return;
          if (phone && o.material.roughnessMap) { // never uploaded, so they cost a phone no graphics memory
            Object.assign(o.material, { normalMap: null, roughnessMap: null, metalnessMap: null, metalness: 0, roughness: o.name === 'floor' ? 0.35 : 0.65 });
          }
          if (/^(thing_|model_|ring)/.test(o.name)) thingParts.push(o);
          const paintName = o.material.name || '';
          if (skies[paintName]) skyParts.push([o.material, skies[paintName]]);
          if (paintName === PANES) lit = o.material;
          if (tinted.test(paintName)) tintedParts.push([o.material, o.material.color.clone()]);
          if (o.name === 'ceiling') {
            // it is flat to zero in the file, so it has no usable normals: unlit, and seen from below
            o.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
            ceiling = o;
          }
          o.castShadow = !/^(floor|ceiling)/.test(o.name) && !isFar(paintName); // or the tower would darken the rooms below
          o.receiveShadow = true;
          if (o.name.startsWith('slide')) doors.push({ door: o, x: o.position.x });
          if (/^(glass|slide)/.test(o.name)) {
            o.material = o.material.clone(); // shared with the rugs otherwise
            o.material.transparent = true;
            o.material.opacity = 0.22;
            o.material.roughness = 0.05;
            o.material.depthWrite = false;
            o.castShadow = false;
          } else surface.apply(o.material, !phone);
          const door = plan.find(([id]) => `door_${id}` === o.name);
          if (door) {
            addScreen(o, (ctx) => drawTitle(ctx, door[1], '', door[6]), 130);
            paint(o.name);
          }
          if (boards[o.name]) addScreen(o, boards[o.name][1], 662, 1024);
          const project = o.name.match(/^screen_p(\d)$/);
          if (project && projects[project[1]]) {
            addScreen(o, (ctx) => drawPlate(ctx, projects[project[1]].title), 217, 1024);
            paint(o.name);
          }
          if (o.name === 'screen_manager') {
            addScreen(o, (ctx) => drawTitle(ctx, 'Vivek Patel', 'Full Stack AI Developer', '#1A73E8'), 226);
          }
          if (o.name === 'screen_welcome') addScreen(o, (ctx) => drawTitle(ctx, 'I am Vivek Patel', 'Full Stack AI Developer', '#4285F4'), 156);
          if (o.name === 'screen_front') addScreen(o, drawFront, 380, 1880);
          if (o.name === 'screen_blog') addScreen(o, (ctx) => drawTitle(ctx, 'My blog', 'Posts on Medium', '#1A73E8'), 274);
          if (o.name === 'screen_tech') addScreen(o, (ctx) => drawTools(ctx, wallTools), 942, 1184);
          if (o.name === 'screen_core') addScreen(o, (ctx) => drawPlate(ctx, 'Your AI product', '#1A73E8', '#FFFFFF'), 640, 640);
          const plate = o.name.match(/^screen_t(\d)$/);
          if (plate) addScreen(o, (ctx) => drawPlate(ctx, trending[plate[1]][0]), 123, 512);
          const flow = o.name.match(/^screen_a(\d)$/);
          if (flow) addScreen(o, (ctx) => drawPlate(ctx, architectures[flow[1]].title), 124, 512);
          const desk = team.find((m) => `screen_n_${m.id}` === o.name);
          if (desk) addScreen(o, (ctx) => drawName(ctx, team.indexOf(desk) + 1, desk.name, desk.role), 320, 1024);
        });
        Object.assign(places, standing);
        scene.add(model);
        const skyCtx = Object.assign(document.createElement('canvas'), { width: 8, height: 512 }).getContext('2d');
        if (skyCtx) {
          const texture = new THREE.CanvasTexture(skyCtx.canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          const geometry = new THREE.SphereGeometry(150, 32, 24);
          const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, toneMapped: false });
          sky3d = { ctx: skyCtx, texture };
          disposables.push(texture, material, geometry);
          scene.add(new THREE.Mesh(geometry, material));
        }
        if (!phone) {
          mirror = new Reflector(new THREE.PlaneGeometry(41, 35), { shader: polish, textureWidth: 1024, textureHeight: 640, multisample: 0 });
          mirror.rotation.x = -Math.PI / 2;
          mirror.position.y = 0.036; // just above the thickest carpet
          mirror.material.transparent = true;
          mirror.material.depthWrite = false;
          scene.add(mirror);
        }
        const start = Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9));
        walker = createWalker(start);
        if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
        applyTheme(dark);
        render(performance.now() / 1000, 0); // draw once while the loader still covers the page
        calls.current.onReady?.();
        // after the office is on screen, so none of it holds the page back
        const arrived = () => {
          if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
          still();
        };
        greeter = createGreeter(loader, guests, { reduced: motion?.matches, onReady: arrived });
        // phones keep the studio light and flat walls, and do without the scan
        if (!phone) {
          exhibit = createExhibit(loader, guests, arrived);
          exhibit.dim(dark);
          surface.loadRelief(still);
          endDaylight = loadDaylight(pmrem, '/textures/day.hdr', (texture) => {
            scene.environment = texture;
            still();
          });
        }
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
      bottom = document.documentElement.scrollHeight;
      still();
    });
    observer?.observe(document.body);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', letGo);
    window.addEventListener('resize', resize);
    window.addEventListener('click', onClick);
    window.addEventListener('scroll', still, { passive: true });
    motion?.addEventListener('change', start);
    resize();
    start();

    return () => {
      gone = true;
      document.body.style.cursor = '';
      mirror?.geometry.dispose();
      mirror?.dispose();
      draco.dispose();
      surface.dispose();
      themeRef.current = null;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', letGo);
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
      endDaylight?.();
      greeter?.dispose();
      exhibit?.dispose();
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

  return (
    <>
      <div ref={mountRef} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-500" />
      <div ref={tipRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-30 max-w-[200px] rounded-full bg-ink px-4 py-2 text-sm font-bold text-ink-text opacity-0 transition-opacity duration-150" />
    </>
  );
};

export default OfficeScene;
