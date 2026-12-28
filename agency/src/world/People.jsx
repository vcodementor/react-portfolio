import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import layout from './layout.json';
import { gait, headingAt, pointAt, stepClient } from './motion';

const { robot: robotPlace, manager: managerPlace, stops } = layout;
const HIP = 0.8; // standing hip height in the model
const SEATED = 0.43;
const clamp = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, k) => a + (b - a) * k;

// walking pose blended toward a seated one
function pose(nodes, who, g, sit) {
  const set = (joint, x) => { nodes[`${who}_${joint}`].rotation.x = x; };
  nodes[`${who}_body`].position.y = mix(HIP + g.bob, SEATED, sit);
  set('hip_L', mix(g.hipL, -Math.PI / 2, sit));
  set('hip_R', mix(g.hipR, -Math.PI / 2, sit));
  set('knee_L', mix(g.kneeL, Math.PI / 2, sit));
  set('knee_R', mix(g.kneeR, Math.PI / 2, sit));
  set('shoulder_L', mix(g.shoulderL, -0.5, sit));
  set('shoulder_R', mix(g.shoulderR, -0.5, sit));
  set('elbow_L', mix(-0.2, -0.8, sit));
  set('elbow_R', mix(-0.2, -0.8, sit));
}

export default function People({ state, chair, reduced, pick }) {
  const { scene, nodes } = useGLTF('/models/people.glb', '/draco/');
  const walker = useRef({ walk: state.walk, heading: headingAt(state.walk), phase: 0, amount: 0 });
  const chairHome = useRef(chair.position.z);

  useFrame(({ clock }, dt) => {
    const t = reduced ? 0 : clock.elapsedTime;
    const me = reduced
      ? { walk: state.walk, heading: headingAt(state.walk), phase: 0, amount: 0 }
      : stepClient(walker.current, state.walk, Math.min(dt, 0.1));
    walker.current = me;

    const at = pointAt(me.walk);
    nodes.client.position.set(at.x, 0, at.z);
    nodes.client.rotation.y = me.heading;
    // first the chair rolls in, then the client sits
    chair.position.z = chairHome.current - 1.5 * (1 - clamp(state.sit * 2));
    pose(nodes, 'client', gait(me.phase, me.amount), clamp(state.sit * 2 - 1));
    nodes.client_head.rotation.x = Math.sin(t * 1.3) * 0.02;

    const up = state.greet;
    nodes.manager.position.set(managerPlace.at[0] - 0.35 * up, 0, managerPlace.at[1]);
    nodes.manager.rotation.y = managerPlace.heading;
    pose(nodes, 'manager', gait(0, 0), 1 - up);
    nodes.manager_shoulder_R.rotation.z = -2.3 * up;
    nodes.manager_elbow_R.rotation.z = up * (-0.35 + Math.sin(t * 6) * 0.25);
    nodes.manager_head.rotation.x = Math.sin(t * 1.1) * 0.02;

    const [rx, rz] = robotPlace.at;
    nodes.robot.position.set(rx, 0.25 + Math.sin(t * 2) * 0.01, rz); // on a step behind the desk
    nodes.robot.rotation.y = robotPlace.heading;
    nodes.robot_head.rotation.y = Math.max(-0.9, Math.min(0.9, Math.atan2(at.x - rx, at.z - rz)));
    const near = clamp(1 - Math.abs(me.walk - stops.reception) / 5);
    nodes.robot_arm_R.rotation.z = -near * (2.4 + Math.sin(t * 6) * 0.25);
  });

  const who = ({ object }) => {
    for (let o = object; o; o = o.parent) {
      if (o.name === 'robot') return 'reception'; // parts are nested inside the person
      if (o.name === 'manager') return 'manager';
    }
    return null;
  };
  return <primitive object={scene} {...pick(who)} />;
}
