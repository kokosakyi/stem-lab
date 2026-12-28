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
import ch04 from './ch04.js';
import ch05 from './ch05.js';
import ch06 from './ch06.js';
const all = [separating, flame, mass, limiting, boyle, clock, titration, cells, ch01, ch02, ch03, ch04, ch05, ch06].flat();
const by = Object.fromEntries(all.map(l => [l.id, l]));
// Every experiment, in the order of the book.
export default syllabus.flatMap(c => c[1]).map(id => by[id]).filter(Boolean);
