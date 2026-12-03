import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, useKeyboardControls } from "@react-three/drei";
import { profile } from "../data/profile";
import { controls, joystick, tracker } from "./input";
import { engine, play } from "./sound";
import { XP } from "./xp";
import { Bicycle, Character, DirtBike, Model } from "./Models";

const WALK_SPEED = 5;
const ZONE_RADIUS = 5;
const MOUNT_DISTANCE = 2.5; // how close you must be to get on a bike
const GRAVITY = 20;
const WHEEL_RADIUS = 0.42;

// Things you can ride. grip: how fast it speeds up (bigger = quicker).
const VEHICLES = {
  dirt: { name: "Dirt bike", speed: 14, grip: 1.8 },
  cycle: { name: "Bicycle", speed: 8, grip: 3 },
};

function VehicleModel({ id, wheels, pedals }) {
  if (id === "cycle") return <Bicycle wheels={wheels} pedals={pedals} />;
  return (
    <Model path={profile.models.bike}>
      <DirtBike wheels={wheels} />
    </Model>
  );
}

// Each click on the character does the next one of these
const actions = [
  { name: "hello", text: "Hy! 👋", time: 1.4 },
  { name: "flip", text: "Woohoo! 🤸", time: 1 },
  { name: "jump", text: "Jump! 🦘", time: 0.8 },
  { name: "angry", text: "Grr! 😠", time: 1.4 },
];

