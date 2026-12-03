"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import World from "./World";
import Player from "./Player";
import Hud from "./Hud";
import StartScreen from "./StartScreen";
import Footer from "./Footer";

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

  const enterZone = useCallback((next) => {
    setZone(next);
    if (next) {
      setFound((list) => (list.includes(next.id) ? list : [...list, next.id]));
    }
  }, []);

  return (
    <main className="relative h-dvh w-screen touch-none">
      <KeyboardControls map={keys}>
        <Canvas shadows camera={{ position: [0, 9, 11], fov: 50 }} onCreated={() => setReady(true)}>
          <World />
          <Player active={started} onZone={enterZone} />
        </Canvas>
      </KeyboardControls>

      {started ? (
        <Hud zone={zone} found={found} />
      ) : (
        <StartScreen ready={ready} onStart={() => setStarted(true)} />
      )}

      <Footer />
    </main>
  );
}
