import { profile } from "../data/profile";

export default function Footer() {
  return (
    <footer className="absolute bottom-1 right-2 z-30">
      <a
        href={profile.footerLink}
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded bg-slate-900/80 px-2 py-1 font-mono text-xs text-white hover:underline"
      >
        {profile.footer}
      </a>
    </footer>
  );
}
