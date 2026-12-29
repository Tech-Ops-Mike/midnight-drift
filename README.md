# Midnight Drift

A browser drift-racing game: 11 cars, 7 routes, three modes. Plain JavaScript and three.js, with no build step.

Live at https://layer8mike.com/midnight-drift/

## Run it locally

    python3 -m http.server 8000

Then open http://localhost:8000

## Where things are

- `js/data.js`: cars, routes and the road builder
- `js/physics.js`: how the player's car drives and drifts
- `js/rivals.js`: rival drivers and collisions
- `js/feats.js`, `js/featvis.js`: ramps, hoops, drift zones, traffic and challenges
- `js/world.js`, `js/coast.js`, `js/carpark.js`: scenery and the spiral car parks
- `js/starter.js`, `js/starters/`: the flag starters
- `js/carmodel.js`: packed car bodies and the unpacker for all 3D models
- `js/audio.js`, `music/`, `voice/`: sound. Browsers load the small `.ogg` files; the `.mp3` files are only a fallback for older browsers
- `js/game.js`: menus, camera and the race itself

The website copy is in `/opt/personal-site/site/midnight-drift` on the web container (105). When a script changes, raise the `?v=` number in `index.html` so browsers fetch the new one.

## Credits

- Car bodies based on Car Concept by Eric Chadwick, (c) 2024 Darmstadt Graphics Group, CC BY 4.0, reshaped
- Race starters based on Neon Racer Girl by hfischer7 (Sketchfab), CC BY 4.0, modified
- Skies and surface photos from Poly Haven, CC0
- Announcer voice and club vocals made with Kokoro, Apache 2.0
- Original club house music, synthesised for the game, with piano from the FluidR3 GM sound set (Frank Wen), MIT
- three.js, MIT
