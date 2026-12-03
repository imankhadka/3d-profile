import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Sky } from "@react-three/drei";
import * as THREE from "three";
import { profile } from "../data/profile";
import { Bookshelf, Box, Bush, Cylinder, House, Lantern, Mailbox, Rock, Torii, Tree } from "./Models";

const SUN = [30, 40, 20];
const zoneAt = (id) => profile.zones.find((zone) => zone.id === id).position;
const [rideX, rideZ] = zoneAt("riding");

// bumps on the riding track that launch the bike into the air
export const ramps = [
  [rideX + 4.2, rideZ],
  [rideX - 4.2, rideZ],
];

// where the bicycle waits, beside the riding track
export const cycleSpot = [rideX + 2.5, rideZ - 4.6];

// the same "random" numbers on every visit, so the world never changes
function randomGenerator(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// true if (x, z) is near a zone or on a path, to keep grass and trees out of the way
function isBusy(x, z, gap = 0) {
  if (Math.hypot(x, z) < 4 + gap) return true;
  return profile.zones.some(({ position: [zx, zz] }) => {
    if (Math.hypot(x - zx, z - zz) < 6.5 + gap) return true;
    const t = Math.max(0, Math.min(1, (x * zx + z * zz) / (zx * zx + zz * zz)));
    return Math.hypot(x - zx * t, z - zz * t) < 1.6 + gap;
  });
}

// A floating name tag
function Label({ position, color, children }) {
  return (
    <Html position={position} center zIndexRange={[5, 0]}>
      <div className="pointer-events-none whitespace-nowrap rounded-lg border-2 border-white px-2 py-0.5 text-sm font-bold text-white shadow-lg" style={{ background: color }}>
        {children}
      </div>
    </Html>
  );
}

// ---------- sky, light and land (used by every level) ----------

function Ground() {
  const geometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(400, 400, 160, 160);
    const position = plane.attributes.position;
    const color = new THREE.Color();
    const colors = [];
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const n = Math.sin(x * 0.15) * Math.cos(y * 0.13) + Math.sin(x * 0.05 + y * 0.07);
      color.setHSL(0.27 + n * 0.015, 0.45, 0.38 + n * 0.04);
      colors.push(color.r, color.g, color.b);
    }
    plane.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return plane;
  }, []);
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}

function Mountains() {
  const peaks = useMemo(() => {
    const rand = randomGenerator(42);
    return Array.from({ length: 28 }, (_, i) => {
      const angle = (i / 28) * Math.PI * 2 + rand() * 0.2;
      const distance = 110 + rand() * 40;
      return { x: Math.cos(angle) * distance, z: Math.sin(angle) * distance, height: 18 + rand() * 28, radius: 18 + rand() * 14 };
    });
  }, []);
  return peaks.map((m, i) => (
    <group key={i} position={[m.x, 0, m.z]}>
      <mesh position={[0, m.height / 2, 0]}>
        <coneGeometry args={[m.radius, m.height, 6]} />
        <meshStandardMaterial color="#6f8597" flatShading fog={false} />
      </mesh>
      {m.height > 32 && (
        <mesh position={[0, m.height * 0.89, 0]}>
          <coneGeometry args={[m.radius * 0.23, m.height * 0.22, 6]} />
          <meshStandardMaterial color="#f8fafc" flatShading fog={false} />
        </mesh>
      )}
    </group>
  ));
}