// start = where the player appears. limit = [x, z] edges of the area.
// zones = places that open a popup. ramps = bumps that launch bikes.
// vehicles = where each bike is parked, for example { dirt: [2, 0], cycle: [5, 5] }
export default function Player({ active, start, limit, zones, ramps = [], vehicles, onZone, onRide, onXp }) {
  const player = useRef(); // position and facing
  const lean = useRef(); // tilts into corners on a bike
  const body = useRef(); // jumps and somersaults
  const parked = useRef({}).current; // the parked bikes
  const ridden = useRef({}).current; // the bike under you while riding
  const wheels = useRef({ dirt: [], cycle: [] }).current;
  const pedals = useRef({}).current;
  const parts = useRef({}).current; // arms and legs
  const move = useRef({ vehicle: null, vx: 0, vz: 0, y: 0, vy: 0, step: 0, lean: 0, crank: 0 }).current;
  const currentZone = useRef(null);
  const nextAction = useRef(0);
  const action = useRef(null);
  const [speech, setSpeech] = useState(null);
  const [angry, setAngry] = useState(false);
  const [, getKeys] = useKeyboardControls();
  const camera = useThree((state) => state.camera);

  // when a level begins: move the camera here; when it ends: stop the engine
  useEffect(() => {
    camera.position.set(start[0], 4, start[1] + 9);
    controls.ride = false;
    tracker.vehicles = {};
    onRide(null);
    return () => engine.stop();
  }, []);

  // press Enter to get on or off a bike
  useEffect(() => {
    function onKey(e) {
      if (e.key !== "Enter" || e.repeat || e.target.closest?.("a, button")) return;
      controls.ride = true;
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function say(text) {
    setSpeech(text);
    setTimeout(() => setSpeech(null), 1500);
  }

  function clickCharacter(e) {
    e.stopPropagation();
    if (!active || action.current) return;
    const next = actions[nextAction.current % actions.length];
    nextAction.current += 1;
    action.current = { ...next, elapsed: 0 };
    setSpeech(next.text);
    setAngry(next.name === "angry");
    play[next.name]();
    onXp(XP.action, next.text, `action-${next.name}`);
  }

  function toggleRide() {
    const p = player.current;
    if (move.y > 0) return; // not while in the air
    if (move.vehicle) {
      // park the bike here and step off to the side
      const b = parked[move.vehicle];
      b.position.set(p.position.x, 0, p.position.z);
      b.rotation.y = p.rotation.y - Math.PI / 2;
      b.visible = true;
      p.position.x += Math.cos(p.rotation.y) * 1.2;
      p.position.z -= Math.sin(p.rotation.y) * 1.2;
      move.vx = 0;
      move.vz = 0;
      if (move.vehicle === "dirt") engine.stop();
      move.vehicle = null;
    } else {
      // get on the nearest bike
      let nearest = null;
      let best = MOUNT_DISTANCE;
      for (const [id, b] of Object.entries(parked)) {
        const distance = Math.hypot(p.position.x - b.position.x, p.position.z - b.position.z);
        if (b.visible && distance < best) {
          best = distance;
          nearest = id;
        }
      }
      if (!nearest) return say("Walk to a bike first!");
      const b = parked[nearest];
      move.vehicle = nearest;
      p.position.set(b.position.x, 0, b.position.z);
      p.rotation.y = b.rotation.y + Math.PI / 2;
      b.visible = false;
      if (nearest === "dirt") {
        play.engineStart();
        engine.start();
      } else {
        play.bell();
      }
      onXp(XP.firstRide, `First ride: ${VEHICLES[nearest].name}`, `ride-${nearest}`);
    }
    p.userData.riding = !!move.vehicle;
    onRide(move.vehicle);
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05); // avoid big jumps after switching tabs
    const p = player.current;
    const k = getKeys();
    const vehicle = move.vehicle && VEHICLES[move.vehicle];

    if (controls.ride) {
      controls.ride = false;
      if (active) toggleRide();
    }

    // ---- moving ----
    let x = (k.right ? 1 : 0) - (k.left ? 1 : 0) + joystick.x;
    let z = (k.back ? 1 : 0) - (k.forward ? 1 : 0) + joystick.y;
    const length = Math.hypot(x, z);
    if (length > 1) {
      x /= length;
      z /= length;
    }
    if (!active || length < 0.1) {
      x = 0;
      z = 0;
    }
    const maxSpeed = vehicle ? vehicle.speed : WALK_SPEED;
    // people start and stop quickly, bikes speed up and slow down gradually
    const grip = vehicle ? (length > 0.1 ? vehicle.grip : 2.5) : 12;
    const blend = 1 - Math.exp(-grip * dt);
    move.vx += (x * maxSpeed - move.vx) * blend;
    move.vz += (z * maxSpeed - move.vz) * blend;
    const speed = Math.hypot(move.vx, move.vz);
    p.position.x = Math.max(-limit[0], Math.min(limit[0], p.position.x + move.vx * dt));
    p.position.z = Math.max(-limit[1], Math.min(limit[1], p.position.z + move.vz * dt));
    p.userData.speed = speed;

    // turn smoothly to face the way we are going
    let turn = 0;
    if (speed > 0.3) {
      const target = Math.atan2(move.vx, move.vz);
      const diff = Math.atan2(Math.sin(target - p.rotation.y), Math.cos(target - p.rotation.y));
      turn = diff * Math.min(1, dt * (vehicle ? 6 : 12));
      p.rotation.y += turn;
    }

    // lean into corners on a bike
    const leanTarget = vehicle ? Math.max(-0.5, Math.min(0.5, (-turn / dt) * 0.12 * Math.min(speed / 6, 1))) : 0;
    move.lean += (leanTarget - move.lean) * (1 - Math.exp(-8 * dt));
    lean.current.rotation.z = move.lean;

    // ---- ramps and gravity ----
    if (vehicle && move.y === 0 && speed > 6) {
      for (const [rx, rz] of ramps) {
        if (Math.hypot(p.position.x - rx, p.position.z - rz) < 1) {
          move.vy = 5 + speed * 0.25;
          play.jump();
          onXp(XP.jump, "Big jump!");
        }
      }
    }
    if (move.y > 0 || move.vy > 0) {
      move.vy -= GRAVITY * dt;
      move.y += move.vy * dt;
      if (move.y <= 0) {
        move.y = 0;
        move.vy = 0;
        play.land();
      }
    }
    p.position.y = move.y;

    // ---- bikes ----
    for (const id in ridden) ridden[id].visible = move.vehicle === id;
    if (vehicle) {
      for (const wheel of wheels[move.vehicle]) wheel.rotation.z -= (speed * dt) / WHEEL_RADIUS;
      if (move.vehicle === "dirt") engine.speed(speed / vehicle.speed);
      if (move.vehicle === "cycle") {
        move.crank += (speed * dt) / WHEEL_RADIUS / 1.5;
        if (pedals.crank) pedals.crank.rotation.z = -move.crank;
      }
    }

    // ---- animating the character ----
    move.step += vehicle ? 0 : speed * dt * 2.4;
    const walk = vehicle ? 0 : Math.min(speed / WALK_SPEED, 1);
    const swing = Math.sin(move.step) * walk * 0.8;
    const pedal = move.vehicle === "cycle" ? Math.sin(move.crank) * 0.45 : 0;
    let bodyY = vehicle ? 0.3 : Math.abs(Math.sin(move.step)) * 0.08 * walk;
    let spin = vehicle ? 0.15 : 0;
    let shake = 0;
    if (parts.legA) {
      parts.legA.rotation.x = vehicle ? -1.2 + pedal : swing;
      parts.legB.rotation.x = vehicle ? -1.2 - pedal : -swing;
      parts.armA.rotation.set(vehicle ? -1.1 : -swing * 0.8, 0, 0);
      parts.armB.rotation.set(vehicle ? -1.1 : swing * 0.8, 0, 0);
    }

    const a = action.current;
    if (a) {
      a.elapsed += dt;
      const t = Math.min(a.elapsed / a.time, 1);
      if (a.name === "jump") bodyY += Math.sin(t * Math.PI) * 1.6;
      if (a.name === "flip") {
        bodyY += Math.sin(t * Math.PI) * 2;
        spin += t * Math.PI * 2;
      }
      if (a.name === "hello" && parts.armA) parts.armA.rotation.z = 2.7 + Math.sin(a.elapsed * 14) * 0.35;
      if (a.name === "angry") {
        shake = Math.sin(a.elapsed * 40) * 0.08;
        if (parts.armA) {
          parts.armA.rotation.x = -1.3 + shake * 3;
          parts.armB.rotation.x = -1.3 - shake * 3;
        }
      }
      if (t === 1) {
        action.current = null;
        setSpeech(null);
        setAngry(false);
      }
    }
    body.current.position.set(shake, bodyY + 1, vehicle ? -0.3 : 0); // +1 so a somersault spins around the middle
    body.current.rotation.x = spin;

    // ---- camera follows from behind (further back on tall phone screens) ----
    const phone = state.size.width < state.size.height;
    const back = (vehicle ? 11 : 9) * (phone ? 1.4 : 1);
    const high = (vehicle ? 4.6 : 4) * (phone ? 1.3 : 1);
    const follow = 1 - Math.exp(-5 * dt);
    camera.position.x += (p.position.x - camera.position.x) * follow;
    camera.position.y += (high + move.y * 0.5 - camera.position.y) * follow;
    camera.position.z += (p.position.z + back - camera.position.z) * follow;
    camera.lookAt(camera.position.x, 1.2, camera.position.z - back - 3);

    // ---- tell the map where everything is ----
    tracker.x = p.position.x;
    tracker.z = p.position.z;
    tracker.angle = p.rotation.y;
    for (const id in parked) {
      tracker.vehicles[id] = parked[id].visible ? [parked[id].position.x, parked[id].position.z] : null;
    }

    // ---- which zone are we in? ----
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
        <group ref={lean}>
          <group ref={body} position={[0, 1, 0]} onClick={clickCharacter}>
            <group position={[0, -1, 0]}>
              <Model path={profile.models.player}>
                <Character angry={angry} parts={parts} />
              </Model>
            </group>
          </group>
          {Object.keys(vehicles).map((id) => (
            <group key={id} ref={(el) => { if (el) ridden[id] = el; }} visible={false} rotation={[0, -Math.PI / 2, 0]}>
              <VehicleModel id={id} wheels={wheels[id]} pedals={pedals} />
            </group>
          ))}
        </group>
        {speech && (
          <Html position={[0, 3, 0]} center zIndexRange={[8, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-xl bg-white px-3 py-1 font-bold text-slate-900 shadow-lg">{speech}</div>
          </Html>
        )}
      </group>

      {/* the parked bikes */}
      {Object.entries(vehicles).map(([id, [x, z]]) => (
        <group key={id} ref={(el) => { if (el) parked[id] = el; }} position={[x, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <VehicleModel id={id} />
        </group>
      ))}
    </>
  );
}
