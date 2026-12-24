# Wandering Atlas

Don't just learn about the universe. Explore it.

A 3D solar system you can fly around, built from spacecraft maps and 21,115 real stars. Pick a planet, land, collect seven facts, answer a question and earn a passport stamp. Then zoom out to the Milky Way.

Live site: https://galaxy-explorer-iota.vercel.app

## Run it

There is no build step and nothing to install. Serve the folder with any static server, such as `python3 -m http.server`, and open it in a browser.

## Files

| File | What it holds |
| --- | --- |
| `index.html`, `style.css` | Page, controls and layout |
| `js/data.js` | The site name, every fact and its source |
| `js/gl.js` | The WebGL2 base: glow, film-like finish, and lowering detail on slower devices |
| `js/space.js` | Solar system and Milky Way |
| `js/land.js` | The landscape on each planet |
| `js/stars.js` | Star catalog |
| `img/` | Planet maps, star clouds and landmark pictures |
| `js/draw.js` | Drawing helpers, the guide, outfits and vehicles |
| `js/app.js` | Controls, landings, quiz, stamps and sound |
| `share.jpg` | The picture shown when someone shares the link |

Facts link to NASA pages. Planet positions are calculated for today's date. Stamps are saved only in the visitor's own browser; there are no accounts and no tracking. Fonts load from Google Fonts.

Vercel deploys `main` to the live site. Every other branch gets its own preview link.

Browsers without WebGL2 get the facts as plain text. Image and data sources are in [CREDITS.md](CREDITS.md).
