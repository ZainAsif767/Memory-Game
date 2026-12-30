import { animals } from "./content.js";

/** @typedef {import("./content.js").Mode} Mode */
/** @typedef {{moves:number, seconds:number}} Score */

/** @param {string[]} items */
function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** @param {Mode} mode */
export function deal(mode) {
  const selection = shuffled(animals).slice(0, mode.pairs);
  return {
    mode,
    deck: shuffled([...selection, ...selection]),
    moves: 0,
    open: /** @type {number[]} */ ([]),
    matched: /** @type {number[]} */ ([]),
  };
}

/** @typedef {ReturnType<typeof deal>} Game */

/** @param {Game} game */
export function won(game) {
  return game.matched.length === game.deck.length;
}

/**
 * An unchanged game signals an ignored click. Two open tiles mean a miss
 * and block the next turn until the caller hides them.
 * @param {Game} game
 * @param {number} index
 */
export function flip(game, index) {
  const { open, matched, deck } = game;
  if (!deck[index] || open.length === 2 || open.includes(index) || matched.includes(index)) {
    return game;
  }
  if (!open.length) return { ...game, open: [index] };

  const moves = game.moves + 1;
  const pair = [open[0], index];
  return deck[open[0]] === deck[index]
    ? { ...game, moves, open: [], matched: [...matched, ...pair] }
    : { ...game, moves, open: pair };
}

/** @param {Game} game */
export function conceal(game) {
  return game.open.length === 2 ? { ...game, open: [] } : game;
}

/**
 * @param {Score} score
 * @param {Score | undefined} best
 */
export function beats(score, best) {
  return !best || score.moves < best.moves ||
    (score.moves === best.moves && score.seconds < best.seconds);
}

/** @param {number} seconds */
export function formatTime(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map(value => String(value).padStart(2, "0")).join(":");
}
