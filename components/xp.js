// How much XP each thing gives. Change the numbers to level up faster or slower.
export const XP = {
  zone: 100, // discovering a zone
  goal: 50, // scoring in the stadium
  jump: 20, // jumping a ramp on a bike
  firstRide: 30, // riding each vehicle for the first time
  action: 10, // trying each character action for the first time
};

// XP needed to reach a level: level 1 = 0, level 2 = 100, level 3 = 300, level 4 = 600 ...
export function levelStart(level) {
  return 50 * (level - 1) * level;
}

export function levelFor(xp) {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  return level;
}
