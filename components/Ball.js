import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { play } from "./sound";
import { tracker } from "./input";

const RADIUS = 0.35;
const GRAVITY = 15;
const axis = new THREE.Vector3();

// draws black patches on white, like a real football
function useBallTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const g = canvas.getContext("2d");
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#111827";
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 6; i++) {
        const cx = (i + (row % 2) * 0.5) * (512 / 6);
        const cy = 20 + row * 54;
        g.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
          g.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
        }
        g.fill();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

// halfX / halfZ: half the pitch size. The goals are at x = -halfX and x = +halfX.
export default function Ball({ halfX, halfZ, goalHalf, goalHeight, goalDepth, onGoal }) {
  const ball = useRef();
  const v = useRef({ x: 0, y: 0, z: 0 }).current; // speed
  const touching = useRef(false);
  const scored = useRef(0); // seconds until the ball goes back to the middle
  const scene = useThree((state) => state.scene);
  const texture = useBallTexture();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const b = ball.current;
    const player = scene.getObjectByName("player");

    // after a goal, wait a moment, then put the ball back in the middle
    if (scored.current > 0) {
      scored.current -= dt;
      if (scored.current <= 0) {
        scored.current = 0;
        b.position.set(0, RADIUS, 0);
        v.x = v.y = v.z = 0;
      }
    }

    // kick: push the ball away from the player (harder when running or riding)
    if (player && !scored.current) {
      const dx = b.position.x - player.position.x;
      const dz = b.position.z - player.position.z;
      const distance = Math.hypot(dx, dz);
      const reach = player.userData.riding ? 1.4 : 0.8;
      const close = distance < reach && distance > 0.001 && b.position.y < 1.2;
      if (close) {
        const power = Math.max(8, (player.userData.speed || 0) * 1.7);
        v.x = (dx / distance) * power;
        v.z = (dz / distance) * power;
        v.y = Math.max(v.y, power * 0.3);
        if (!touching.current) play.kick();
      }
      touching.current = close;
    }

    // fly, fall and bounce
    v.y -= GRAVITY * dt;
    b.position.x += v.x * dt;
    b.position.y += v.y * dt;
    b.position.z += v.z * dt;
    if (b.position.y < RADIUS) {
      b.position.y = RADIUS;
      v.y = v.y < -2 ? -v.y * 0.5 : 0;
    }
    const onGround = b.position.y <= RADIUS + 0.01;

    // roll
    const speed = Math.hypot(v.x, v.z);
    if (speed > 0.01) {
      axis.set(v.z, 0, -v.x).normalize();
      b.rotateOnWorldAxis(axis, (speed * dt) / RADIUS);
    }

    // goal, or bounce off the end lines
    if (Math.abs(b.position.x) > halfX) {
      const inGoal = Math.abs(b.position.z) < goalHalf - RADIUS && b.position.y < goalHeight;
      if (inGoal || scored.current) {
        if (!scored.current) {
          scored.current = 2;
          onGoal();
        }
        // stay inside the net
        const back = halfX + goalDepth - RADIUS;
        if (Math.abs(b.position.x) > back) {
          b.position.x = Math.sign(b.position.x) * back;
          v.x *= -0.2;
        }
        if (Math.abs(b.position.z) > goalHalf - RADIUS) {
          b.position.z = Math.sign(b.position.z) * (goalHalf - RADIUS);
          v.z *= -0.3;
        }
        if (b.position.y > goalHeight - RADIUS) {
          b.position.y = goalHeight - RADIUS;
          v.y = -Math.abs(v.y) * 0.3;
        }
      } else {
        b.position.x = Math.sign(b.position.x) * halfX;
        v.x *= -0.6;
      }
    }
    if (Math.abs(b.position.z) > halfZ) {
      b.position.z = Math.sign(b.position.z) * halfZ;
      v.z *= -0.6;
    }

    // grass slows the ball down
    const friction = Math.pow(onGround ? 0.35 : 0.9, dt);
    v.x *= friction;
    v.z *= friction;

    tracker.ball = [b.position.x, b.position.z]; // for the map
  });

  useEffect(() => () => (tracker.ball = null), []);

  return (
    <mesh ref={ball} position={[0, RADIUS, 0]} castShadow onClick={(e) => { e.stopPropagation(); play.kick(); }}>
      <sphereGeometry args={[RADIUS, 32, 16]} />
      <meshStandardMaterial map={texture} roughness={0.5} />
    </mesh>
  );
}
