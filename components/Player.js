import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, useKeyboardControls } from "@react-three/drei";
import { profile } from "../data/profile";
import { controls, joystick } from "./input";
import { play } from "./sound";
import { Character, DirtBike, Model } from "./Models";

const WALK_SPEED = 6;
const BIKE_SPEED = 13;
const ZONE_RADIUS = 5;
const MOUNT_DISTANCE = 2.5; // how close you must be to get on the bike

// Each click on the character does the next one of these
const actions = [
  { name: "hello", text: "Hy! 👋", time: 1.4 },
  { name: "flip", text: "Woohoo! 🤸", time: 1 },
  { name: "jump", text: "Jump! 🦘", time: 0.8 },
  { name: "angry", text: "Grr! 😠", time: 1.4 },
];

// limit = [x, z] edges of the area. start = where the player appears.
export default function Player({ active, start, limit, zones, onZone, onRide }) {
  const player = useRef();
  const body = useRef();
  const bike = useRef();
  const riding = useRef(false);
  const currentZone = useRef(null);
  const nextAction = useRef(0);
  const action = useRef(null); // { name, time, elapsed }
  const [speech, setSpeech] = useState(null);
  const [angry, setAngry] = useState(false);
  const [, getKeys] = useKeyboardControls();
  const camera = useThree((state) => state.camera);

  // jump the camera to the player when a level begins
  useEffect(() => {
    camera.position.set(start[0], 9, start[1] + 11);
    controls.ride = false;
    onRide(false);
  }, []);

  // press Enter to get on or off the bike
  useEffect(() => {
    function onKey(e) {
      if (e.key !== "Enter" || e.repeat || e.target.closest?.("a, button")) return;
      controls.ride = true;
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function clickCharacter(e) {
    e.stopPropagation();
    if (!active || action.current) return;
    const next = actions[nextAction.current % actions.length];
    nextAction.current += 1;
    action.current = { ...next, elapsed: 0 };
    setSpeech(next.text);
    setAngry(next.name === "angry");
    play[next.name]();
  }

  function toggleRide() {
    const p = player.current;
    const b = bike.current;
    if (riding.current) {
      // leave the bike here and step to its side
      riding.current = false;
      b.position.copy(p.position);
      b.rotation.y = p.rotation.y - Math.PI / 2;
      b.visible = true;
      p.position.x += Math.cos(p.rotation.y) * 1.3;
      p.position.z -= Math.sin(p.rotation.y) * 1.3;
    } else {
      if (p.position.distanceTo(b.position) > MOUNT_DISTANCE) {
        setSpeech("Walk to your bike first!");
        setTimeout(() => setSpeech(null), 1500);
        return;
      }
      riding.current = true;
      p.position.copy(b.position);
      p.rotation.y = b.rotation.y + Math.PI / 2;
      b.visible = false;
    }
    play.bike();
    onRide(riding.current);
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05); // avoid big jumps after switching tabs
    const p = player.current;
    const k = getKeys();

    if (controls.ride) {
      controls.ride = false;
      if (active) toggleRide();
    }

    let x = (k.right ? 1 : 0) - (k.left ? 1 : 0) + joystick.x;
    let z = (k.back ? 1 : 0) - (k.forward ? 1 : 0) + joystick.y;
    const length = Math.hypot(x, z);
    const moving = active && length > 0.1;

    if (moving) {
      if (length > 1) {
        x /= length;
        z /= length;
      }
      const speed = riding.current ? BIKE_SPEED : WALK_SPEED;
      p.position.x = Math.max(-limit[0], Math.min(limit[0], p.position.x + x * speed * dt));
      p.position.z = Math.max(-limit[1], Math.min(limit[1], p.position.z + z * speed * dt));
      p.rotation.y = Math.atan2(x, z);
    }

    // animate the character
    const g = body.current;
    let y = 0;
    let spin = 0;
    let shake = 0;
    if (riding.current) y = 0.35;
    else if (moving) y = Math.abs(Math.sin(state.clock.elapsedTime * 12)) * 0.15;

    const a = action.current;
    if (a) {
      a.elapsed += dt;
      const t = Math.min(a.elapsed / a.time, 1);
      if (a.name === "jump") y += Math.sin(t * Math.PI) * 1.8;
      if (a.name === "flip") {
        y += Math.sin(t * Math.PI) * 2;
        spin = t * Math.PI * 2;
      }
      if (a.name === "angry") shake = Math.sin(a.elapsed * 40) * 0.1;
      if (a.name === "hello") y += Math.abs(Math.sin(t * Math.PI * 3)) * 0.25;
      if (t === 1) {
        action.current = null;
        setSpeech(null);
        setAngry(false);
      }
    }
    g.position.set(shake, y + 1, 0); // +1 so the somersault spins around the middle
    g.rotation.x = spin;

    // camera follows the player (further away on tall phone screens)
    const zoom = state.size.width < state.size.height ? 1.5 : 1;
    const follow = 1 - Math.pow(0.002, dt);
    camera.position.x += (p.position.x - camera.position.x) * follow;
    camera.position.y += (9 * zoom - camera.position.y) * follow;
    camera.position.z += (p.position.z + 11 * zoom - camera.position.z) * follow;
    camera.lookAt(camera.position.x, 0, camera.position.z - 11 * zoom);

    // which zone are we in?
    const zone = active
      ? zones.find((item) => Math.hypot(p.position.x - item.position[0], p.position.z - item.position[1]) < ZONE_RADIUS) || null
      : null;
    if (zone !== currentZone.current) {
      currentZone.current = zone;
      onZone(zone);
    }
  });

  return (
    <>
      <group ref={player} name="player" position={[start[0], 0, start[1]]}>
        <group ref={body} position={[0, 1, 0]} onClick={clickCharacter}>
          <group position={[0, -1, 0]}>
            <Model path={profile.models.player}>
              <Character angry={angry} />
            </Model>
          </group>
        </group>
        <RidingBike riding={riding} />
        {speech && (
          <Html position={[0, 3, 0]} center zIndexRange={[8, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-xl bg-white px-3 py-1 font-bold text-slate-900 shadow-lg">{speech}</div>
          </Html>
        )}
      </group>

      {/* the parked dirt bike */}
      <group ref={bike} position={[start[0] + 1.8, 0, start[1]]} rotation={[0, Math.PI / 2, 0]}>
        <Model path={profile.models.bike}>
          <DirtBike />
        </Model>
      </group>
    </>
  );
}

// the bike under the player while riding
function RidingBike({ riding }) {
  const ref = useRef();
  useFrame(() => (ref.current.visible = riding.current));
  return (
    <group ref={ref} visible={false} rotation={[0, -Math.PI / 2, 0]}>
      <Model path={profile.models.bike}>
        <DirtBike />
      </Model>
    </group>
  );
}
