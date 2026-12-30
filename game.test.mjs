import test from "node:test";
import assert from "node:assert/strict";
import { animals, defaultMode, modes } from "./content.js";
import { beats, conceal, deal, flip, formatTime, won } from "./game.js";

for (const mode of modes) {
  test(`${mode.name} deals unique pairs and ends on the final match`, () => {
    let game = deal(mode);
    const { deck } = game;
    assert.equal(deck.length, mode.pairs * 2);
    assert.equal(new Set(deck).size, mode.pairs);
    for (const animal of new Set(deck)) {
      assert.ok(animals.includes(animal));
      assert.equal(deck.filter(name => name === animal).length, 2);
      const first = deck.indexOf(animal);
      const second = deck.lastIndexOf(animal);
      assert.ok(!won(game));
      game = flip(flip(game, first), second);
      assert.equal(flip(game, second), game);
      assert.equal(game.matched.length, game.moves * 2);
    }
    assert.ok(won(game));
    assert.equal(game.moves, mode.pairs);
  });
}

test("double taps and clicks during a miss do not spend a move", () => {
  const game = deal(defaultMode);
  const first = flip(game, 0);
  assert.equal(flip(first, 0), first);
  assert.equal(first.moves, 0);
  const second = game.deck.findIndex(name => name !== game.deck[0]);
  const miss = flip(first, second);
  assert.deepEqual(miss.open, [0, second]);
  assert.equal(flip(miss, second === 1 ? 2 : 1), miss);
  const next = conceal(miss);
  assert.equal(next.moves, 1);
  assert.deepEqual(next.open, []);
  assert.deepEqual(flip(next, 0).open, [0]);
  assert.deepEqual(game.open, []);
});

test("fewest moves wins with elapsed time breaking ties", () => {
  const best = { moves: 9, seconds: 30 };
  assert.ok(beats(best, undefined));
  assert.ok(beats({ moves: 8, seconds: 50 }, best));
  assert.ok(beats({ moves: 9, seconds: 29 }, best));
  assert.ok(!beats(best, best));
  assert.ok(!beats({ moves: 10, seconds: 15 }, best));
});

test("the clock carries seconds into minutes", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(59), "00:59");
  assert.equal(formatTime(60), "01:00");
  assert.equal(formatTime(6001), "100:01");
});
