// Low-poly 3D models made from simple shapes, so nothing needs downloading.
// Change the colours and sizes freely.
import { Component, Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { play } from "./sound";

// ---------- basic shapes ----------

export function Box({ size, color, rough = 0.8, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  );
}

export function Sphere({ radius, color, rough = 0.7, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <sphereGeometry args={[radius, 20, 14]} />
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  );
}

export function Cylinder({ top, bottom, height, color, segments = 12, metal = 0, rough = 0.8, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={[top, bottom, height, segments]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

function Capsule({ radius, length, color, ...props }) {
  return (
    <mesh castShadow {...props}>
      <capsuleGeometry args={[radius, length, 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

// ---------- your own .glb models (see README) ----------

function Glb({ path }) {
  const { scene } = useGLTF(path);
  const copy = useMemo(() => scene.clone(), [scene]);
  return <primitive object={copy} />;
}

// If a .glb file is missing or broken, keep showing the built-in model.
class Fallback extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Model({ path, children }) {
  if (!path) return children;
  return (
    <Fallback fallback={children}>
      <Suspense fallback={children}>
        <Glb path={path} />
      </Suspense>
    </Fallback>
  );
}

// ---------- the player ----------

// parts: an object that collects the arms and legs so Player.js can animate them
export function Character({ angry = false, parts = {} }) {
  const skin = angry ? "#e88080" : "#f1c27d";
  const keep = (name) => (el) => {
    if (el) parts[name] = el;
  };
  return (
    <group>
      {/* legs swing from the hips */}
      {[["legA", 0.15], ["legB", -0.15]].map(([name, x]) => (
        <group key={name} ref={keep(name)} position={[x, 0.85, 0]}>
          <Capsule radius={0.11} length={0.5} color="#1e3a8a" position={[0, -0.38, 0]} />
          <Box size={[0.2, 0.14, 0.34]} color="#f8fafc" position={[0, -0.8, 0.05]} />
        </group>
      ))}
      <Cylinder top={0.27} bottom={0.29} height={0.3} color="#1f2937" position={[0, 0.92, 0]} />
      <Capsule radius={0.27} length={0.35} color="#ef4444" position={[0, 1.3, 0]} />
      <Box size={[0.3, 0.06, 0.02]} color="#ffffff" position={[0, 1.42, 0.275]} />

      {/* arms swing from the shoulders */}
      {[["armA", 0.36], ["armB", -0.36]].map(([name, x]) => (
        <group key={name} ref={keep(name)} position={[x, 1.6, 0]}>
          <Capsule radius={0.09} length={0.2} color="#ef4444" position={[0, -0.12, 0]} />
          <Capsule radius={0.075} length={0.35} color={skin} position={[0, -0.42, 0]} />
          <Sphere radius={0.09} color={skin} position={[0, -0.68, 0]} />
        </group>
      ))}

      <Cylinder top={0.09} bottom={0.1} height={0.18} color={skin} position={[0, 1.78, 0]} />
      <group position={[0, 2.05, 0]}>
        <Sphere radius={0.27} color={skin} />
        <mesh position={[0, 0.03, -0.02]} rotation-x={-0.35} castShadow>
          <sphereGeometry args={[0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          <meshStandardMaterial color="#1c1917" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
        {[0.1, -0.1].map((x) => (
          <Sphere key={x} radius={0.04} color="#111827" position={[x, 0.02, 0.245]} />
        ))}
        {[[0.1, 1], [-0.1, -1]].map(([x, side]) => (
          <Box key={x} size={[0.12, 0.03, 0.03]} color="#1c1917" position={[x, 0.11, 0.25]} rotation-z={angry ? side * 0.45 : 0} />
        ))}
        <Box size={[angry ? 0.1 : 0.12, 0.03, 0.03]} color={angry ? "#7f1d1d" : "#9a3412"} position={[0, -0.12, 0.245]} />
        {[0.27, -0.27].map((x) => (
          <Sphere key={x} radius={0.06} color={skin} position={[x, 0, 0]} />
        ))}
      </group>
    </group>
  );
}

// ---------- the dirt bike ----------

function Wheel({ x, index, wheels }) {
  return (
    <group position={[x, 0.42, 0]} ref={(el) => { if (el && wheels) wheels[index] = el; }}>
      <mesh castShadow>
        <torusGeometry args={[0.31, 0.11, 10, 28]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
      </mesh>
      <Cylinder top={0.07} bottom={0.07} height={0.2} color="#9ca3af" metal={0.8} rough={0.3} rotation-x={Math.PI / 2} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={i} size={[0.02, 0.58, 0.02]} color="#d1d5db" rotation-z={(i * Math.PI) / 6} />
      ))}
    </group>
  );
}

// A motocross bike facing the +x direction.
// wheels: an array that collects the wheels so they can spin.
export function DirtBike({ wheels }) {
  const orange = "#f97316";
  const chrome = { metal: 0.8, rough: 0.3 };
  return (
    <group>
      <Wheel x={-0.8} index={0} wheels={wheels} />
      <Wheel x={0.8} index={1} wheels={wheels} />
      <Box size={[0.5, 0.35, 0.28]} color="#374151" position={[0, 0.58, 0]} />
      <Cylinder top={0.05} bottom={0.05} height={0.85} color="#c0c4cc" {...chrome} position={[-0.4, 0.5, 0.05]} rotation-z={-1.4} />
      <Box size={[0.6, 0.3, 0.42]} color={orange} rough={0.4} position={[0.22, 1, 0]} />
      <Box size={[0.9, 0.12, 0.3]} color="#111827" position={[-0.38, 1.08, 0]} />
      <Box size={[0.75, 0.07, 0.26]} color={orange} rough={0.4} position={[-0.95, 1.05, 0]} rotation-z={-0.25} />
      <Box size={[0.55, 0.06, 0.2]} color={orange} rough={0.4} position={[0.85, 0.92, 0]} rotation-z={0.15} />
      {[-0.11, 0.11].map((z) => (
        <Cylinder key={z} top={0.04} bottom={0.045} height={0.85} color="#d1d5db" {...chrome} position={[0.68, 0.8, z]} rotation-z={0.35} />
      ))}
      <Cylinder top={0.03} bottom={0.03} height={0.8} color="#111827" position={[0.55, 1.22, 0]} rotation-x={Math.PI / 2} />
      <Box size={[0.05, 0.28, 0.32]} color="#f8fafc" position={[0.78, 1.08, 0]} rotation-z={0.35} />
      <Cylinder top={0.065} bottom={0.05} height={0.75} color="#9ca3af" {...chrome} position={[-0.55, 0.85, -0.2]} rotation-z={1.3} />
      <Cylinder top={0.04} bottom={0.04} height={0.45} color="#facc15" position={[-0.25, 0.85, 0]} rotation-z={0.6} />
    </group>
  );
}

// ---------- the bicycle ----------

function Tube({ length, ...props }) {
  return <Cylinder top={0.035} bottom={0.035} height={length} color="#0ea5e9" metal={0.4} rough={0.4} segments={8} {...props} />;
}

// A bicycle facing the +x direction.
// wheels: collects the wheels so they can spin. pedals: collects the pedals so they can turn.
export function Bicycle({ wheels, pedals }) {
  return (
    <group>
      {[-0.6, 0.6].map((x, index) => (
        <group key={x} position={[x, 0.42, 0]} ref={(el) => { if (el && wheels) wheels[index] = el; }}>
          <mesh castShadow>
            <torusGeometry args={[0.37, 0.045, 8, 32]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Box key={i} size={[0.012, 0.72, 0.012]} color="#d1d5db" rotation-z={(i * Math.PI) / 8} />
          ))}
        </group>
      ))}
      <Tube length={0.67} position={[0.225, 0.7, 0]} rotation-z={-0.73} />
      <Tube length={0.57} position={[-0.075, 0.72, 0]} rotation-z={0.27} />
      <Tube length={0.57} position={[0.165, 0.96, 0]} rotation-z={Math.PI / 2} />
      {[-0.06, 0.06].map((z) => (
        <group key={z}>
          <Tube length={0.6} position={[-0.3, 0.43, z]} rotation-z={Math.PI / 2} />
          <Tube length={0.72} position={[-0.36, 0.68, z]} rotation-z={-0.74} />
          <Tube length={0.6} position={[0.525, 0.71, z]} rotation-z={0.25} />
        </group>
      ))}
      <Tube length={0.25} position={[0.43, 1.07, 0]} />
      <Cylinder top={0.025} bottom={0.025} height={0.6} color="#111827" position={[0.42, 1.18, 0]} rotation-x={Math.PI / 2} />
      <Box size={[0.3, 0.07, 0.15]} color="#111827" position={[-0.17, 1.05, 0]} />
      <group position={[0, 0.45, 0]} ref={(el) => { if (el && pedals) pedals.crank = el; }}>
        <mesh>
          <torusGeometry args={[0.1, 0.02, 6, 16]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
        </mesh>
        {[1, -1].map((s) => (
          <group key={s}>
            <Box size={[0.03, 0.34, 0.03]} color="#6b7280" position={[0, s * 0.17, s * 0.09]} />
            <Box size={[0.12, 0.03, 0.1]} color="#111827" position={[0, s * 0.34, s * 0.14]} />
          </group>
        ))}
      </group>
    </group>
  );
}

// ---------- nature ----------

const leafBlobs = [[0, 2.4, 0, 1], [0.65, 2, 0.2, 0.7], [-0.55, 2.1, -0.25, 0.75], [0.1, 3, -0.1, 0.7], [-0.2, 2.2, 0.55, 0.6]];

// kind: "round" or "pine". Click a tree to hear it.
export function Tree({ position, scale = 1, kind = "round", color = "#3f8f3a" }) {
  const pine = kind === "pine";
  return (
    <group position={position} scale={scale} onClick={(e) => { e.stopPropagation(); play.tree(); }}>
      <Cylinder top={0.14} bottom={0.24} height={pine ? 1.2 : 2} color="#6b4423" segments={7} position={[0, pine ? 0.6 : 1, 0]} />
      {pine
        ? [[1.3, 1.25, 1.7], [2.3, 0.95, 1.5], [3.15, 0.6, 1.2]].map(([y, r, h]) => (
            <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
              <coneGeometry args={[r, h, 8]} />
              <meshStandardMaterial color="#1f6b3a" flatShading />
            </mesh>
          ))
        : leafBlobs.map(([x, y, z, r]) => (
            <mesh key={`${x},${y}`} position={[x, y, z]} castShadow receiveShadow>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color={color} flatShading roughness={0.9} />
            </mesh>
          ))}
    </group>
  );
}

export function Rock({ position, scale = 1 }) {
  return (
    <mesh position={position} scale={[scale, scale * 0.7, scale]} rotation-y={scale * 3} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.6, 0]} />
      <meshStandardMaterial color="#8a8f98" flatShading />
    </mesh>
  );
}

export function Bush({ position, scale = 1, color = "#3c8d2f" }) {
  return (
    <group position={position} scale={scale}>
      {[[0, 0.35, 0, 0.5], [0.4, 0.3, 0.1, 0.38], [-0.35, 0.28, 0.05, 0.36]].map(([x, y, z, r]) => (
        <mesh key={x} position={[x, y, z]} castShadow receiveShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// ---------- buildings and props ----------

export function Bookshelf() {
  const colors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
  return (
    <group>
      <Box size={[3.4, 2.6, 0.2]} color="#78350f" position={[0, 1.3, -0.3]} />
      {[0.1, 0.95, 1.8, 2.6].map((y) => (
        <Box key={y} size={[3.4, 0.12, 0.7]} color="#92400e" position={[0, y, 0]} />
      ))}
      {[0.5, 1.35, 2.2].map((y, row) =>
        Array.from({ length: 11 }, (_, i) => (
          <Box key={`${row}-${i}`} size={[0.22, 0.65, 0.45]} color={colors[(i + row) % colors.length]} position={[-1.4 + i * 0.28, y, 0]} />
        ))
      )}
    </group>
  );
}

export function Mailbox(props) {
  return (
    <group {...props}>
      <Box size={[0.2, 1.2, 0.2]} color="#78350f" position={[0, 0.6, 0]} />
      <Box size={[1.2, 0.7, 0.7]} color="#dc2626" rough={0.4} position={[0, 1.5, 0]} />
      <Box size={[0.08, 0.55, 0.08]} color="#facc15" position={[0.65, 1.8, 0]} />
      <Box size={[0.35, 0.25, 0.08]} color="#facc15" position={[0.8, 2, 0]} />
      <Box size={[0.7, 0.08, 0.02]} color="#111827" position={[0, 1.6, 0.36]} />
    </group>
  );
}

// a Japanese gate
export function Torii(props) {
  return (
    <group {...props}>
      {[-1.5, 1.5].map((x) => (
        <Cylinder key={x} top={0.16} bottom={0.2} height={3.2} color="#dc2626" position={[x, 1.6, 0]} />
      ))}
      <Box size={[4.4, 0.25, 0.35]} color="#111827" position={[0, 3.3, 0]} />
      <Box size={[3.8, 0.22, 0.3]} color="#dc2626" position={[0, 2.7, 0]} />
    </group>
  );
}

export function Lantern(props) {
  return (
    <group {...props}>
      <Cylinder top={0.05} bottom={0.06} height={1.6} color="#292524" position={[0, 0.8, 0]} />
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.5, 10]} />
        <meshStandardMaterial color="#ef4444" emissive="#f97316" emissiveIntensity={0.8} />
      </mesh>
      <Box size={[0.4, 0.06, 0.4]} color="#292524" position={[0, 2.13, 0]} />
    </group>
  );
}

export function House(props) {
  return (
    <group {...props}>
      <Box size={[4, 2.6, 3]} color="#fef3c7" position={[0, 1.3, 0]} />
      <mesh position={[0, 3.4, 0]} rotation-y={Math.PI / 4} castShadow>
        <coneGeometry args={[3.3, 1.6, 4]} />
        <meshStandardMaterial color="#b91c1c" flatShading />
      </mesh>
      <Box size={[0.9, 1.6, 0.1]} color="#7c2d12" position={[0, 0.8, 1.52]} />
      {[-1.3, 1.3].map((x) => (
        <Box key={x} size={[0.8, 0.7, 0.1]} color="#93c5fd" rough={0.2} position={[x, 1.5, 1.52]} />
      ))}
      <Box size={[0.5, 1, 0.5]} color="#78716c" position={[1.2, 3.6, -0.5]} />
    </group>
  );
}
