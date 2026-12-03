"use client";

import dynamic from "next/dynamic";

// The 3D game only runs in the browser, so server rendering is turned off.
const Game = dynamic(() => import("../components/Game"), { ssr: false });

export default function Home() {
  return <Game />;
}