function Clouds() {
  const group = useRef();
  const clouds = useMemo(() => {
    const rand = randomGenerator(11);
    return Array.from({ length: 14 }, () => ({ x: (rand() - 0.5) * 260, y: 28 + rand() * 18, z: -30 - rand() * 150, scale: 2 + rand() * 3 }));
  }, []);
  useFrame((_, delta) => {
    for (const cloud of group.current.children) {
      cloud.position.x += delta * 1.5;
      if (cloud.position.x > 130) cloud.position.x = -130;
    }
  });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.scale}>
          {[[0, 0, 0, 1.2], [1.2, -0.2, 0.2, 0.9], [-1.1, -0.25, 0, 0.85], [0.4, 0.5, -0.2, 0.8], [-0.4, 0.35, 0.3, 0.75]].map(([x, y, z, r]) => (
            <mesh key={x} position={[x, y, z]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshLambertMaterial color="white" flatShading fog={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function Scenery() {
  return (
    <>
      <Sky sunPosition={SUN} turbidity={5} rayleigh={1.2} mieCoefficient={0.004} mieDirectionalG={0.85} />
      <fog attach="fog" args={["#cfe0ea", 35, 120]} />
      <hemisphereLight args={["#cfe9ff", "#4d6b2f", 1.1]} />
      <directionalLight
        position={SUN}
        intensity={2.4}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <Ground />
      <Mountains />
      <Clouds />
    </>
  );
}

// ---------- the open world ----------

// thousands of grass blades and flowers, drawn in one go
function Meadow() {
  const grass = useRef();
  const flowers = useRef();
  const GRASS = 6000;
  const FLOWERS = 400;

  useLayoutEffect(() => {
    const rand = randomGenerator(7);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const place = (mesh, count, spread, y, paint) => {
      for (let i = 0; i < count; i++) {
        let x, z;
        do {
          x = (rand() - 0.5) * spread;
          z = (rand() - 0.5) * spread;
        } while (isBusy(x, z));
        dummy.position.set(x, y, z);
        dummy.rotation.set((rand() - 0.5) * 0.4, rand() * 6, (rand() - 0.5) * 0.4);
        dummy.scale.setScalar(0.6 + rand() * 0.9);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, paint(color));
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    };
    place(grass.current, GRASS, 80, 0.15, (c) => c.setHSL(0.24 + rand() * 0.07, 0.55, 0.26 + rand() * 0.14));
    const petals = ["#facc15", "#ffffff", "#f472b6", "#a78bfa", "#fb923c"];
    place(flowers.current, FLOWERS, 44, 0.25, (c) => c.set(petals[Math.floor(rand() * petals.length)]));
  }, []);

  return (
    <>
      <instancedMesh ref={grass} args={[null, null, GRASS]} receiveShadow frustumCulled={false}>
        <coneGeometry args={[0.06, 0.45, 3]} />
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[null, null, FLOWERS]} frustumCulled={false}>
        <icosahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </>
  );
}

function Fence() {
  const posts = [];
  for (let i = -23; i <= 23; i += 2) posts.push([i, -23], [i, 23], [-23, i], [23, i]);
  return (
    <>
      {posts.map(([x, z], i) => (
        <Box key={i} size={[0.2, 1.1, 0.2]} color="#8b5a2b" position={[x, 0.55, z]} />
      ))}
      {[-23, 23].map((v) =>
        [0.45, 0.85].map((y) => (
          <group key={`${v},${y}`}>
            <Box size={[46, 0.12, 0.08]} color="#a0693a" position={[0, y, v]} />
            <Box size={[0.08, 0.12, 46]} color="#a0693a" position={[v, y, 0]} />
          </group>
        ))
      )}
    </>
  );
}

function Nature() {
  const { trees, rocks, bushes } = useMemo(() => {
    const rand = randomGenerator(3);
    const spot = (spread, gap) => {
      let x, z;
      do {
        x = (rand() - 0.5) * spread;
        z = (rand() - 0.5) * spread;
      } while (isBusy(x, z, gap));
      return [x, z];
    };
    const trees = [];
    // a forest outside the fence (none right behind the camera)
    while (trees.length < 80) {
      const angle = rand() * Math.PI * 2;
      const distance = 26 + rand() * 28;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      if (z < 24 || Math.abs(x) > 35) trees.push([x, z]);
    }
    // a few trees inside, away from paths
    for (let i = 0; i < 12; i++) trees.push(spot(42, 1.5));
    return {
      trees: trees.map(([x, z]) => ({
        x,
        z,
        scale: 0.8 + rand() * 0.7,
        kind: rand() < 0.4 ? "pine" : "round",
        color: ["#3f8f3a", "#4c9a3c", "#2f7a34"][Math.floor(rand() * 3)],
      })),
      rocks: Array.from({ length: 30 }, () => [...spot(60, 1), 0.4 + rand() * 1.2]),
      bushes: Array.from({ length: 24 }, () => [...spot(44, 0.5), 0.7 + rand() * 0.6]),
    };
  }, []);

  return (
    <>
      {trees.map((t, i) => (
        <Tree key={i} position={[t.x, 0, t.z]} scale={t.scale} kind={t.kind} color={t.color} />
      ))}
      {rocks.map(([x, z, s], i) => (
        <Rock key={i} position={[x, 0.1, z]} scale={s} />
      ))}
      {bushes.map(([x, z, s], i) => (
        <Bush key={i} position={[x, 0, z]} scale={s} />
      ))}
    </>
  );
}

// dirt paths from the middle to every zone
function Paths() {
  const dirt = <meshStandardMaterial color="#c9a876" roughness={1} />;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.025, 0]} receiveShadow>
        <circleGeometry args={[3.5, 32]} />
        {dirt}
      </mesh>
      {profile.zones.map(({ id, position: [x, z] }) => (
        <mesh key={id} position={[x / 2, 0.01, z / 2]} rotation-y={Math.atan2(x, z)} receiveShadow>
          <boxGeometry args={[2, 0.02, Math.hypot(x, z)]} />
          {dirt}
        </mesh>
      ))}
    </>
  );
}

// ---------- the zones ----------

function AboutSign() {
  return (
    <group position={[0, 0, -1.5]}>
      {[-1.6, 1.6].map((x) => (
        <Cylinder key={x} top={0.12} bottom={0.14} height={2.6} color="#6b4423" position={[x, 1.3, 0]} />
      ))}
      <Box size={[3.8, 1.7, 0.18]} color="#c08040" position={[0, 2, 0]} />
      <Box size={[4.1, 0.15, 0.4]} color="#7c4a1e" position={[0, 2.95, 0]} />
      <Label position={[0, 2, 0.2]} color="#78350f">
        {profile.name} · {profile.title}
      </Label>
      <Bush position={[-2.4, 0, 0.4]} />
      <Bush position={[2.4, 0, 0.4]} color="#4a9a3c" />
    </group>
  );
}

// walk in to go to the big stadium
function StadiumEntrance() {
  return (
    <group>
      <mesh position={[0, 1.4, 0]} scale={[1, 1, 0.75]} castShadow receiveShadow>
        <cylinderGeometry args={[4, 4.3, 2.8, 24, 1, true]} />
        <meshStandardMaterial color="#cbd5e1" side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]} scale={[1, 0.75, 1]}>
        <circleGeometry args={[4, 24]} />
        <meshStandardMaterial color="#2f9e44" />
      </mesh>
      <Box size={[1.6, 2, 0.5]} color="#1e293b" position={[0, 1, 3.1]} />
      {[[-3.4, -2.4], [3.4, -2.4], [-3.4, 2.4], [3.4, 2.4]].map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]}>
          <Cylinder top={0.08} bottom={0.12} height={5} color="#9ca3af" position={[0, 2.5, 0]} />
          <mesh position={[0, 5.1, 0]}>
            <boxGeometry args={[0.9, 0.5, 0.2]} />
            <meshStandardMaterial color="white" emissive="white" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AnimeCorner() {
  return (
    <group>
      <group position={[0, 0, -2.5]}>
        <Bookshelf />
      </group>
      {[
        [-3.2, "#ec4899", "アニメ"],
        [3.2, "#8b5cf6", "マンガ"],
      ].map(([x, color, word]) => (
        <group key={word} position={[x, 0, -1.8]}>
          <Box size={[0.15, 1.2, 0.15]} color="#374151" position={[0, 0.6, 0]} />
          <Box size={[1.4, 1.8, 0.12]} color={color} rough={0.4} position={[0, 2, 0]} />
          <Label position={[0, 2, 0.15]} color="#111827">{word}</Label>
        </group>
      ))}
      <Torii position={[0, 0, 2.2]} />
      <Lantern position={[-2.4, 0, 2.2]} />
      <Lantern position={[2.4, 0, 2.2]} />
      <Tree position={[-4.6, 0, 0]} color="#f9a8d4" scale={0.9} />
      <Tree position={[4.6, 0, 0]} color="#fbcfe8" scale={0.9} />
    </group>
  );
}

