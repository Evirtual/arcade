# Arcade

An arcade room for seven free-play games: one cabinet per game, each in that game's own colours, and a tap opens the
game's live page on GitHub Pages. Plain HTML, CSS and JS with no build step.

| Cabinet | Game | Live page |
| --- | --- | --- |
| Nightcap 21 | Blackjack | https://evirtual.github.io/nightcap-21/ |
| Velvet River 6 | Texas Hold'em | https://evirtual.github.io/velvet-river-6/ |
| Chime Rush 40 | Slot machine | https://evirtual.github.io/chime-rush-40/ |
| Lucky Foil 5 | Scratch cards | https://evirtual.github.io/lucky-foil-5/ |
| Jade Lattice 9 | Sudoku | https://evirtual.github.io/jade-lattice-9/ |
| Lilac Lantern 18 | Escape room | https://evirtual.github.io/lilac-lantern-18/ |
| Pebble Tide 3 | Match-3 puzzle | https://evirtual.github.io/pebble-tide-3/ |

## Run locally

```
py -m http.server 5230 --bind 127.0.0.1
```

Then open http://127.0.0.1:5230/.

## Icons

`icons/` holds each game's real icon, copied from its repo next to this one and scaled to 384 px. After a game
changes its icon, run `py tools/sync-icons.py` (needs Pillow).

## Motion

Bulbs chase round each marquee, the sign flickers, icons bob, cabinets slide in as they scroll into view, and a
tapped screen flashes before the game opens. With "reduce motion" turned on in the system settings, all of it stops.

## Icons, social preview and search

- `favicon.svg` is the source for the favicon (`favicon.ico`), the app icons (`icon-192.png`, `icon-512.png`,
  `icon-maskable-512.png`, `apple-touch-icon.png`). `tools/render/og.html` is the source for `og-image.jpg`, the
  1200 x 630 picture shown when the link is shared. To rebuild them all, serve the repo on port 5230 and run
  `sh tools/render/build.sh` (needs Microsoft Edge and Pillow). Rebuild after a game changes its icon, since the
  social picture shows all seven.
- `index.html` has the description, Open Graph and Twitter card tags, and JSON-LD listing the seven games.
- The site's address (`https://evirtual.github.io/arcade/`) is written in the canonical link, `og:url`, `og:image`,
  `twitter:image`, the JSON-LD, `robots.txt` and `sitemap.xml`. Change them all together when the subdomain goes live.
- Crawlers only read `robots.txt` at the root of a domain, so it does nothing at `evirtual.github.io/arcade/` and
  starts to count on the subdomain. Until then, submit `sitemap.xml` in Google Search Console.

## Screen sizes

`tools/layout-check.js` checks the page at the current window size: nothing off screen or scrolling sideways, each
row of cabinets centred (a short last row too), every cabinet fits in the window, text fits its box, and no word sits
alone on a last line. Paste into the console, or run it from a test driver:
`(0, eval)(await (await fetch('tools/layout-check.js')).text())`. On 2026-12-24 it passed at all 27 sizes in the
shared screen-size list (phones upright and sideways, tablets, folding phones, laptops, monitors up to 3440 x 1440).
Short sideways screens get lying-down cabinets; monitors from 1900 px wide get the room one size up.
