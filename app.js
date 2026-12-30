import {
  defaultMode, helpPanel, messages, modes, newGamePanel,
  scoreText, scoresPanel, tileLabel, winPanel,
} from "./content.js";
import { beats, conceal, deal, flip, formatTime, won } from "./game.js";

/** @typedef {import("./content.js").Mode} Mode */
/** @typedef {import("./game.js").Score} Score */

const board = document.getElementById("board");
const panel = /** @type {HTMLDialogElement} */ (document.getElementById("panel"));
const template = /** @type {HTMLTemplateElement} */ (document.getElementById("tile"));
const announcement = document.getElementById("announcement");
const sound = document.getElementById("sound");
const clock = document.getElementById("time");
const moves = document.getElementById("moves");
const pairs = document.getElementById("pairs");

let game = deal(defaultMode);
/** @type {HTMLButtonElement[]} */
let tiles = [];
/** @type {number} */
let turnTimeout;
let elapsed = 0;
/** @type {number | null} */
let runningSince = null;
/** @type {number} */
let ticker;

// Only active play counts. Keep fractional seconds across pauses.
function seconds() {
  const active = runningSince === null ? 0 : performance.now() - runningSince;
  return Math.floor((elapsed + active) / 1000);
}

function tick() {
  const value = formatTime(seconds());
  if (clock.textContent !== value) clock.textContent = value;
}

function syncClock() {
  const started = game.moves > 0 || game.open.length > 0;
  const active = started && !won(game) && !panel.open && !document.hidden;
  if (active && runningSince === null) {
    runningSince = performance.now();
    ticker = window.setInterval(tick, 200);
  } else if (!active && runningSince !== null) {
    elapsed += performance.now() - runningSince;
    runningSince = null;
    clearInterval(ticker);
  }
  tick();
}
document.addEventListener("visibilitychange", syncClock);

/** @param {Mode} mode */
function scoreKey(mode) {
  return "wild-pairs.best." + mode.name;
}

/** @param {Mode} mode @returns {Score | undefined} */
function readScore(mode) {
  try {
    const score = JSON.parse(localStorage.getItem(scoreKey(mode)));
    if (Number.isSafeInteger(score?.moves) && score.moves >= mode.pairs &&
        Number.isSafeInteger(score.seconds) && score.seconds >= 0) return score;
  } catch { /* Storage may be blocked or corrupted. */ }
}

const best = new Map(modes.map(mode => [mode, readScore(mode)]));

/** @param {string} markup */
function show(markup) {
  panel.innerHTML = markup;
  panel.returnValue = "";
  panel.showModal();
  syncClock();
}

function chooseBoard() {
  show(newGamePanel(game.mode, !won(game) && !!(game.moves || game.open.length)));
}

document.getElementById("new-game").onclick = chooseBoard;
document.getElementById("help").onclick = () => show(helpPanel);
document.getElementById("scores").onclick = () => {
  show(scoresPanel(modes.map(mode => {
    const score = best.get(mode);
    return score ? scoreText(score.moves, formatTime(score.seconds)) : "";
  })));
};

panel.addEventListener("close", () => {
  if (panel.returnValue === "choose") return chooseBoard();
  const mode = modes.find(item => item.name === panel.returnValue);
  if (mode) {
    clearTimeout(turnTimeout);
    game = deal(mode);
    elapsed = 0;
    renderBoard();
    tiles[0].focus();
    announcement.textContent = mode.name + ". " + messages.newGame;
  }
  syncClock();
});

panel.onclick = event => {
  if (event.target === panel) panel.close();
};

/** @type {AudioContext | undefined} */
let audio;
// A short pitch drop and quick decay give each tile a wooden tap.
function tap(match = false) {
  if (!audio) return;
  const now = audio.currentTime;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(match ? 880 : 420, now);
  oscillator.frequency.exponentialRampToValueAtTime(120, now + .065);
  gain.gain.setValueAtTime(.11, now);
  gain.gain.exponentialRampToValueAtTime(.0001, now + (match ? .16 : .08));
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + .17);
}

sound.onclick = () => {
  if (audio) {
    audio.close();
    audio = undefined;
  } else {
    try {
      audio = new AudioContext();
      tap();
    } catch {
      announcement.textContent = messages.unavailable;
    }
  }
  sound.setAttribute("aria-pressed", String(!!audio));
};

function finish() {
  const completed = game;
  const { mode, moves } = completed;
  const score = { moves, seconds: seconds() };
  const record = beats(score, best.get(mode));
  if (record) {
    best.set(mode, score);
    try {
      localStorage.setItem(scoreKey(mode), JSON.stringify(score));
    } catch { /* Keep scores in memory if saving is unavailable. */ }
  }
  // Let the last match settle before displaying the result.
  function showResult() {
    if (game !== completed) return;
    if (panel.open) {
      panel.addEventListener("close", showResult, { once: true });
      return;
    }
    show(winPanel(mode, scoreText(moves, formatTime(score.seconds)), record));
  }
  turnTimeout = window.setTimeout(showResult, 580);
}

/** @param {number} index */
function play(index) {
  if (panel.open) return;
  const next = flip(game, index);
  if (next === game) return;
  game = next;
  syncClock();
  updateTiles();
  tap(!game.open.length);
  if (game.open.length === 2) {
    announcement.textContent = game.deck[index] + ". " + messages.miss;
    turnTimeout = window.setTimeout(() => {
      game = conceal(game);
      updateTiles();
    }, 900);
  } else {
    announcement.textContent = game.deck[index] + (game.open.length ? "" : ". " + messages.matched);
    if (won(game)) finish();
  }
}

function updateTiles() {
  moves.textContent = String(game.moves);
  pairs.textContent = game.matched.length / 2 + "/" + game.mode.pairs;
  tiles.forEach((tile, index) => {
    const matched = game.matched.includes(index);
    const open = game.open.includes(index);
    tile.classList.toggle("is-open", open);
    tile.classList.toggle("is-matched", matched);
    tile.setAttribute("aria-disabled", String(open || matched || game.open.length === 2));
    tile.setAttribute("aria-label", tileLabel(index + 1, matched || open ? game.deck[index] : "", matched));
  });
}

function renderBoard() {
  board.dataset.mode = game.mode.name;
  board.style.setProperty("--columns", String(game.mode.columns));
  tiles = game.deck.map((animal, index) => {
    const tile = /** @type {HTMLButtonElement} */ (template.content.firstElementChild.cloneNode(true));
    tile.querySelector("img").src = animal + ".png";
    tile.onclick = () => { if (tile.isConnected) play(index); };
    return tile;
  });
  board.replaceChildren(...tiles);
  updateTiles();
}

board.onkeydown = event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const index = tiles.indexOf(/** @type {HTMLButtonElement} */ (event.target));
  // Expert switches to four columns on portrait phones.
  const columns = Number(getComputedStyle(board).getPropertyValue("--columns"));
  const offsets = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -columns, ArrowDown: columns };
  if (index < 0 || !(event.key in offsets)) return;
  event.preventDefault();
  tiles[index + offsets[event.key]]?.focus();
};

renderBoard();
