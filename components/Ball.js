import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { play } from "./sound";

const RADIUS = 0.5;

// halfX / halfZ = half the pitch size. goalHalf = half the goal width.
export default function Ball({ halfX, halfZ, goalHalf, onGoal }) {
  const ball = useRef();
  const speed = useRef({ x: 0, z: 0 });
  const touching = useRef(false);
  const scene = useThree((state) => state.scene);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const b = ball.current;
    const v = speed.current;
    const player = scene.getObjectByName("player");
    if (!player) return;

    // kick: push the ball away from the player
    const dx = b.position.x - player.position.x;
    const dz = b.position.z - player.position.z;
    const distance = Math.hypot(dx, dz);
    const close = distance < 1.1 && distance > 0.001;
    if (close) {
      v.x = (dx / distance) * 12;
      v.z = (dz / distance) * 12;
      if (!touching.current) play.kick();
    }
    touching.current = close;

    b.position.x += v.x * dt;
    b.position.z += v.z * dt;
    b.rotation.x += (v.z * dt) / RADIUS;
    b.rotation.z -= (v.x * dt) / RADIUS;

    // goal or bounce at the ends
    if (Math.abs(b.position.x) > halfX) {
      if (Math.abs(b.position.z) < goalHalf) {
        b.position.set(0, RADIUS, 0);
        v.x = 0;
        v.z = 0;
        play.goal();
        onGoal();
        return;
      }
      b.position.x = Math.sign(b.position.x) * halfX;
      v.x *= -0.7;
    }
    if (Math.abs(b.position.z) > halfZ) {
      b.position.z = Math.sign(b.position.z) * halfZ;
      v.z *= -0.7;
    }

    // friction slows the ball down
    const friction = Math.pow(0.3, dt);
    v.x *= friction;
    v.z *= friction;
  });

  return (
    <mesh ref={ball} position={[0, RADIUS, 0]} castShadow onClick={() => play.kick()}>
      <icosahedronGeometry args={[RADIUS, 1]} />
      <meshStandardMaterial color="white" flatShading />
    </mesh>
  );
}
