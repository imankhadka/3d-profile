import "./globals.css";
import { profile } from "../data/profile";

export const metadata = {
  title: `${profile.name} | 3D Profile`,
  description: `${profile.name}, ${profile.title}`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
