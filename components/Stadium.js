// Level 2: a stadium with a crowd, where you can play soccer.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { profile } from "../data/profile";
import { Box, Cylinder } from "./Models";
import Ball from "./Ball";

const HALF_X = 14; // half the pitch length
const HALF_Z = 9; // half the pitch width
const GOAL_HALF = 2.5; // half the goal width
const GOAL_HEIGHT = 2.2;
const GOAL_DEPTH = 1.5;
const ROWS = 5; // rows of seats in each stand
const CHEER_TIME = 5000; // how long the crowd celebrates, in milliseconds

// where each stand is and which way it faces
const stands = [
  { x: 0, z: -(HALF_Z + 3), angle: 0, length: 34 },
  { x: -(HALF_X + 4.5), z: 0, angle: Math.PI / 2, length: 20 },
  { x: HALF_X + 4.5, z: 0, angle: -Math.PI / 2, length: 20 },
];

function Line({ w, d, x = 0, z = 0 }) {
  return <Box size={[w, 0.01, d]} color="white" position={[x, 0.045, z]} castShadow={false} />;
}

function Pitch() {
  const stripes = 14;
  const width = (HALF_X * 2 + 4) / stripes;
  return (
    <>
      {Array.from({ length: stripes }, (_, i) => (
        <Box key={i} size={[width, 0.04, HALF_Z * 2 + 4]} color={i % 2 ? "#2f9e44" : "#37b24d"} position={[-HALF_X - 2 + width * (i + 0.5), 0.02, 0]} castShadow={false} />
      ))}
      <Line w={HALF_X * 2 + 0.15} d={0.15} z={-HALF_Z} />
      <Line w={HALF_X * 2 + 0.15} d={0.15} z={HALF_Z} />
      {[-HALF_X, 0, HALF_X].map((x) => (
        <Line key={x} w={0.15} d={HALF_Z * 2} x={x} />
      ))}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Line w={0.15} d={10} x={side * (HALF_X - 4)} />
          <Line w={4} d={0.15} x={side * (HALF_X - 2)} z={-5} />
          <Line w={4} d={0.15} x={side * (HALF_X - 2)} z={5} />
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <ringGeometry args={[2.4, 2.55, 48]} />
        <meshStandardMaterial color="white" />
      </mesh>
    </>
  );
}

