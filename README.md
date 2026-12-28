# Physics Lab

A browser game: read a lesson in an old physics book, do the experiment on a 3D bench, sit the exam questions.

Run it: `npx serve .` (or any static web server) and open the address shown. It needs a server because browsers do not load modules or WebAssembly from `file://`.
Check the physics: `npm test` runs every experiment without graphics and compares it with theory.

- `js/levels/` one file per experiment: MuJoCo model, controls, guided steps, apparatus
- `js/lessons.js`, `js/figs.js` the text, figures and exam questions of the book
- `js/syllabus.js` the full course of 174 experiments, built or still to come
- `js/bench.js` runs a MuJoCo model; `js/stage.js` the room and the kit of parts; `js/lab.js` steps, notebook, marking; `js/book.js` page setting and turning
- `lib/` third-party code, unmodified: MuJoCo 4.2.0 by Google DeepMind (Apache-2.0), three.js 0.187.0 (MIT). Their licences are in `licenses/`

Hosting: it is a static site with no build step, so any static host can serve this folder. On GitHub Pages, choose Settings, Pages, Deploy from a branch, `main`, `/ (root)`. Stars and progress are kept in each player's own browser.

To add an experiment: write `js/levels/<id>.js`, list it in `js/levels/index.js`, add its lesson to `js/lessons.js`, and put `['<id>']` in `js/syllabus.js`.
