import { useEffect, useState } from "react";
import { profile } from "../data/profile";
import Joystick from "./Joystick";
import { controls } from "./input";
import { sound } from "./sound";

export default function Hud({ zone, found, riding, stadium, goals, goalTime, onExit }) {
  const [closed, setClosed] = useState(null);
  const [muted, setMuted] = useState(sound.muted);
  const [cheering, setCheering] = useState(false);
  const total = profile.zones.length;
  const percent = (found.length / total) * 100;

  // forget the closed popup after leaving that zone
  if (closed && closed !== zone?.id) setClosed(null);

  // show "GOOOAL!" for a moment after each goal
  useEffect(() => {
    if (!goalTime) return;
    setCheering(true);
    const timer = setTimeout(() => setCheering(false), 2500);
    return () => clearTimeout(timer);
  }, [goalTime]);

  return (
    <>
      <div className="absolute left-3 top-3 z-10 w-56 rounded-xl bg-slate-900/80 p-3 font-mono text-sm text-white shadow-lg backdrop-blur">
        <p className="font-bold">XP: {found.length}/{total} zones</p>
        <div className="mt-1 h-3 overflow-hidden rounded bg-slate-700">
          <div className="h-full bg-linear-to-r from-yellow-300 to-orange-500 transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-300">
          {found.length === total ? "🏆 All zones discovered!" : "Explore with WASD, arrows or joystick"}
        </p>
        <p className="mt-1 text-xs text-slate-300">Enter: ride bike · Click your character!</p>
        <button
          onClick={(e) => {
            sound.muted = !muted;
            setMuted(!muted);
            e.currentTarget.blur();
          }}
          className="mt-2 cursor-pointer rounded bg-slate-700 px-2 py-1 text-xs"
        >
          {muted ? "🔇 Sound off" : "🔊 Sound on"}
        </button>
      </div>

      {zone && closed !== zone.id && (
        <div className="absolute right-3 top-28 z-10 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border-4 bg-white p-4 text-slate-900 shadow-xl sm:top-3" style={{ borderColor: zone.color }}>
          <button aria-label="Close" onClick={(e) => { setClosed(zone.id); e.currentTarget.blur(); }} className="float-right cursor-pointer px-1 font-bold">
            ✕
          </button>
          <h2 className="text-lg font-black">{zone.label}</h2>
          <p className="mt-1">{zone.text}</p>
          {zone.links?.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="mt-2 block font-bold text-blue-700 underline">
              {link.label}
            </a>
          ))}
        </div>
      )}

      {stadium && (
        <div className="absolute right-3 top-3 z-10 rounded-xl bg-slate-900/80 p-3 text-right font-mono text-white shadow-lg backdrop-blur">
          <p className="font-bold">Level 2: Stadium</p>
          <p className="text-2xl font-black text-yellow-400">⚽ {goals}</p>
          <button onClick={onExit} className="mt-1 cursor-pointer rounded bg-white px-3 py-1 text-sm font-bold text-slate-900">
            ← Back to world
          </button>
        </div>
      )}

      {cheering && (
        <div className="pointer-events-none absolute inset-x-0 top-1/4 z-20 text-center">
          <p className="animate-bounce text-6xl font-black text-yellow-300 drop-shadow-[0_4px_0_rgba(0,0,0,0.6)] sm:text-8xl">GOOOAL! ⚽</p>
        </div>
      )}

      <button
        onClick={(e) => {
          controls.ride = true;
          e.currentTarget.blur();
        }}
        className="absolute bottom-10 right-4 z-10 cursor-pointer rounded-full bg-orange-500 px-5 py-3 font-bold text-white shadow-lg"
      >
        🏍️ {riding ? "Get off" : "Ride"} (Enter)
      </button>

      <Joystick />
    </>
  );
}
