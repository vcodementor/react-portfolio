import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, useGLTF } from '@react-three/drei';
import { cameraAt } from './motion';
import { initialState } from './timeline';
import { createDriver } from './driver';
import { firstQuality, lowerQuality } from './quality';
import People from './People';

const hasWebGL = () => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
};

class Guard extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch(error) {
    console.warn('3D stopped, showing the plain page', error);
    this.props.onFail();
  }

  render() {
    return this.state.broken ? null : this.props.children;
  }
}

function useShadows(scene) {
  useLayoutEffect(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const glass = o.material.transparent;
      o.castShadow = !glass && o.name !== 'ceiling' && o.parent?.name !== 'ceiling';
      o.receiveShadow = !glass;
    });
  }, [scene]);
}

// Handlers for a clickable part; `find` names the scene behind the thing under the pointer.
// The whole page sends its events here, so anything on a panel or the menu is ignored.
const picker = (onPick) => (find) => {
  const target = (e) => (e.nativeEvent.target.closest?.('.panel, .menu') ? null : find(e));
  return {
    onClick: (e) => {
      const id = target(e);
      if (!id || e.delta > 8) return; // moved: a drag, not a click
      e.stopPropagation();
      onPick(id);
    },
    onPointerMove: (e) => {
      const id = target(e);
      if (id) e.stopPropagation();
      document.body.style.cursor = id ? 'pointer' : '';
    },
    onPointerOut: () => { document.body.style.cursor = ''; },
  };
};

function Office({ state, reduced, onDrawn, onPick }) {
  const { scene, nodes } = useGLTF('/models/arrival.glb', '/draco/');
  const people = useGLTF('/models/people.glb', '/draco/');
  const { camera, size } = useThree();
  const doors = useMemo(() => [nodes.door_left, nodes.door_right].map((door) => [door, door.position.x]), [nodes]);
  const frames = useRef(0);
  const pick = useMemo(() => picker(onPick), [onPick]);
  const entrance = ({ point }) => (state.walk < 14 && point.z < 1.6 ? 'reception' : null); // only from outside
  useShadows(scene);
  useShadows(people.scene);

  // keep the subject clear of the text panel, and fit rooms on upright screens
  useLayoutEffect(() => {
    const wide = size.width >= 1024;
    const aspect = size.width / size.height;
    camera.fov = 45 + 25 * Math.max(0, Math.min(1, (1.3 - aspect) / 0.8));
    camera.setViewOffset(size.width, size.height, wide ? 190 : 0, wide ? 0 : size.height * 0.2, size.width, size.height);
  }, [camera, size]);

  useFrame(() => {
    doors.forEach(([door, closed]) => { door.position.x = closed + Math.sign(closed) * 1.9 * state.doors; });
    const { position, target } = cameraAt(state);
    camera.position.set(...position);
    camera.lookAt(...target);
    frames.current += 1;
    if (frames.current === 3) onDrawn(); // shaders are ready and a full picture is on screen
  });

  return (
    <>
      <primitive object={scene} {...pick(entrance)} />
      <People state={state} chair={nodes.client_chair} reduced={reduced} pick={pick} />
    </>
  );
}

export default function World({ onReady, onScene, onFail, onPick }) {
  const [supported] = useState(hasWebGL);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [state] = useState(initialState);
  const [quality, setQuality] = useState(() => firstQuality({ width: window.innerWidth, dpr: window.devicePixelRatio }));
  const holder = useRef(null);
  const driver = useRef(null);
  const calls = useRef({});
  calls.current = { onReady, onScene, onFail, onPick };
  const [choose] = useState(() => (id) => calls.current.onPick(id));

  useEffect(() => {
    if (!supported) {
      calls.current.onFail();
      return undefined;
    }
    let timer;
    const fade = (change) => {
      clearTimeout(timer);
      holder.current.style.opacity = 0;
      timer = setTimeout(() => {
        change();
        holder.current.style.opacity = 1;
      }, 250);
    };
    driver.current = createDriver({
      main: document.querySelector('main'),
      state,
      reduced,
      fade,
      onScene: (id) => calls.current.onScene(id),
    });
    return () => {
      document.body.style.cursor = '';
      clearTimeout(timer);
      driver.current.destroy();
    };
  }, [supported, state, reduced]);

  if (!supported) return null;
  const phone = window.innerWidth < 1024;
  return (
    <div ref={holder} className="world" aria-hidden="true" style={{ opacity: 0 }}>
      <Guard onFail={onFail}>
        <Canvas
          flat
          shadows="percentage"
          eventSource={document.getElementById('root')}
          eventPrefix="client"
          dpr={quality.dpr}
          camera={{ fov: 45, near: 0.1, far: 90 }}
          onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => calls.current.onFail(), { once: true })}
        >
          <color attach="background" args={['#FAFAF7']} />
          <fog attach="fog" args={['#FAFAF7', 22, 60]} />
          <hemisphereLight args={['#FFFFFF', '#E9E4DA', 2.5]} />
          <directionalLight
            position={[-6, 16, 14]}
            intensity={1.5}
            castShadow={quality.shadows}
            shadow-mapSize={phone ? [1024, 1024] : [2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.05}
          >
            <orthographicCamera attach="shadow-camera" args={[-17, 17, 15, -15, 1, 50]} />
          </directionalLight>
          <PerformanceMonitor bounds={() => (phone ? [28, 50] : [50, 58])} onDecline={() => setQuality(lowerQuality)} />
          <Suspense fallback={null}>
            <Office
              state={state}
              reduced={reduced}
              onPick={choose}
              onDrawn={() => {
                holder.current.style.opacity = 1;
                calls.current.onReady(driver.current);
              }}
            />
          </Suspense>
        </Canvas>
      </Guard>
    </div>
  );
}
