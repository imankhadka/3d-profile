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
- Enter (or the Ride button): get on or off the dirt bike
- Click your character: hello, somersault, jump, angry
- Click a tree or a ball to hear a sound
- Reach the football zone to enter the stadium, then walk or ride into the ball to score
- Visit all five zones to fill the XP bar

## Edit it

| What | Where |
| --- | --- |
| Text, links, zone positions | `data/profile.js` |
| Shapes of the models | `components/Models.js` |
| Layout of each zone | `components/World.js` |
| Walking and bike speed, character actions, camera | `components/Player.js` |
| Sound effects | `components/sound.js` |
| Soccer stadium | `components/Stadium.js` |

## Using downloaded models

The built-in models are made from simple shapes. To replace the character or bike, download a CC0 `.glb` model
(for example from Kenney, Quaternius or Poly Pizza), put it in `public/models/`, and set its path in
`data/profile.js`. You may need to adjust the model's size in an editor first. Check each model's license.
