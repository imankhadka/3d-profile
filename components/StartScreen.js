import { useEffect, useState } from "react";
import { profile } from "../data/profile";

export default function StartScreen({ ready, onStart }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setProgress((p) => Math.min(100, p + 4)), 50);
    return () => clearInterval(timer);
  }, []);

  // wait at 90% until the 3D scene is ready
  const shown = ready ? progress : Math.min(progress, 90);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-slate-900 p-6 text-center font-mono text-white">
      <h1 className="text-4xl font-black sm:text-6xl">{profile.name}</h1>
      <p className="text-sky-300">{profile.title}</p>
      {shown < 100 ? (
        <div className="w-64">
          <div className="h-4 overflow-hidden rounded border-2 border-white">
            <div className="h-full bg-green-400" style={{ width: `${shown}%` }} />
          </div>
          <p className="mt-2">Loading... {shown}%</p>
        </div>
      ) : (
        <button autoFocus onClick={onStart} className="animate-pulse cursor-pointer rounded-lg bg-yellow-400 px-8 py-3 text-xl font-bold text-slate-900">
          ▶ PRESS START
        </button>
      )}
    </div>
  );
}
