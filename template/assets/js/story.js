// Starter story for map-kit. Replace the places, camera keys and acts; keep the STORY shape. See ../../SKILL.md and examples/.
import { CX, ss, pop, v, K, P, run, DUR, wash, label, pin, statCard } from './engine.js';
export { DUR };

const PLACE = [-0.1276, 51.5072];                       // [lon, lat]
const CAM = [K(0, 0, 50, 3.6), K(v(3), PLACE[0], PLACE[1], 5.5), K(DUR, PLACE[0], PLACE[1], 5.8)];

function draw(x, t, cam) {
  wash(x, ['United Kingdom'], 'rgba(214,40,40,0.55)', ss(v(2), v(2.6), t));
  const [px, py] = P(...PLACE); pin(x, px, py, 'London', ss(v(3), v(3.4), t));
  statCard(x, CX, 470, 'ic-example', '1,000', 'SOMETHING THAT COUNTS', pop(t, v(5), 0.4), ss(v(5), v(6), t));
}

const STORY = { plates: ['globe', 'world'], props: [], keys: /^(london)$/i, hook: ['LINE ONE OF THE HOOK', 'LINE TWO ON RED'], cam: CAM, draw };
export const createMap = canvas => run(canvas, STORY);
