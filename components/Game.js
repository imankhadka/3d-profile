"use client";

import { useCallback, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { profile } from "../data/profile";
import World, { Scenery, cycleSpot, ramps } from "./World";
import Stadium from "./Stadium";
import Player from "./Player";
import Hud from "./Hud";
import StartScreen from "./StartScreen";
import Footer from "./Footer";
import { play } from "./sound";
import { XP, levelFor } from "./xp";

// Per level: where you appear, the edges of the area, its zones and ramps, and where the bikes are parked
const levels = {
  world: { start: [0, 0], limit: [22, 22], zones: profile.zones, ramps, vehicles: { dirt: [1.8, 0], cycle: cycleSpot } },
  // coming back from the stadium: appear just outside the football zone
  back: { start: [-8, -2], limit: [22, 22], zones: profile.zones, ramps, vehicles: { dirt: [-6.2, -2], cycle: cycleSpot } },
  stadium: { start: [-4, 3], limit: [15, 10], zones: [], vehicles: { dirt: [-2.2, 3] } },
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
  const [riding, setRiding] = useState(null); // "dirt", "cycle" or nothing
  const [xp, setXp] = useState(0);
  const [toasts, setToasts] = useState([]); // "+50 XP" messages

  const xpNow = useRef(0);
  const earned = useRef(new Set()); // XP rewards that only count once
  const foundNow = useRef(new Set());
  const toastId = useRef(0);

  const toast = useCallback((text, big = false) => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, text, big }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), big ? 3000 : 2200);
  }, []);

  // add XP. once: a name for rewards you can only get one time
  const gainXp = useCallback(
    (amount, reason, once) => {
      if (once) {
        if (earned.current.has(once)) return;
        earned.current.add(once);
      }
      const before = levelFor(xpNow.current);
      xpNow.current += amount;
      setXp(xpNow.current);
      toast(`+${amount} XP · ${reason}`);
      play.xp();
      const after = levelFor(xpNow.current);
      if (after > before) {
        toast(`LEVEL UP! Level ${after} ⭐`, true);
        play.levelUp();
      }
    },
    [toast]
  );

  const enterZone = useCallback(
    (next) => {
      setZone(next);
      if (next && !foundNow.current.has(next.id)) {
        foundNow.current.add(next.id);
        setFound([...foundNow.current]);
        gainXp(XP.zone, `Discovered ${next.label}`);
      }
      // reaching the football zone takes you to the stadium
      if (next?.id === "football") {
        setZone(null);
        setGoals(0);
        setGoalTime(null);
        setLevel("stadium");
      }
    },
    [gainXp]
  );

  const scoreGoal = useCallback(() => {
    setGoals((n) => n + 1);
    setGoalTime(performance.now());
    play.cheer();
    gainXp(XP.goal, "GOAL!");
  }, [gainXp]);

  return (
    <main className="relative h-dvh w-screen touch-none">
      <KeyboardControls map={keys}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 4, 9], fov: 50, far: 500 }} onCreated={() => setReady(true)}>
          <Scenery />
          {level === "stadium" ? <Stadium goals={goals} goalTime={goalTime} onGoal={scoreGoal} /> : <World />}
          <Player key={level} {...levels[level]} active={started} onZone={enterZone} onRide={setRiding} onXp={gainXp} />
        </Canvas>
      </KeyboardControls>

      {started ? (
        <Hud
          zone={zone}
          found={found}
          xp={xp}
          toasts={toasts}
          riding={riding}
          stadium={level === "stadium"}
          goals={goals}
          goalTime={goalTime}
          onExit={() => setLevel("back")}
        />
      ) : (
        <StartScreen ready={ready} onStart={() => setStarted(true)} />
      )}

      <Footer />
    </main>
  );
}
