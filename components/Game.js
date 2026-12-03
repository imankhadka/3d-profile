"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { profile } from "../data/profile";
import World, { Scenery, ramps } from "./World";
import Stadium from "./Stadium";
import Player from "./Player";
import Hud from "./Hud";
import StartScreen from "./StartScreen";
import Footer from "./Footer";
import { play } from "./sound";

// Where the player appears, the edges of the area, its zones and ramps, per level
const levels = {
  world: { start: [0, 0], limit: [22, 22], zones: profile.zones, ramps },
  // coming back from the stadium: appear just outside the football zone
  back: { start: [-8, -2], limit: [22, 22], zones: profile.zones, ramps },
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
  const [goalTime, setGoalTime] = useState(null); // when the last goal was scored
  const [riding, setRiding] = useState(false);

  const enterZone = useCallback((next) => {
    setZone(next);
    if (next) {
      setFound((list) => (list.includes(next.id) ? list : [...list, next.id]));
    }
    // reaching the football zone takes you to the stadium
    if (next?.id === "football") {
      setZone(null);
      setGoals(0);
      setGoalTime(null);
      setLevel("stadium");
    }
  }, []);

  const scoreGoal = useCallback(() => {
    setGoals((n) => n + 1);
    setGoalTime(performance.now());
    play.cheer();
  }, []);

  return (
    <main className="relative h-dvh w-screen touch-none">
      <KeyboardControls map={keys}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 4, 9], fov: 50, far: 500 }} onCreated={() => setReady(true)}>
          <Scenery />
          {level === "stadium" ? <Stadium goals={goals} goalTime={goalTime} onGoal={scoreGoal} /> : <World />}
          <Player key={level} {...levels[level]} active={started} onZone={enterZone} onRide={setRiding} />
        </Canvas>
      </KeyboardControls>

      {started ? (
        <Hud zone={zone} found={found} riding={riding} stadium={level === "stadium"} goals={goals} goalTime={goalTime} onExit={() => setLevel("back")} />
      ) : (
        <StartScreen ready={ready} onStart={() => setStarted(true)} />
      )}

      <Footer />
    </main>
  );
}