function DirtTrack() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]} scale={[1, 0.75, 1]} receiveShadow>
        <ringGeometry args={[3.2, 5.2, 48]} />
        <meshStandardMaterial color="#9a6b3f" roughness={1} />
      </mesh>
      {ramps.map(([x, z]) => (
        <mesh key={x} position={[x - rideX, -0.75, z - rideZ]} rotation-z={Math.PI / 2} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 2, 20]} />
          <meshStandardMaterial color="#a0703c" />
        </mesh>
      ))}
      {[-1.5, 1.5].map((x) =>
        [0.12, 0.36, 0.6].map((y) => (
          <mesh key={`${x},${y}`} position={[x, y, 0]} rotation-x={Math.PI / 2} castShadow>
            <torusGeometry args={[0.35, 0.13, 8, 16]} />
            <meshStandardMaterial color="#1f1f1f" roughness={0.95} />
          </mesh>
        ))
      )}
      {/* chequered flag */}
      <Cylinder top={0.04} bottom={0.04} height={2.6} color="#d1d5db" position={[0, 1.3, -1.5]} />
      {Array.from({ length: 12 }, (_, i) => (
        <Box key={i} size={[0.25, 0.25, 0.02]} color={(i + Math.floor(i / 4)) % 2 ? "#111827" : "#ffffff"} position={[0.15 + (i % 4) * 0.25, 2.4 - Math.floor(i / 4) * 0.25, -1.5]} />
      ))}
    </group>
  );
}

function ContactCorner() {
  return (
    <group>
      <House position={[0, 0, -2.5]} />
      <Mailbox position={[2.5, 0, 1]} />
      <Bush position={[-2.6, 0, -0.6]} />
    </group>
  );
}

const decorations = {
  about: <AboutSign />,
  football: <StadiumEntrance />,
  anime: <AnimeCorner />,
  riding: <DirtTrack />,
  contact: <ContactCorner />,
};

export default function World() {
  return (
    <>
      <Meadow />
      <Fence />
      <Nature />
      <Paths />
      {profile.zones.map((zone) => (
        <group key={zone.id} position={[zone.position[0], 0, zone.position[1]]}>
          {decorations[zone.id]}
          <Label position={[0, 5, 0]} color={zone.color}>{zone.label}</Label>
        </group>
      ))}
    </>
  );
}
