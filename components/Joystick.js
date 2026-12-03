// On-screen joystick, only shown on touch screens.
import { useEffect, useState } from "react";
import { joystick } from "./input";

const MAX = 40; // how far the knob can move, in pixels

export default function Joystick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function move(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    let x = e.clientX - (box.left + box.width / 2);
    let y = e.clientY - (box.top + box.height / 2);
    const length = Math.hypot(x, y);
    if (length > MAX) {
      x = (x / length) * MAX;
      y = (y / length) * MAX;
    }
    joystick.x = x / MAX;
    joystick.y = y / MAX;
    setKnob({ x, y });
  }

  function stop() {
    joystick.x = 0;
    joystick.y = 0;
    setKnob({ x: 0, y: 0 });
  }

  useEffect(() => stop, []);

  return (
    <div
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      className="absolute bottom-8 left-8 z-10 hidden h-32 w-32 touch-none items-center justify-center rounded-full border-4 border-white/70 bg-slate-900/40 pointer-coarse:flex"
    >
      <div className="pointer-events-none h-14 w-14 rounded-full bg-white/90" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}
