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

/** @param {number} position @param {string} animal @param {boolean} matched */
export function tileLabel(position, animal, matched) {
  return `Tile ${position}, ${animal || "face down"}${matched ? ", matched" : ""}`;
}

export const messages = {
  matched: "A pair!",
  miss: "No match. Try again.",
  record: "New best score!",
  newGame: "Flip a tile to start.",
  unavailable: "Sound isn’t available in this browser.",
};

/** @param {string} title @param {string} body */
function panelMarkup(title, body) {
  return `<form method="dialog">
    <h2 id="panel-title">${title}</h2>
    <button class="button button-icon dismiss" aria-label="Close" value="close">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      </svg>
    </button>
    ${body}
  </form>`;
}

export const helpPanel = panelMarkup("How to play", `
  <ol>${instructions.map(text => `<li>${text}</li>`).join("")}</ol>
  <p>Use the arrow keys to move and Space or Enter to flip a tile.</p>
  <button class="button button-primary" autofocus>Got it</button>`);

/** @param {Mode} current @param {boolean} inProgress */
export function newGamePanel(current, inProgress) {
  return panelMarkup("New game", `
    <p>${inProgress ? "Choose a board to replace this game." : "Choose a board."}</p>
    ${modes.map(mode => `
      <button class="button choice ${mode === current ? "button-primary" : ""}"
        value="${mode.name}" ${mode === current ? "autofocus" : ""}>
        ${mode.name}<span>${mode.pairs} pairs</span>
      </button>`).join("")}`);
}

/** @param {string[]} results */
export function scoresPanel(results) {
  return panelMarkup("Best scores", `
    <dl>${modes.map((mode, i) => `
      <div><dt>${mode.name}</dt><dd>${results[i] || "No score yet"}</dd></div>`).join("")}</dl>
    <p>Fewest moves wins. Time breaks ties.</p>
    <button class="button button-primary" autofocus>Got it</button>`);
}

/** @param {number} moves @param {string} time */
export function scoreText(moves, time) {
  return `${moves} moves · ${time}`;
}

/** @param {Mode} mode @param {string} score @param {boolean} record */
export function winPanel(mode, score, record) {
  return panelMarkup("You won!", `
    <p>All ${mode.pairs} pairs found on ${mode.name}.</p>
    <strong>${score}</strong>
    ${record ? `<p>${messages.record}</p>` : ""}
    <button class="button button-primary" value="${mode.name}" autofocus>Play again</button>
    <button class="button" value="choose">Change board</button>`);
}
