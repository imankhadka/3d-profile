// The map, drawn on a 2D canvas many times a second.
// Small and round in the corner, or big when opened.
import { useEffect, useRef } from "react";
import { profile } from "../data/profile";
import { tracker } from "./input";

const VEHICLE_ICONS = { dirt: "🏍️", cycle: "🚲" };

function draw(canvas, { stadium, found, big }) {
  const g = canvas.getContext("2d");
  const size = canvas.width;
  const extent = stadium ? 20 : 27; // how much of the world fits, from the middle to the edge
  const scale = size / (extent * 2);
  const at = (x, z) => [size / 2 + x * scale, size / 2 + z * scale];
  const font = (px) => `bold ${px}px system-ui, sans-serif`;

  g.save();
  g.clearRect(0, 0, size, size);
  if (!big) {
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    g.clip();
  }
  g.fillStyle = "#4d7c3a";
  g.fillRect(0, 0, size, size);
  g.textAlign = "center";
  g.textBaseline = "middle";

  if (stadium) {
    // stands, pitch, lines and goals
    g.fillStyle = "#94a3b8";
    g.fillRect(...at(-17, -16.5), 34 * scale, 5 * scale);
    g.fillRect(...at(-21, -10), 5 * scale, 20 * scale);
    g.fillRect(...at(16, -10), 5 * scale, 20 * scale);
    g.fillStyle = "#2f9e44";
    g.fillRect(...at(-14, -9), 28 * scale, 18 * scale);
    g.strokeStyle = "white";
    g.lineWidth = Math.max(1, scale * 0.25);
    g.strokeRect(...at(-14, -9), 28 * scale, 18 * scale);
    g.beginPath();
    g.moveTo(...at(0, -9));
    g.lineTo(...at(0, 9));
    g.stroke();
    g.beginPath();
    g.arc(...at(0, 0), 2.5 * scale, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "white";
    g.fillRect(...at(-15.5, -2.5), 1.5 * scale, 5 * scale);
    g.fillRect(...at(14, -2.5), 1.5 * scale, 5 * scale);
    if (tracker.ball) {
      g.beginPath();
      g.arc(...at(...tracker.ball), Math.max(3, scale * 0.6), 0, Math.PI * 2);
      g.fillStyle = "white";
      g.fill();
      g.strokeStyle = "#111827";
      g.lineWidth = 2;
      g.stroke();
    }
  } else {
    // forest outside the fence
    g.fillStyle = "#2f5e2a";
    g.fillRect(0, 0, size, size);
    g.fillStyle = "#4d7c3a";
    g.fillRect(...at(-23, -23), 46 * scale, 46 * scale);
    g.strokeStyle = "#8b5a2b";
    g.lineWidth = Math.max(2, scale * 0.3);
    g.strokeRect(...at(-23, -23), 46 * scale, 46 * scale);

    // dirt paths
    g.strokeStyle = "#c9a876";
    g.lineWidth = 2 * scale;
    for (const zone of profile.zones) {
      g.beginPath();
      g.moveTo(...at(0, 0));
      g.lineTo(...at(...zone.position));
      g.stroke();
    }
    g.fillStyle = "#c9a876";
    g.beginPath();
    g.arc(...at(0, 0), 3.5 * scale, 0, Math.PI * 2);
    g.fill();

    // zones: coloured once discovered, a "?" until then
    for (const zone of profile.zones) {
      const [x, y] = at(...zone.position);
      const known = found.includes(zone.id);
      g.beginPath();
      g.arc(x, y, 3.2 * scale, 0, Math.PI * 2);
      g.fillStyle = known ? zone.color : "#475569";
      g.fill();
      g.strokeStyle = "white";
      g.lineWidth = Math.max(2, scale * 0.3);
      g.stroke();
      g.fillStyle = "white";
      g.font = font(3 * scale);
      g.fillText(known ? zone.icon || zone.label[0] : "?", x, y + scale * 0.2);
      if (big) {
        g.font = font(1.5 * scale);
        g.fillStyle = "white";
        g.fillText(known ? zone.label : "???", x, y + 4.7 * scale);
      }
    }
  }

  // parked bikes
  g.font = font(Math.max(14, 2.2 * scale));
  for (const [id, spot] of Object.entries(tracker.vehicles)) {
    if (spot) g.fillText(VEHICLE_ICONS[id] || "🚲", ...at(...spot));
  }

  // you: an arrow pointing the way you face
  g.translate(...at(tracker.x, tracker.z));
  g.rotate(Math.PI - tracker.angle);
  const s = Math.max(1, size / 220) * (big ? 1.2 : 1);
  g.beginPath();
  g.moveTo(0, -11 * s);
  g.lineTo(8 * s, 9 * s);
  g.lineTo(0, 4 * s);
  g.lineTo(-8 * s, 9 * s);
  g.closePath();
  g.fillStyle = "#facc15";
  g.fill();
  g.strokeStyle = "#111827";
  g.lineWidth = 2 * s;
  g.stroke();
  g.restore();

  // north marker
  g.font = font(Math.max(12, size / 16));
  g.fillStyle = "white";
  g.textAlign = "center";
  g.fillText("N", size / 2, size / 14);
}

// size: drawing size in pixels. The page can show it smaller with CSS.
export default function MiniMap({ stadium, found, big = false, size, className, onClick }) {
  const canvas = useRef();

  useEffect(() => {
    let frame;
    const loop = () => {
      draw(canvas.current, { stadium, found, big });
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [stadium, found, big]);

  return <canvas ref={canvas} width={size} height={size} onClick={onClick} className={className} />;
}
