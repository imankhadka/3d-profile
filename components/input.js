// Shared between the 3D world and the screen controls.
// joystick: on-screen joystick, -1 to 1. ride: set to true to get on or off a bike.
export const joystick = { x: 0, y: 0 };
export const controls = { ride: false };

// Where things are, for the map. The player and ball update this every frame.
export const tracker = { x: 0, z: 0, angle: 0, vehicles: {}, ball: null };
