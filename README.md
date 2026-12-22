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
