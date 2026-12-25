# Recovered GTA Kashmir source files

This folder contains source modules recovered from the authorised website mirror supplied for the project.

## Included modules
- alpine.js, audio.js, banks.js, body.js, bus.js, cloth.js
- core.js, cull.js, ui.js, world.js, valley.js, uok.js, voices.js
- script.js and town.css
- download-manifest.lst and source-notes.txt

## Important status
This is a partial source recovery, **not yet a runnable build**. The original entry HTML and a number of imported dependencies and binary assets were not recovered. Several downloaded HTML files were error pages (404) and have deliberately not been committed as if they were real models or textures.

The modules import additional files such as layout.js, landmarks.js, houses.js, trees.js, life.js, shops.js, rides.js, items.js, map.js, rajgeo.js, gates.js, sign.js and places.js. Those must be recovered before this code can be wired into the playable game.

The existing root-level prototype in this repository has been left untouched. Recovered source is kept isolated here to avoid breaking the current GitHub Pages site.

## Next step
Recover the missing modules and the original model/texture/audio assets, then create a proper entry point and test the complete project before making it the live game.
