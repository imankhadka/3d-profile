import { profile } from "../data/profile";

export default function Footer() {
  return (
    <footer className="pointer-events-none absolute bottom-1 right-2 z-30 rounded bg-slate-900/80 px-2 py-1 font-mono text-xs text-white">
      {profile.footer}
    </footer>
  );
}
