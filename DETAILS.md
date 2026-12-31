# Arcade: the details

How the arcade works inside. The short version is in the [README](README.md).

## Game icons

`icons/` holds each game's real icon, copied from its repo next to this one and scaled to 384 px. After a game
changes its icon, run `py tools/sync-icons.py` (needs Pillow).

## Motion

Bulbs chase round each marquee, the sign flickers, icons bob, cabinets slide in as they scroll into view, and a
tapped screen flashes before the game opens. With "reduce motion" turned on in the system settings, all of it stops.

## Icons, social preview and search

- `favicon.svg` is the source for the favicon (`favicon.ico`), the app icons (`icon-88-192.png`, `icon-88-512.png`,
  `icon-maskable-88-512.png`: the frame's corners at 88% of the circle Android shows, the safe ring all the arcade's icons
  share; `apple-touch-icon.png` at full size; the older `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and the
  `-82-` files stay for phones holding an older manifest). `tools/render/og.html` is the source for `og-image.jpg`, the
  1200 x 630 picture shown when the link is shared. To rebuild them all, serve the repo on port 5230 and run
  `sh tools/render/build.sh` (needs Microsoft Edge and Pillow). Rebuild after a game changes its icon, since the
  social picture shows all seven.
- `index.html` has the description, Open Graph and Twitter card tags, and JSON-LD listing the seven games.
- The site's address (`https://arcade.edgarasneverdauskas.com/`) is written in the canonical link, `og:url`, `og:image`,
  `twitter:image`, the JSON-LD, `robots.txt` and `sitemap.xml`. Change them all together if the address changes.
- `robots.txt` keeps crawlers out of `/tools/` and names the sitemap.

## Screen sizes

`tools/layout-check.js` checks the page at the current window size: nothing off screen or scrolling sideways, each
row of cabinets centred (a short last row too), every cabinet fits in the window, text fits its box, and no word sits
alone on a last line. Paste into the console, or run it from a test driver:
`(0, eval)(await (await fetch('tools/layout-check.js')).text())`. On 2026-12-24 it passed at all 27 sizes in the
shared screen-size list (phones upright and sideways, tablets, folding phones, laptops, monitors up to 3440 x 1440).
Short sideways screens get lying-down cabinets; monitors from 1900 x 1000 get the room one size up, from 2400 x 1300 one more.

## Finding a game, and Details

Each cabinet's info button turns it round to its back (facts and links); Escape or the back arrow turns it back.

The row under the sign has a search field and a Details switch. The field shows only the cabinets that match as you
type: by name, type and the words in each cabinet's `data-find` (words people use, such as puzzle, cards, slots,
poker, which must be true for that game). Capitals, accents, apostrophes and hyphens do not matter, and one typing
mistake in a word of 4 to 6 letters (two from 7) still finds it. Every word typed must match. While searching, the line under
it says how many show ("2 of 7 games"); with none, a sentence and a button show all seven again. The X and Escape
clear it. Its line is kept empty otherwise, so the cabinets never move down.

Details is on only while every cabinet in sight is turned round: on turns them all to their backs, off to their
fronts, 70 ms apart, those in sight first (each turn's restyling gets a frame of its own on slow phones). Cabinets
that come back when a search is cleared follow the switch. Nothing is remembered between visits, and without
JavaScript the row is not there (the inline script in the head keeps its room from the first paint).

`tools/finder-check.js` types every word and typing mistake it knows, clears, finds nothing, turns while searching and
checks what shows, the count, what is read out, the switch's state against the cabinets, inert faces and that the
cabinets never move: on a freshly loaded page, `await (0, eval)(await (await fetch('tools/finder-check.js')).text())`,
then reload.

## Publish

A push to `main` deploys. Each deploy fetches the latest Android test app of every game from its GitHub release, serves it under
`/apk/` and writes its version on the back of the cabinet. After a new app release, run the Deploy workflow again. If an app cannot
be fetched or its version does not match, the live page stays as it was.
