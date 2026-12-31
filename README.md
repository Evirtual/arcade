<div align="center">

<img src="icon-192.png" width="112" alt="">

# Arcade

Seven free games in one arcade room

[![Deploy](https://github.com/Evirtual/arcade/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Evirtual/arcade/actions/workflows/deploy.yml) [![Games](https://img.shields.io/badge/games-7-8a63d2)](https://arcade.edgarasneverdauskas.com/) [![Play](https://img.shields.io/badge/play-in%20your%20browser-e0b450)](https://arcade.edgarasneverdauskas.com/)

[**Open the arcade**](https://arcade.edgarasneverdauskas.com/) · [How it was made](https://articles.edgarasneverdauskas.com/arcade-week/)

</div>

One cabinet for each game, in that game's own colours. Tap one to play, in the browser or as an Android app. All of it is free, with no ads and nothing to buy.

## Games

<table>
<tr><th width="280">Game</th><th width="280">What it is</th><th width="280">Code</th></tr>
<tr><td><a href="https://pebbletide.edgarasneverdauskas.com/">Pebble Tide</a></td><td>Match-3 puzzle</td><td><a href="https://github.com/Evirtual/pebble-tide">pebble-tide</a></td></tr>
<tr><td><a href="https://lilaclantern.edgarasneverdauskas.com/">Lilac Lantern</a></td><td>Escape room</td><td><a href="https://github.com/Evirtual/lilac-lantern">lilac-lantern</a></td></tr>
<tr><td><a href="https://jadelattice.edgarasneverdauskas.com/">Jade Lattice</a></td><td>Sudoku</td><td><a href="https://github.com/Evirtual/jade-lattice">jade-lattice</a></td></tr>
<tr><td><a href="https://chimerush40.edgarasneverdauskas.com/">Chime Rush 40</a></td><td>Slot machine</td><td><a href="https://github.com/Evirtual/chime-rush-40">chime-rush-40</a></td></tr>
<tr><td><a href="https://velvetriver.edgarasneverdauskas.com/">Velvet River</a></td><td>Texas Hold’em</td><td><a href="https://github.com/Evirtual/velvet-river">velvet-river</a></td></tr>
<tr><td><a href="https://nightcap.edgarasneverdauskas.com/">Nightcap</a></td><td>Blackjack</td><td><a href="https://github.com/Evirtual/nightcap">nightcap</a></td></tr>
<tr><td><a href="https://luckyfoil.edgarasneverdauskas.com/">Lucky Foil</a></td><td>Scratch cards</td><td><a href="https://github.com/Evirtual/lucky-foil">lucky-foil</a></td></tr>
</table>

The slot machine, poker, blackjack and scratch cards use play credit only: no real money goes in or comes out.

## For developers

Plain HTML, CSS and JavaScript, with no build step.

```
py -m http.server 5230 --bind 127.0.0.1
```

Then open http://127.0.0.1:5230/. Icons, screen sizes, search and publishing: [DETAILS.md](DETAILS.md)
