// Edit this file to change the text and links on the website.
export const profile = {
  name: "Iman Khadka",
  title: "Beginner Web Developer",
  footer: "Designed and developed by MNZ",
  footerLink: "https://khadka-manish.com.np",
  teamName: "Iman FC", // shown on the stadium scoreboard

  // Each zone: its map icon, where it is [x, z], its popup text, and optional links.
  zones: [
    {
      id: "about",
      icon: "📋",
      label: "About Me",
      position: [0, -10],
      color: "#f59e0b",
      text: "Hi! I'm Iman Khadka, a beginner web developer. I like watching football, anime, reading manga and riding.",
    },
    {
      id: "football",
      icon: "⚽",
      label: "Football",
      position: [-14, -2],
      color: "#22c55e",
      text: "I love watching football. Come and play in the stadium!",
    },
    {
      id: "anime",
      icon: "🎌",
      label: "Anime & Manga",
      position: [14, -2],
      color: "#ec4899",
      text: "I enjoy watching anime and reading manga.",
    },
    {
      id: "riding",
      icon: "🏍️",
      label: "Riding",
      position: [-9, 12],
      color: "#3b82f6",
      text: "Riding is one of my favourite hobbies. Press Enter by your dirt bike and jump the ramps!",
    },
    {
      id: "contact",
      icon: "📬",
      label: "Contact",
      position: [10, 12],
      color: "#ef4444",
      text: "Come and say hello!",
      // Add more like: { label: "Instagram", url: "https://instagram.com/yourname" }
      links: [{ label: "GitHub", url: "https://github.com/imankhadka" }],
    },
  ],

  // Optional: put a .glb file in public/models and write its path here,
  // for example "/models/bike.glb". Leave "" to use the built-in model.
  models: {
    player: "",
    bike: "",
  },
};
