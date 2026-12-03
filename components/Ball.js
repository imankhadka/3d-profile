import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { profile } from "../data/profile";

const [cx, cz] = profile.zones.find((z) => z.id === "football").position;
const RADIUS = 0.45;
const HALF_X = 4.5; // half the pitch width
const HALF_Z = 3; // half the pitch depth

export default function Ball({ player }) {
  const ball = useRef();
  const speed = useRef({ x: 0, z: 0 });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const b = ball.current;
    const v = speed.current;

    // kick: push the ball away from the player
    const dx = b.position.x - player.current.position.x;
    const dz = b.position.z - player.current.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 1 && distance > 0.001) {
      v.x = (dx / distance) * 9;
      v.z = (dz / distance) * 9;
    }

    b.position.x += v.x * dt;
    b.position.z += v.z * dt;
    b.rotation.x += (v.z * dt) / RADIUS;
    b.rotation.z -= (v.x * dt) / RADIUS;

    // bounce off the edges of the pitch
    if (Math.abs(b.position.x - cx) > HALF_X) {
      b.position.x = cx + Math.sign(b.position.x - cx) * HALF_X;
      v.x *= -0.7;
    }
    if (Math.abs(b.position.z - cz) > HALF_Z) {
      b.position.z = cz + Math.sign(b.position.z - cz) * HALF_Z;
      v.z *= -0.7;
    }

    // friction slows the ball down
    const friction = Math.pow(0.3, dt);
    v.x *= friction;
    v.z *= friction;
  });

  return (
    <mesh ref={ball} position={[cx, RADIUS, cz]} castShadow>
      <icosahedronGeometry args={[RADIUS, 1]} />
      <meshStandardMaterial color="white" flatShading />
    </mesh>
  );
}
