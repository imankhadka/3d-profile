// Level 2: a big pitch where you can play soccer.
import { Box } from "./Models";
import Ball from "./Ball";

const HALF_X = 14;
const HALF_Z = 9;
const GOAL_HALF = 2.5;

function Line({ size, position }) {
  return <Box size={[size[0], 0.02, size[1]]} color="white" position={[position[0], 0.05, position[1]]} />;
}

export default function Stadium({ onGoal }) {
  return (
    <>
      <Box size={[HALF_X * 2 + 1, 0.04, HALF_Z * 2 + 1]} color="#16a34a" position={[0, 0.02, 0]} />
      <Line size={[HALF_X * 2, 0.15]} position={[0, -HALF_Z]} />
      <Line size={[HALF_X * 2, 0.15]} position={[0, HALF_Z]} />
      {[-HALF_X, 0, HALF_X].map((x) => (
        <Line key={x} size={[0.15, HALF_Z * 2]} position={[x, 0]} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
        <ringGeometry args={[2.4, 2.55, 40]} />
        <meshStandardMaterial color="white" />
      </mesh>

      {[-HALF_X, HALF_X].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box size={[0.2, 2.2, 0.2]} color="white" position={[0, 1.1, -GOAL_HALF]} />
          <Box size={[0.2, 2.2, 0.2]} color="white" position={[0, 1.1, GOAL_HALF]} />
          <Box size={[0.2, 0.2, GOAL_HALF * 2 + 0.2]} color="white" position={[0, 2.2, 0]} />
        </group>
      ))}

      {/* spectator stand with fans */}
      {[0, 1, 2].map((row) => (
        <group key={row} position={[0, row * 0.7, -HALF_Z - 3 - row * 1.1]}>
          <Box size={[28, 0.7, 1.1]} color="#64748b" position={[0, 0.35, 0]} />
          {Array.from({ length: 22 }, (_, i) => (
            <Box key={i} size={[0.5, 0.7, 0.4]} color={["#ef4444", "#3b82f6", "#facc15", "#ffffff"][(i + row) % 4]} position={[-12.6 + i * 1.2, 1.05, 0]} />
          ))}
        </group>
      ))}

      <Ball halfX={HALF_X} halfZ={HALF_Z} goalHalf={GOAL_HALF} onGoal={onGoal} />
    </>
  );
}
