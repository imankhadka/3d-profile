import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { profile } from "../data/profile";
import { joystick } from "./input";
import { Character, Model } from "./Models";
import Ball from "./Ball";

const SPEED = 6;
const LIMIT = 22; // edge of the world
const ZONE_RADIUS = 5;

export default function Player({ active, onZone }) {
  const player = useRef();
  const body = useRef();
  const currentZone = useRef(null);
  const [, getKeys] = useKeyboardControls();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05); // avoid big jumps after switching tabs
    const p = player.current;
    const k = getKeys();

    let x = (k.right ? 1 : 0) - (k.left ? 1 : 0) + joystick.x;
    let z = (k.back ? 1 : 0) - (k.forward ? 1 : 0) + joystick.y;
    const length = Math.hypot(x, z);
    const moving = active && length > 0.1;

    if (moving) {
      if (length > 1) {
        x /= length;
        z /= length;
      }
      p.position.x = Math.max(-LIMIT, Math.min(LIMIT, p.position.x + x * SPEED * dt));
      p.position.z = Math.max(-LIMIT, Math.min(LIMIT, p.position.z + z * SPEED * dt));
      p.rotation.y = Math.atan2(x, z);
    }

    // small bounce while walking
    body.current.position.y = moving ? Math.abs(Math.sin(state.clock.elapsedTime * 12)) * 0.15 : 0;

    // camera follows the player (further away on tall phone screens)
    const zoom = state.size.width < state.size.height ? 1.5 : 1;
    const camera = state.camera;
    const follow = 1 - Math.pow(0.002, dt);
    camera.position.x += (p.position.x - camera.position.x) * follow;
    camera.position.y += (9 * zoom - camera.position.y) * follow;
    camera.position.z += (p.position.z + 11 * zoom - camera.position.z) * follow;
    camera.lookAt(camera.position.x, 0, camera.position.z - 11 * zoom);

    // which zone are we in?
    const zone = active
      ? profile.zones.find(
          (item) => Math.hypot(p.position.x - item.position[0], p.position.z - item.position[1]) < ZONE_RADIUS
        ) || null
      : null;
    if (zone !== currentZone.current) {
      currentZone.current = zone;
      onZone(zone);
    }
  });

  return (
    <>
      <group ref={player}>
        <group ref={body}>
          <Model path={profile.models.player}>
            <Character />
          </Model>
        </group>
      </group>
      <Ball player={player} />
    </>
  );
}
