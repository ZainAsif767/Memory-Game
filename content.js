/** Each name is also the filename of its illustration, without the .png extension. */
export const animals = [
  "bee", "chameleon", "cockatoo", "crocodile", "frog", "gorilla",
  "macaw", "monkey", "piranha", "sloth", "tiger", "toucan",
];

/** @typedef {{name: string, pairs: number, columns: number}} Mode */

/** @type {Mode[]} */
export const modes = [
  { name: "Easy", pairs: 6, columns: 4 },
  { name: "Classic", pairs: 8, columns: 4 },
  { name: "Expert", pairs: 12, columns: 6 },
];

export const defaultMode = modes[1];

export const instructions = [
  "Flip two tiles to see who’s hiding. That’s one move.",
  "Matching animals stay face up. Remember where the others hide.",
  "Find every pair in as few moves as you can.",
];
