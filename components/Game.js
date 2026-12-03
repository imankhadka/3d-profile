"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import World, { Scenery } from "./World";
import Stadium from "./Stadium";
import { profile } from "../data/profile";
import Player from "./Player";
import Hud from "./Hud";
import StartScreen from "./StartScreen";
import Footer from "./Footer";

// Where the player appears, the edges of the area and its zones, per level
const levels = {
  world: { start: [0, 0], limit: [22, 22], zones: profile.zones },
  // coming back from the stadium: appear just outside the football zone
  back: { start: [-7, -2], limit: [22, 22], zones: profile.zones },
  stadium: { start: [-4, 3], limit: [15, 10], zones: [] },
};

const keys = [
  { name: "forward", keys: ["ArrowUp", "KeyW"] },
  { name: "back", keys: ["ArrowDown", "KeyS"] },
  { name: "left", keys: ["ArrowLeft", "KeyA"] },
  { name: "right", keys: ["ArrowRight", "KeyD"] },
];

export default function Game() {
  const [ready, setReady] = useState(false); // 3D scene created
  const [started, setStarted] = useState(false); // "Press Start" clicked
  const [zone, setZone] = useState(null); // zone the player is standing in
  const [found, setFound] = useState([]); // zones already discovered

  const [level, setLevel] = useState("world");
  const [goals, setGoals] = useState(0);
  const [riding, setRiding] = useState(false);

  const enterZone = useCallback((next) => {
    setZone(next);
    if (next) {
      setFound((list) => (list.includes(next.id) ? list : [...list, next.id]));
    }
    // reaching the football zone takes you to the next level
    if (next?.id === "football") {
      setZone(null);
      setGoals(0);
      setLevel("stadium");
    }
  }, []);

  return (
    <main className="relative h-dvh w-screen touch-none">
      <KeyboardControls map={keys}>
        <Canvas shadows camera={{ position: [0, 9, 11], fov: 50 }} onCreated={() => setReady(true)}>
          <Scenery />
          {level === "stadium" ? <Stadium onGoal={() => setGoals((n) => n + 1)} /> : <World />}
          <Player key={level} {...levels[level]} active={started} onZone={enterZone} onRide={setRiding} />
        </Canvas>
      </KeyboardControls>

      {started ? (
        <Hud zone={zone} found={found} riding={riding} stadium={level === "stadium"} goals={goals} onExit={() => setLevel("back")} />
      ) : (
        <StartScreen ready={ready} onStart={() => setStarted(true)} />
      )}

      <Footer />
    </main>
  );
}
