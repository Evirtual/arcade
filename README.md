# Arcade

An arcade room for six free-play games: one cabinet per game, each in that game's own colours, and a tap opens the
game's live page on GitHub Pages. Plain HTML, CSS and JS with no build step.

| Cabinet | Game | Live page |
| --- | --- | --- |
| Nightcap 21 | Blackjack | https://evirtual.github.io/nightcap-21/ |
| Velvet River 6 | Texas Hold'em | https://evirtual.github.io/velvet-river-6/ |
| Chime Rush 40 | Slot machine | https://evirtual.github.io/chime-rush-40/ |
| Lucky Foil 5 | Scratch cards | https://evirtual.github.io/lucky-foil-5/ |
| Jade Lattice 9 | Sudoku | https://evirtual.github.io/jade-lattice-9/ |
| Lilac Lantern 18 | Escape room | https://evirtual.github.io/lilac-lantern-18/ |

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
  social picture shows all six.
- `index.html` has the description, Open Graph and Twitter card tags, and JSON-LD listing the six games.
- The site's address (`https://evirtual.github.io/arcade/`) is written in the canonical link, `og:url`, `og:image`,
  `twitter:image`, the JSON-LD, `robots.txt` and `sitemap.xml`. Change them all together when the subdomain goes live.
- Crawlers only read `robots.txt` at the root of a domain, so it does nothing at `evirtual.github.io/arcade/` and
  starts to count on the subdomain. Until then, submit `sitemap.xml` in Google Search Console.
