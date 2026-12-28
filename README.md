# STEM Lab

A browser game set in a science building. Walk in from the street, choose a door in the entrance hall, and go to work: the green door leads to the **Chemistry Lab** (179 experiments), the blue one to the **Physics Lab** (174 experiments). Each room has 17 chapters. For every experiment you read a lesson in an old book, do the experiment on a 3D bench, and sit the exam questions.

Add `#chemistry` or `#physics` to the address to go straight into a room. The browser's Back button walks out again.

Run it: `npx serve .` (or any static web server) and open the address shown. It needs a server because browsers do not load modules or WebAssembly from `file://`.

Check it: `npm test` plays the experiments without graphics, step by step, and compares the answers with theory. `node test/levels.mjs 13` plays one physics chapter and `node test/chemistry.mjs 13` one chemistry chapter; both also take the id of an experiment, such as `ohm` or `esters`. The tests do not play the first eight experiments of each room, which are built in an older way.

## How it is built

The building
- `js/main.js` the way round: street, hall, doors, Back button. A room's code is fetched only when its door is opened
- `js/hall.js` the street and the entrance hall; `js/room.js` what the two rooms share: home page, book, bench and saved progress
- `js/stage.js` the 3D room and its kit of parts; `js/book.js` and `js/typeset.js` page setting; `js/marking.js`, `js/graph.js`, `js/sound.js`

The physics room, `js/physics/`
- `levels/chNN.js` most experiments, several to a file, written with the shorthand in `make.js`; `levels/<name>.js` the first eight, and shared parts
- `syllabus.js` the course in order; `bench.js` runs an experiment; `lab.js` steps, notebook and marking; `figs.js`, `figs2.js` the figures
- 25 experiments with rolling, colliding, swinging and falling bodies run on MuJoCo, Google DeepMind's rigid-body physics engine. The others solve the equations of their own subject and add realistic instrument errors

The chemistry room, `js/chemistry/`
- `levels/chNN.js` most experiments, written with the shorthand in `make.js`; `levels/<name>.js` the first eight
- `families.js` experiments that share a method share their apparatus: test tubes, titration, calorimeter, gas collection, heating curve, chromatography, distillation, crucible, electrolysis
- `glass.js` single pieces of glassware; `rigs.js` whole set-ups; `figs.js`, `figs2.js` the figures; `syllabus.js` the course in order
- The results are calculated from the chemistry of each experiment, with realistic instrument errors. They are a model for learning, not laboratory instructions

`lib/` is third-party code, unmodified: MuJoCo 4.2.0 by Google DeepMind (Apache-2.0), three.js 0.187.0 (MIT). Their licences are in `licenses/`.

Hosting: it is a static site with no build step, so any static host can serve this folder. On GitHub Pages, choose Settings, Pages, Deploy from a branch, `main`, `/ (root)`. Stars and progress are kept in each player's own browser.

To add an experiment: add a `make({...})` to a chapter file, put its id in that room's `syllabus.js`, and run its test with the id.
