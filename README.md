# Physics Lab

A browser game of 174 physics experiments in 17 chapters: read a lesson in an old physics book, do the experiment on a 3D bench, sit the exam questions.

25 experiments with rolling, colliding, swinging and falling bodies run on MuJoCo, Google DeepMind's rigid-body physics engine. MuJoCo does not model light, heat, circuits, waves or atoms, so the others solve the equations of their own subject and add realistic instrument errors.

Run it: `npx serve .` (or any static web server) and open the address shown. It needs a server because browsers do not load modules or WebAssembly from `file://`.
Check the physics: `npm test` plays every experiment without graphics, step by step, and compares the answers with theory. `node test/levels.mjs 13` plays one chapter, `node test/levels.mjs ohm` one experiment.

- `js/levels/chNN.js` most experiments, several to a file, each with its lesson, apparatus, guided steps and exam, written with the shorthand in `js/make.js`
- `js/levels/<name>.js` the first eight experiments, and shared parts: `light.js`, `elec.js`, `projects.js`
- `js/lessons.js` lessons of the first eight; `js/figs.js`, `js/figs2.js` the figures
- `js/syllabus.js` the course of 174 experiments, in order
- `js/bench.js` runs a MuJoCo model; `js/stage.js`, `js/parts.js` the room and the kit of parts; `js/lab.js` steps, notebook, marking; `js/book.js` page setting and turning
- `lib/` third-party code, unmodified: MuJoCo 4.2.0 by Google DeepMind (Apache-2.0), three.js 0.187.0 (MIT). Their licences are in `licenses/`

Hosting: it is a static site with no build step, so any static host can serve this folder. On GitHub Pages, choose Settings, Pages, Deploy from a branch, `main`, `/ (root)`. Stars and progress are kept in each player's own browser.

To add an experiment: add a `make({...})` to a chapter file, put its id in `js/syllabus.js`, and run `node test/levels.mjs <id>`.
