# Lantern Sea

A tiny voyage for Will. Open **index.html** in a current browser on a phone, tablet or computer. It works offline. You can copy just that file.

You start within earshot of Wick Harbour. Ring the bell, watch what happens to the light, and pick another island. There is no timer. Take the long way if you like.

| What to do | Touch | Keyboard |
| --- | --- | --- |
| Start or continue | Tap Set sail or Continue | Enter |
| Ring the bell | Tap Ring bell | Space |
| Turn | Hold either arrow | A / D or left / right |
| Raise sail or stop | Tap Sail or Stop | W / S or up / down |
| Auto-sail to the next dark tower | Tap Auto-sail at the top | G |
| Choose a tower or read its story | Open the chart and tap a tower | M, then arrows and Enter |
| Make a postcard | Pause, then tap Postcard mode | P, then Enter to save |
| Change sound or start over | Tap the pause icon | Esc |

The compass points to the next light. The automatic helm steers around islands and stops near the tower. Steering yourself takes the helm back. Ring within 42 metres to wake the tower. Further out, the fish will show you the way.

In postcard mode, drag to orbit the boat and use + and − to zoom. You can turn your phone sideways for a wider view at any point.

The voyage saves locally if the browser allows storage for files. Otherwise it lasts until you close or reload the tab. Moving the file or changing browsers may open a fresh voyage.

## Under the deck

The picture is drawn from scratch in JavaScript, including the lettering. A small triangle renderer draws the islands, the boat, and their reflections. The sea samples those reflections through moving waves. A visibility graph plots the automatic course. Web Audio plays the instruments, bells, wind and surf. The game makes no network requests.

The editable files are in `source/`. With Node installed, run `node source/build.cjs` from this folder to rebuild the portable HTML. Run `node tests/check.cjs` to test the bundle, navigation and rendering. The checks simulate browser input, storage, sound scheduling and downloads. They do not open a browser or play sound.
