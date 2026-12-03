import { useEffect, useState } from "react";
import { profile } from "../data/profile";
import Joystick from "./Joystick";
import MiniMap from "./MiniMap";
import { controls } from "./input";
import { sound } from "./sound";
import { levelFor, levelStart } from "./xp";

export default function Hud({ zone, found, xp, toasts, riding, stadium, goals, goalTime, onExit }) {
  const [closed, setClosed] = useState(null);
  const [muted, setMuted] = useState(sound.muted);
  const [cheering, setCheering] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const total = profile.zones.length;
  const level = levelFor(xp);
  const from = levelStart(level);
  const to = levelStart(level + 1);
  const percent = ((xp - from) / (to - from)) * 100;
  const levelUp = toasts.find((t) => t.big);

  // forget the closed popup after leaving that zone
  if (closed && closed !== zone?.id) setClosed(null);

  // show "GOOOAL!" for a moment after each goal
  useEffect(() => {
    if (!goalTime) return;
    setCheering(true);
    const timer = setTimeout(() => setCheering(false), 2500);
    return () => clearTimeout(timer);
  }, [goalTime]);

  // M opens and closes the map, Escape closes it
  useEffect(() => {
    function onKey(e) {
      if (e.key === "m" || e.key === "M") setMapOpen((open) => !open);
      if (e.key === "Escape") setMapOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* ---- level and XP ---- */}
      <div className="absolute left-3 top-3 z-10 w-56 rounded-xl bg-slate-900/80 p-3 font-mono text-sm text-white shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="rounded-md bg-yellow-400 px-2 py-0.5 font-black text-slate-900">LV {level}</span>
          <span className="font-bold">{xp} XP</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded bg-slate-700">
          <div className="h-full bg-linear-to-r from-yellow-300 to-orange-500 transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-300">{to - xp} XP to level {level + 1}</p>
        <p className="mt-2 text-xs">
          🗺️ Zones found: {found.length}/{total} {found.length === total && "🏆"}
        </p>
        {stadium && (
          <div className="mt-2 rounded-lg bg-slate-800 p-2">
            <p className="font-bold">Level 2: Stadium · ⚽ {goals}</p>
            <button onClick={onExit} className="mt-1 cursor-pointer rounded bg-white px-2 py-1 text-xs font-bold text-slate-900">
              ← Back to world
            </button>
          </div>
        )}
        <p className="mt-2 text-xs text-slate-300">Enter: ride · M: map · Click your character!</p>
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

      {/* ---- minimap: click to open the big map ---- */}
      <button onClick={(e) => { setMapOpen(true); e.currentTarget.blur(); }} className="absolute right-3 top-3 z-10 cursor-pointer rounded-full border-4 border-white/80 shadow-xl" aria-label="Open map">
        <MiniMap stadium={stadium} found={found} size={320} className="block size-28 rounded-full sm:size-40" />
      </button>

      {/* ---- zone popup ---- */}
      {zone && closed !== zone.id && (
        <div className="absolute right-3 top-36 z-10 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border-4 bg-white p-4 text-slate-900 shadow-xl sm:top-48" style={{ borderColor: zone.color }}>
          <button aria-label="Close" onClick={(e) => { setClosed(zone.id); e.currentTarget.blur(); }} className="float-right cursor-pointer px-1 font-bold">
            ✕
          </button>
          <h2 className="text-lg font-black">
            {zone.icon} {zone.label}
          </h2>
          <p className="mt-1">{zone.text}</p>
          {zone.links?.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="mt-2 block font-bold text-blue-700 underline">
              {link.label}
            </a>
          ))}
        </div>
      )}

      {/* ---- "+XP" messages ---- */}
      <div className="pointer-events-none absolute bottom-44 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1">
        {toasts
          .filter((t) => !t.big)
          .map((t) => (
            <p key={t.id} className="whitespace-nowrap rounded-full bg-yellow-400 px-3 py-1 text-sm font-bold text-slate-900 shadow-lg">
              {t.text}
            </p>
          ))}
      </div>

      {levelUp && (
        <div className="pointer-events-none absolute inset-x-0 top-[40%] z-20 text-center">
          <p className="animate-bounce text-5xl font-black text-yellow-300 drop-shadow-[0_4px_0_rgba(0,0,0,0.6)] sm:text-7xl">{levelUp.text}</p>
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
        {riding === "cycle" ? "🚲" : "🏍️"} {riding ? "Get off" : "Ride"} (Enter)
      </button>

      <Joystick />

      {/* ---- the big map ---- */}
      {mapOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={() => setMapOpen(false)}>
          <div className="w-full max-w-xl rounded-2xl bg-slate-900 p-4 font-mono text-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-black">🗺️ {stadium ? "Stadium" : "World map"}</h2>
              <button onClick={() => setMapOpen(false)} className="cursor-pointer rounded bg-white px-3 py-1 font-bold text-slate-900">
                ✕ Close (M)
              </button>
            </div>
            <MiniMap stadium={stadium} found={found} big size={800} className="block aspect-square w-full rounded-xl" />
            <div className="mt-3 grid grid-cols-2 gap-1 text-sm sm:grid-cols-3">
              {profile.zones.map((z) => (
                <p key={z.id} className={found.includes(z.id) ? "" : "text-slate-500"}>
                  {found.includes(z.id) ? `✅ ${z.icon || ""} ${z.label}` : "❔ Not found yet"}
                </p>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">🟡 You · 🏍️ Dirt bike · 🚲 Bicycle</p>
          </div>
        </div>
      )}
    </>
  );
}
