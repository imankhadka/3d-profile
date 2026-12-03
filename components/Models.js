// Low-poly models made from simple shapes, so no downloads are needed.
import { Component, Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { play } from "./sound";

export function Box({ size, color, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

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

export function Character({ angry = false }) {
  const skin = angry ? "#f87171" : "#f1c27d";
  return (
    <group>
      <Box size={[0.25, 0.5, 0.25]} color="#1e3a8a" position={[-0.18, 0.25, 0]} />
      <Box size={[0.25, 0.5, 0.25]} color="#1e3a8a" position={[0.18, 0.25, 0]} />
      <Box size={[0.7, 0.7, 0.4]} color="#ef4444" position={[0, 0.85, 0]} />
      <Box size={[0.18, 0.6, 0.2]} color={skin} position={[-0.45, 0.85, 0]} />
      <Box size={[0.18, 0.6, 0.2]} color={skin} position={[0.45, 0.85, 0]} />
      <Box size={[0.55, 0.5, 0.5]} color={skin} position={[0, 1.45, 0]} />
      <Box size={[0.62, 0.18, 0.58]} color="#111827" position={[0, 1.75, 0]} />
      <Box size={[0.09, 0.09, 0.02]} color="#111827" position={[-0.12, 1.48, 0.26]} />
      <Box size={[0.09, 0.09, 0.02]} color="#111827" position={[0.12, 1.48, 0.26]} />
    </group>
  );
}

export function Tree({ position }) {
  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); play.tree(); }}>
      <Box size={[0.4, 1, 0.4]} color="#78350f" position={[0, 0.5, 0]} />
      <mesh position={[0, 1.9, 0]} castShadow>
        <coneGeometry args={[1, 2.2, 6]} />
        <meshStandardMaterial color="#15803d" flatShading />
      </mesh>
    </group>
  );
}

function Wheel({ x }) {
  return (
    <mesh position={[x, 0.45, 0]} castShadow>
      <torusGeometry args={[0.35, 0.13, 8, 14]} />
      <meshStandardMaterial color="#111827" />
    </mesh>
  );
}

// The bike faces the +x direction.
export function Bike() {
  return (
    <group>
      <Wheel x={-0.75} />
      <Wheel x={0.75} />
      <Box size={[1.3, 0.35, 0.35]} color="#2563eb" position={[0, 0.75, 0]} />
      <Box size={[0.6, 0.15, 0.3]} color="#111827" position={[-0.3, 1, 0]} />
      <Box size={[0.12, 0.8, 0.12]} color="#9ca3af" position={[0.65, 0.85, 0]} rotation={[0, 0, 0.35]} />
      <Box size={[0.1, 0.1, 0.8]} color="#111827" position={[0.5, 1.25, 0]} />
      <Box size={[0.18, 0.18, 0.18]} color="#fde047" position={[0.75, 1.05, 0]} />
    </group>
  );
}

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

export function Mailbox() {
  return (
    <group>
      <Box size={[0.2, 1.2, 0.2]} color="#78350f" position={[0, 0.6, 0]} />
      <Box size={[1.2, 0.7, 0.7]} color="#dc2626" position={[0, 1.5, 0]} />
      <Box size={[0.08, 0.55, 0.08]} color="#facc15" position={[0.65, 1.8, 0]} />
      <Box size={[0.35, 0.25, 0.08]} color="#facc15" position={[0.8, 2, 0]} />
      <Box size={[0.7, 0.08, 0.02]} color="#111827" position={[0, 1.6, 0.36]} />
    </group>
  );
}

// An off-road bike. It also faces the +x direction.
export function DirtBike() {
  return (
    <group>
      <Wheel x={-0.8} />
      <Wheel x={0.8} />
      <Box size={[0.8, 0.35, 0.3]} color="#374151" position={[0, 0.6, 0]} />
      <Box size={[0.6, 0.3, 0.38]} color="#f97316" position={[0.2, 0.95, 0]} />
      <Box size={[0.8, 0.14, 0.28]} color="#111827" position={[-0.4, 0.98, 0]} />
      <Box size={[0.6, 0.08, 0.32]} color="#f97316" position={[-0.9, 1.05, 0]} rotation={[0, 0, -0.2]} />
      <Box size={[0.55, 0.08, 0.32]} color="#f97316" position={[0.9, 1.05, 0]} rotation={[0, 0, 0.1]} />
      <Box size={[0.12, 1, 0.12]} color="#9ca3af" position={[0.68, 0.85, 0]} rotation={[0, 0, 0.35]} />
      <Box size={[0.1, 0.1, 0.85]} color="#111827" position={[0.5, 1.35, 0]} />
    </group>
  );
}