function Goal({ side }) {
  const x = side * HALF_X;
  const back = side * (HALF_X + GOAL_DEPTH);
  const net = <meshBasicMaterial color="white" wireframe transparent opacity={0.5} side={THREE.DoubleSide} />;
  return (
    <group>
      {[-GOAL_HALF, GOAL_HALF].map((z) => (
        <Cylinder key={z} top={0.08} bottom={0.08} height={GOAL_HEIGHT} color="white" position={[x, GOAL_HEIGHT / 2, z]} />
      ))}
      <Cylinder top={0.08} bottom={0.08} height={GOAL_HALF * 2} color="white" position={[x, GOAL_HEIGHT, 0]} rotation-x={Math.PI / 2} />
      <mesh position={[back, GOAL_HEIGHT / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[GOAL_HALF * 2, GOAL_HEIGHT, 12, 6]} />
        {net}
      </mesh>
      <mesh position={[(x + back) / 2, GOAL_HEIGHT, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[GOAL_DEPTH, GOAL_HALF * 2, 4, 12]} />
        {net}
      </mesh>
      {[-GOAL_HALF, GOAL_HALF].map((z) => (
        <mesh key={z} position={[(x + back) / 2, GOAL_HEIGHT / 2, z]}>
          <planeGeometry args={[GOAL_DEPTH, GOAL_HEIGHT, 4, 6]} />
          {net}
        </mesh>
      ))}
    </group>
  );
}

function Stand({ x, z, angle, length }) {
  const roofHeight = ROWS * 0.55 + 3;
  return (
    <group position={[x, 0, z]} rotation-y={angle}>
      {Array.from({ length: ROWS }, (_, r) => (
        <Box key={r} size={[length, (r + 1) * 0.55, 1]} color={r % 2 ? "#94a3b8" : "#a5b4c4"} position={[0, ((r + 1) * 0.55) / 2, -r]} />
      ))}
      <Box size={[length, 0.25, ROWS + 1]} color="#1e3a8a" position={[0, roofHeight, -ROWS / 2 + 0.5]} />
      {[-1, 1].map((s) => (
        <Cylinder key={s} top={0.12} bottom={0.12} height={roofHeight} color="#64748b" position={[s * (length / 2 - 0.3), roofHeight / 2, -ROWS + 0.5]} />
      ))}
    </group>
  );
}

// hundreds of fans, drawn in one go. They jump when you score.
function Crowd({ goalTime }) {
  const bodies = useRef();
  const heads = useRef();
  const arms = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const people = useMemo(() => {
    const list = [];
    for (const s of stands) {
      const seats = Math.floor(s.length / 0.8) - 1;
      for (let r = 0; r < ROWS; r++) {
        for (let i = 0; i < seats; i++) {
          if (Math.random() < 0.12) continue; // a few empty seats
          const lx = -s.length / 2 + 0.6 + i * 0.8;
          const lz = -r;
          list.push({
            x: s.x + lx * Math.cos(s.angle) + lz * Math.sin(s.angle),
            y: (r + 1) * 0.55,
            z: s.z - lx * Math.sin(s.angle) + lz * Math.cos(s.angle),
            angle: s.angle,
            phase: Math.random() * 6,
          });
        }
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    const shirts = ["#ef4444", "#ffffff", "#3b82f6", "#facc15", "#ef4444", "#1e293b"];
    const skins = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];
    people.forEach((_, i) => {
      const shirt = color.set(shirts[i % shirts.length]);
      bodies.current.setColorAt(i, shirt);
      arms.current.setColorAt(i, shirt);
      heads.current.setColorAt(i, color.set(skins[(i * 7) % skins.length]));
    });
    for (const mesh of [bodies, heads, arms]) mesh.current.instanceColor.needsUpdate = true;
  }, [people]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const party = goalTime && performance.now() - goalTime < CHEER_TIME;
    people.forEach((p, i) => {
      const hop = party ? Math.abs(Math.sin(t * 9 + p.phase)) * 0.6 : Math.max(0, Math.sin(t * 2 + p.phase)) * 0.04;
      dummy.position.set(p.x, p.y + 0.3 + hop, p.z);
      dummy.rotation.set(0, p.angle, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bodies.current.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.47;
      dummy.updateMatrix();
      heads.current.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.35;
      dummy.scale.setScalar(party ? 1 : 0); // arms up only when cheering
      dummy.updateMatrix();
      arms.current.setMatrixAt(i, dummy.matrix);
    });
    for (const mesh of [bodies, heads, arms]) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={bodies} args={[null, null, people.length]} castShadow frustumCulled={false}>
        <boxGeometry args={[0.45, 0.6, 0.3]} />
        <meshStandardMaterial />
      </instancedMesh>
      <instancedMesh ref={heads} args={[null, null, people.length]} frustumCulled={false}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial />
      </instancedMesh>
      <instancedMesh ref={arms} args={[null, null, people.length]} frustumCulled={false}>
        <boxGeometry args={[0.55, 0.35, 0.1]} />
        <meshStandardMaterial />
      </instancedMesh>
    </>
  );
}

// paper confetti that rains down after a goal
function Confetti({ goalTime }) {
  const COUNT = 400;
  const mesh = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bits = useMemo(() => Array.from({ length: COUNT }, () => ({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, spin: 2 + Math.random() * 8 })), []);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    const colors = ["#ef4444", "#facc15", "#3b82f6", "#22c55e", "#ec4899", "#ffffff"];
    for (let i = 0; i < COUNT; i++) mesh.current.setColorAt(i, color.set(colors[i % colors.length]));
    mesh.current.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    if (!goalTime) return;
    for (const b of bits) {
      b.x = (Math.random() - 0.5) * HALF_X * 2;
      b.y = 8 + Math.random() * 8;
      b.z = (Math.random() - 0.5) * HALF_Z * 2;
      b.vx = (Math.random() - 0.5) * 2;
      b.vz = (Math.random() - 0.5) * 2;
      b.vy = -1.5 - Math.random() * 1.5;
    }
  }, [goalTime, bits]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    bits.forEach((b, i) => {
      if (b.y > -1) {
        b.x += b.vx * dt + Math.sin(t * 3 + b.spin) * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
      }
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(t * b.spin, t * b.spin * 0.7, 0);
      dummy.scale.setScalar(b.y > 0 ? 1 : 0);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, COUNT]} frustumCulled={false}>
      <planeGeometry args={[0.18, 0.12]} />
      <meshStandardMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

function Floodlight({ x, z }) {
  return (
    <group position={[x, 0, z]} rotation-y={Math.atan2(-x, -z)}>
      <Cylinder top={0.15} bottom={0.25} height={12} color="#9ca3af" position={[0, 6, 0]} />
      <Box size={[2.4, 1.4, 0.3]} color="#374151" position={[0, 12.2, 0.2]} rotation-x={0.4} />
      <mesh position={[0, 12.25, 0.37]} rotation-x={0.4}>
        <planeGeometry args={[2.1, 1.1]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function AdBoards() {
  const colors = ["#1d4ed8", "#dc2626", "#16a34a", "#f59e0b"];
  const boards = [];
  for (let i = 0; i < 7; i++) boards.push({ position: [-12 + i * 4, 0.45, -(HALF_Z + 1.3)], angle: 0 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) boards.push({ position: [side * (HALF_X + 2.5), 0.45, -6 + i * 4], angle: Math.PI / 2 });
  }
  return boards.map((b, i) => <Box key={i} size={[3.8, 0.8, 0.12]} color={colors[i % 4]} rough={0.4} position={b.position} rotation-y={b.angle} />);
}

function Scoreboard({ goals }) {
  return (
    <group position={[0, 0, -(HALF_Z + 9)]}>
      {[-2.8, 2.8].map((x) => (
        <Cylinder key={x} top={0.2} bottom={0.2} height={8} color="#475569" position={[x, 4, 0]} />
      ))}
      <Box size={[6.5, 3, 0.4]} color="#0f172a" position={[0, 8.5, 0]} />
      <Html position={[0, 8.5, 0.3]} center distanceFactor={22} zIndexRange={[5, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-black px-6 py-2 text-center font-mono font-black text-white">
          <p className="text-yellow-400">{profile.teamName}</p>
          <p className="text-5xl">{goals}</p>
        </div>
      </Html>
    </group>
  );
}

export default function Stadium({ goals, goalTime, onGoal }) {
  return (
    <>
      <Pitch />
      <Goal side={-1} />
      <Goal side={1} />
      {stands.map((s, i) => (
        <Stand key={i} {...s} />
      ))}
      <Crowd goalTime={goalTime} />
      <Confetti goalTime={goalTime} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => (
        <Floodlight key={`${a},${b}`} x={a * (HALF_X + 6)} z={b * (HALF_Z + 5)} />
      ))}
      <AdBoards />
      <Scoreboard goals={goals} />
      <Ball halfX={HALF_X} halfZ={HALF_Z} goalHalf={GOAL_HALF} goalHeight={GOAL_HEIGHT} goalDepth={GOAL_DEPTH} onGoal={onGoal} />
    </>
  );
}
