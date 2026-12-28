import syllabus from '../syllabus.js';
import separating from './separating.js';
import flame from './flame.js';
import mass from './mass.js';
import limiting from './limiting.js';
import boyle from './boyle.js';
import clock from './clock.js';
import titration from './titration.js';
import cells from './cells.js';
import ch01 from './ch01.js';
import ch02 from './ch02.js';
import ch03 from './ch03.js';
const all = [separating, flame, mass, limiting, boyle, clock, titration, cells, ch01, ch02, ch03].flat();
const by = Object.fromEntries(all.map(l => [l.id, l]));
// Every experiment, in the order of the book.
export default syllabus.flatMap(c => c[1]).map(id => by[id]).filter(Boolean);
