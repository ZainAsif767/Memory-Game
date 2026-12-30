# Wild Pairs

An illustrated animal memory game by [Zain Asif](https://github.com/ZainAsif767). Turn over two paw prints at a time and find every matching pair. Try the six-pair warmup, the original eight-pair board, or twelve pairs on Expert.

![Wild Pairs with a tiger and toucan framing the game board](social.png)

## Play

Choose any tile to start the clock. Use a mouse, touch, or the arrow keys and Enter or Space. Open **New game** to change the board. **Best scores** ranks rounds by fewest moves, then by fastest time. Scores stay in this browser.

## Run locally

Serve this folder over HTTP so the browser can load ES modules.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Run `node --test` with Node 24 to check the game rules. There are no install or build steps.

## Inside the redesign

- A single round state tracks the shuffled deck, exposed tiles and matches. A second click on one tile cannot score a pair. A missed turn blocks the board until both tiles turn back.
- The timer measures elapsed time, pausing when you open a dialog or switch tabs. Starting over cancels the previous round’s pending updates.
- The original animal PNGs sit behind illustrated tiles. The jungle uses layered SVG artwork, local fonts and a reduced-motion mode. Optional tap sounds use Web Audio and start muted.

Deploy the folder as a static site. If hosting away from the original Netlify URL, update the canonical, social and sitemap URLs. Font licenses are included in `fonts/`.
