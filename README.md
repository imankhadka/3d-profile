# Iman Khadka: 3D Profile

A small 3D game-like profile website built with Next.js, React Three Fiber, drei and Tailwind CSS.

## Run it

You need [Node.js](https://nodejs.org) (LTS version).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Controls

- Desktop: WASD or arrow keys
- Phone or tablet: on-screen joystick
- Enter (or the Ride button): get on the nearest bike, Enter again to get off.
  The dirt bike starts beside you; the bicycle waits by the riding track.
- Ride over the wooden bumps on the riding track to jump
- M, or click the round minimap: open the big map. Zones show "?" until you find them
- Earn XP and level up by finding zones, scoring goals, jumping ramps and trying new things
  (the amounts are in `components/xp.js`)
- Click your character: hello, somersault, jump, angry
- Click a tree or the ball to hear a sound
- Walk into the football zone to enter the stadium, then kick the ball into a goal for the crowd to cheer
- Visit all five zones to fill the XP bar

## Edit it

| What | Where |
| --- | --- |
| Text, links, zone positions, footer, team name | `data/profile.js` |
| Shapes of the character, bike, trees and buildings | `components/Models.js` |
| The open world and each zone | `components/World.js` |
| Soccer stadium, crowd and confetti | `components/Stadium.js` |
| Ball physics | `components/Ball.js` |
| Walking and bike speed, character actions, camera | `components/Player.js` |
| Sound effects | `components/sound.js` |

All sounds are generated in code, so there are no audio files.

## Using downloaded models

The built-in models are made from simple shapes. To replace the character or bike, download a CC0 `.glb` model
(for example from Kenney, Quaternius or Poly Pizza), put it in `public/models/`, and set its path in
`data/profile.js`. You may need to adjust the model's size in an editor first. Check each model's license.
