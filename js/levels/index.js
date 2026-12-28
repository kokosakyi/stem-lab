import syllabus from '../syllabus.js';
import freefall from './freefall.js';
import projectile from './projectile.js';
import newton2 from './newton2.js';
import friction from './friction.js';
import collisions from './collisions.js';
import moments from './moments.js';
import rolling from './rolling.js';
import pendulum from './pendulum.js';
import ch01 from './ch01.js';
import ch02 from './ch02.js';
import ch03 from './ch03.js';
import ch04 from './ch04.js';
import ch05 from './ch05.js';
const all = [freefall, projectile, newton2, friction, collisions, moments, rolling, pendulum, ch01, ch02, ch03, ch04, ch05].flat();
const by = Object.fromEntries(all.map(l => [l.id, l]));
// Every experiment, in the order of the book.
export default syllabus.flatMap(c => c[1]).map(id => by[id]).filter(Boolean);
