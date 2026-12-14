// Example story for map-kit: m5 Halifax (14 Dec 2026) -- "Why does Canada send Boston a giant Christmas tree every year?"
// The engine (engine.js) draws the plates, captions, hook and vignette; this file only places things and times the acts.
import { W, H, CX, CY, F, SERIF, YEL, clamp, lerp, ss, ease, pop, v, rnd, K, wx, wy, P, zs, run, DUR, drawPlates, wash, label, prop, pin,
  dashedArc, icon3d, statCard, calendar, blastGlow, kt, tag, chip, vignette, caption, S } from './engine.js';
export { DUR };

// ---------------------------------------------------------------- places [lon, lat] + camera keys [film t, lon, lat, zoom]
// ---------------------------------------------------------------- places [lon, lat]
const HALIFAX = [-63.575, 44.648], NARROWS = [-63.5955, 44.6705], PIER6 = [-63.5972, 44.6694];
const BOSTON = [-71.06, 42.358], COMMON = [-71.0655, 42.3550], HIRO = [132.4536, 34.3955];
const NS_TREE = [-63.2, 45.25];
const EUROPE = [[-4.5, 50.2], [-1.5, 49.6], [-4.8, 48.3]];  // Plymouth, Le Havre, Brest

// ---------------------------------------------------------------- camera keys: [film t, lon, lat, zoom]
const CAM = [
  K(0, -92, 52, 3.7), K(v(1.1), -88, 51, 3.85),
  K(v(2.2), -66.5, 45.2, 4.75), K(v(4.4), -66.2, 45.0, 4.9),
  K(v(5.6), -67.6, 43.9, 5.25), K(v(7.4), -67.8, 43.8, 5.4),
  K(v(8.7), -22, 47, 3.6), K(v(9.9), -18, 48, 3.68),
  K(v(10.9), 14, 50, 4.4), K(v(11.55), -22, 48, 3.75), K(v(12.3), -63.6, 44.8, 5.6), K(v(15.3), -63.4, 44.9, 5.85),
  K(v(16.6), -33, 47, 3.65), K(v(18.6), -30, 47, 3.8),
  K(v(20.9), -63.5955, 44.6705, 13.0), K(v(21.7), NARROWS[0], NARROWS[1], 15.35), K(v(24.4), NARROWS[0], NARROWS[1], 15.55),
  K(v(25.1), -63.5958, 44.6702, 16.75), K(v(29.4), -63.5966, 44.6697, 17.0),
  K(v(31.4), -63.592, 44.660, 13.4), K(v(33.6), -63.592, 44.660, 13.45),
  K(v(36.2), -63.592, 44.660, 13.45), K(v(44.2), -63.597, 44.663, 13.95),
  K(v(47.6), -63.594, 44.658, 12.9),
  K(v(49.8), -69.6, 43.2, 6.3), K(v(54.2), -64.6, 44.7, 6.4),
  K(v(56.4), -67.2, 44.0, 5.6), K(v(60.6), -66.6, 44.15, 6.05), K(v(64.3), -67.6, 43.8, 6.2),
  K(v(66.4), COMMON[0], COMMON[1], 16.25), K(DUR, COMMON[0], COMMON[1], 16.6),
];

const SPLIT0 = v(33.6), SPLIT1 = v(36.2);
const STORY = {
  plates: ['globe', 'world', 'ns', 'ns11', 'hfx13', 'hfx', 'narrows', 'bos10', 'bos12', 'bos14', 'boston', 'hiro13', 'hiro'],
  feather: { ns: 0.2 },
  plateSets: { hiro: ['hiro13', 'hiro'] },
  props: ['tree', 'axe', 'free', 'imo', 'montblanc', 'blast', 'smoke', 'train', 'littree', 'ic-house', 'ic-grave', 'ic-bandage', 'ic-doctor', 'ic-nurse', 'ic-bread', 'ic-barrel'],
  keys: /^(canada|giant|christmas|boston|free|world|war|halifax|nova|scotia|busiest|europe|collided|narrow|explosives|biggest|explosion|fifth|hiroshima|flattened|1,600|2,000|9,000|blizzard|train|doctors|nurses|food|forgot|thank|1971|every|tonight|lights|common|hundred)$/i,
  hook: ['EVERY YEAR CANADA SENDS', 'BOSTON A FREE TREE'],
  cam: CAM,
  shake: t => ss(v(29.35), v(29.5), t) * (1 - ss(v(29.6), v(31.0), t)),
  override: (x, t) => { if (t >= SPLIT0 && t < SPLIT1) { splitScreen(x, t, SPLIT0, SPLIT1); return true; } return false; },
  draw,
};
export const createMap = canvas => run(canvas, STORY);

const WWI_ALLY = ['United Kingdom', 'France', 'Italy', 'Russia', 'Belgium', 'Portugal', 'Serbia', 'Greece', 'Romania', 'Montenegro', 'Ireland', 'Canada', 'United States of America'];
const WWI_CP = ['Germany', 'Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Bulgaria', 'Turkey', 'Syria', 'Iraq', 'Lebanon', 'Jordan', 'Israel'];

function draw(x, t, cam) {
  // ---- act 1: the hook (Canada -> tree -> Boston -> FREE)
  const aCan = ss(-0.2, 0.12, t) * (1 - ss(v(7.6), v(8.6), t));
  wash(x, ['Canada'], 'rgba(214,40,40,0.58)', aCan);
  wash(x, ['United States of America'], 'rgba(40,150,200,0.0)', 0);
  { const [lx, ly] = P(-106, 61); label(x, 'Canada', lx, ly, { size: 76, a: ss(-0.2, 0.12, t) * (1 - ss(v(1.6), v(2.1), t)) }); }
  const treeIn = pop(t, v(1.84)), fly = ss(v(4.76), v(5.9), t);
  if (t < v(8.4)) {
    const A = P(...NS_TREE), B = P(...BOSTON);
    const path = dashedArc(x, A, B, fly, { lift: 0.35 });
    pin(x, ...B, 'Boston', ss(v(5.2), v(5.6), t) * (1 - ss(v(7.8), v(8.4), t)));
    // axe chops 3 times
    if (t < v(4.9)) {
      const ch = ((t - v(2.3)) / 0.42) % 1, chop = t > v(2.3) ? Math.sin(clamp(ch, 0, 1) * Math.PI) : 0;
      prop(x, 'axe', A[0] + 120, A[1] + 30, 190 * pop(t, v(2.2)), { rot: 0.9 - chop * 0.9, ay: 0.85, a: 1 - ss(v(4.4), v(4.8), t) });
    }
    const tp = fly > 0 && path ? path(fly) : A;
    const tilt = fly > 0 ? lerp(-0.25, 0, fly) * Math.sin(fly * Math.PI) - 1.2 * Math.sin(fly * Math.PI) * 0.2 : 0;
    prop(x, 'tree', tp[0], tp[1], 300 * treeIn * (1 - 0.35 * fly), { ay: 0.92, rot: tilt, a: 1 - ss(v(7.9), v(8.4), t) });
    const fk = pop(t, v(6.4), 0.4), swing = Math.sin((t - v(6.4)) * 5) * Math.exp(-(t - v(6.4)) * 1.6) * 0.5;
    if (t > v(6.4)) prop(x, 'free', tp[0] - 92, tp[1] - 160, 150 * fk, { rot: -0.35 + swing, ay: 0.1, a: 1 - ss(v(7.9), v(8.4), t) });
  }

  // ---- act 2: WWI and Halifax the war port
  const aW = ss(v(8.6), v(9.4), t) * (1 - ss(v(18.8), v(19.8), t));
  wash(x, WWI_ALLY, 'rgba(60,110,230,0.52)', aW);
  wash(x, WWI_CP, 'rgba(214,40,40,0.6)', aW);
  { const [lx, ly] = P(2, 58); label(x, 'WWI · 1917', lx, ly, { size: 60, font: SERIF, weight: 700, a: ss(v(10.2), v(10.7), t) * (1 - ss(v(18.6), v(19.2), t)) }); }
  wash(x, ['Nova Scotia'], 'rgba(255,210,63,0.35)', ss(v(12.3), v(12.9), t) * (1 - ss(v(18.6), v(19.4), t)), S.PROV, true);
  if (t > v(11.3) && t < v(20)) {
    const [hx, hy] = P(...HALIFAX), a = ss(v(11.4), v(11.9), t) * (1 - ss(v(19.2), v(20), t));
    blastGlow(x, hx, hy, 40 + 10 * Math.sin(t * 6), 0.9 * a);
    label(x, 'Nova Scotia', hx - 10, hy - 100, { size: 44, font: SERIF, weight: 700, a: ss(v(12.4), v(12.8), t) * a });
    label(x, 'Halifax', hx - 10, hy - 52, { size: 44, font: SERIF, weight: 700, col: YEL, a: ss(v(11.5), v(11.9), t) * a });
    // troop + supply ships sail to Europe
    EUROPE.forEach((E, i) => {
      const t0 = v(16.0) + i * 0.45, k = ss(t0, t0 + 2.6, t);
      const path = dashedArc(x, [hx, hy], P(...E), ss(t0 - 0.3, t0 + 0.8, t) * a, { lift: -0.12 - i * 0.04, w: 3 });
      if (path && k > 0) { const p = path(k), q = path(Math.min(1, k + 0.02)); prop(x, 'imo', p[0], p[1], 92, { rot: Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, a: a * (1 - ss(0.92, 1, k)) }); }
    });
  }

  // ---- act 3: the collision in the Narrows
  if (t > v(20.5) && t < v(32)) {
    const a = ss(v(20.6), v(21.4), t);
    // Mont-Blanc inbound (from the south-east) and Imo outbound (from the north-west) meet at the Narrows
    const k = ease(ss(v(21.3), v(23.4), t));
    const mbA = [-63.5893, 44.6658], imA = [-63.6022, 44.6753], hit = NARROWS;
    const mb = [lerp(mbA[0], hit[0] + 0.0004, k), lerp(mbA[1], hit[1] - 0.0003, k)];
    const im = [lerp(imA[0], hit[0] - 0.0004, k), lerp(imA[1], hit[1] + 0.0004, k)];
    const drift = ss(v(23.6), v(28.5), t);           // the burning Mont-Blanc drifts to Pier 6
    const mbp = [lerp(mb[0], PIER6[0], drift), lerp(mb[1], PIER6[1], drift)];
    const sc = zs(15.5);
    const back = ss(v(23.6), v(28.5), t) * 0.25;  // the Imo backs off after the hit
    const imb = [lerp(im[0], imA[0], back), lerp(im[1], imA[1], back)];
    const [mx, my] = P(...mbp), [ix, iy] = P(...imb);
    prop(x, 'imo', ix, iy, 240 * sc, { rot: 2.45, a: a * (1 - ss(v(29.3), v(29.6), t)) });
    prop(x, 'montblanc', mx, my, 245 * sc, { rot: -0.72 + drift * 0.5, a: a * (1 - ss(v(29.4), v(29.7), t)) });
    if (t > v(23.2)) {             // impact spark, then the fire on deck
      const f = ss(v(27.2), v(28.6), t);
      blastGlow(x, mx, my, (30 + 60 * f + 8 * Math.sin(t * 23)) * sc, (0.9 - 0.7 * ss(v(23.3), v(24.2), t) + 0.6 * f) * (1 - ss(v(29.3), v(29.5), t)));
    }
    label(x, 'THE NARROWS', ...P(-63.5905, 44.6735), { size: 42, font: SERIF, weight: 700, a: ss(v(22.6), v(23.0), t) * (1 - ss(v(24.4), v(24.8), t)) });
    // ship name tags during the approach and the collision
    const nt = ss(v(21.6), v(22.0), t) * (1 - ss(v(24.5), v(24.9), t));
    tag(x, mx + 30, my + 150 * sc, 'MONT-BLANC', 'FRANCE · MUNITIONS', '#c8231e', nt);
    tag(x, ix - 30, iy - 150 * sc, 'IMO', 'NORWAY · RELIEF SHIP', '#24497a', nt);
    if (t > v(25.2) && t < v(29.4)) {          // the cargo, item by item (Canadian Encyclopedia: 2,925 t in all)
      const fade = 1 - ss(v(29.0), v(29.3), t);
      const items = [['PICRIC ACID', '2,366 t', v(25.9)], ['TNT', '250 t', v(26.4)], ['BENZOL', '246 t', v(26.9)], ['GUNCOTTON', '62 t', v(27.3)]];
      items.forEach(([n, q, t0], i) => chip(x, mx + 300, my - 330 + i * 118, n, q, pop(t, t0, 0.35) * fade));
      const tk = pop(t, v(27.9), 0.4) * fade;
      if (tk > 0) { x.save(); x.translate(mx + 300, my + 150); x.scale(tk, tk); rr(x, -170, -46, 340, 92, 18); x.fillStyle = '#c8231e'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 20; x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 44px ${F}`; x.fillText('≈ 3,000 t', 0, -8); x.font = `800 19px ${F}`; x.fillText('OF EXPLOSIVES ON ONE SHIP', 0, 28); x.restore(); }
    }
  }

  // ---- act 4: the blast, the damage, the blizzard
  const B0 = v(29.45);
  if (t > B0 - 0.05 && t < v(48.2)) {
    const [bx, by] = P(...PIER6), sc = zs(13.4);
    const g = ss(B0, B0 + 1.6, t), fade = 1 - ss(v(44.2), v(45.4), t);
    // scorched city: brown/grey tint spreading from the blast
    const burnR = (90 + 620 * ss(v(36.5), v(38.9), t)) * sc, burnA = ss(v(36.4), v(37.2), t) * (1 - ss(v(47.6), v(48.2), t));
    if (burnA > 0) { const gr = x.createRadialGradient(bx, by, 0, bx, by, burnR); gr.addColorStop(0, `rgba(70,45,30,${0.78 * burnA})`); gr.addColorStop(0.65, `rgba(120,95,70,${0.55 * burnA})`); gr.addColorStop(1, 'rgba(120,95,70,0)'); x.fillStyle = gr; x.fillRect(bx - burnR, by - burnR, burnR * 2, burnR * 2); }
    // fireball + smoke
    const fb = clamp(g * 1.4, 0, 1) * (1 - ss(v(35.0), v(36.6), t) * 0.55) * fade;
    prop(x, 'smoke', bx, by, (180 + 520 * g) * sc, { a: fb * 0.95, rot: t * 0.05, shadow: false });
    prop(x, 'blast', bx, by, (60 + 380 * ease(clamp(g * 1.3, 0, 1))) * sc * (1 - 0.35 * ss(v(31.5), v(36), t)), { a: fb, rot: -t * 0.04, shadow: false });
    if (t > v(36.4)) {
      const ember = 0.5 + 0.5 * Math.sin(t * 9);
      blastGlow(x, bx, by, 60 * sc, 0.5 * ember * fade);
    }
    // date stamp
    label(x, 'HALIFAX', bx, by + 300 * sc + 30, { size: 58, font: SERIF, weight: 700, a: ss(v(31.4), v(31.9), t) * (1 - ss(v(33.3), v(33.6), t)) });
    label(x, 'Dec 6, 1917', bx, by + 300 * sc + 92, { size: 44, font: SERIF, weight: 400, a: ss(v(31.6), v(32.1), t) * (1 - ss(v(33.3), v(33.6), t)) });
    // stat cards
    const ca = 1 - ss(v(44.6), v(45.3), t);
    statCard(x, bx - 230, by - 260, 'ic-house', '1,600+', 'HOMES DESTROYED', pop(t, v(37.48), 0.4) * ca, ss(v(37.48), v(37.48) + 0.9, t));
    statCard(x, bx + 250, by - 120, 'ic-grave', '2,000', 'KILLED', pop(t, v(40.22), 0.4) * ca, ss(v(40.22), v(40.22) + 0.9, t));
    statCard(x, bx - 170, by + 250, 'ic-bandage', '9,000', 'INJURED', pop(t, v(42.52), 0.4) * ca, ss(v(42.52), v(42.52) + 0.9, t));
    // shockwave rings
    for (const [d0, w0] of [[0, 10], [0.18, 5]]) { const sk = ss(B0 + d0, B0 + d0 + 1.3, t); if (sk > 0 && sk < 1) { x.save(); x.globalAlpha = (1 - sk) * 0.85; x.strokeStyle = '#fff6dc'; x.lineWidth = w0 * (1 - sk) + 2; x.shadowColor = '#ffd080'; x.shadowBlur = 30; x.beginPath(); x.arc(bx, by, 40 + sk * 1300, 0, 7); x.stroke(); x.restore(); } }
    // white flash
    const fl = ss(B0 - 0.04, B0 + 0.06, t) * (1 - ss(B0 + 0.1, B0 + 0.55, t));
    if (fl > 0) { x.fillStyle = `rgba(255,252,240,${fl})`; x.fillRect(0, 0, W, H); }
  }
  // blizzard
  const bz = ss(v(45.2), v(46.0), t) * (1 - ss(v(47.9), v(48.6), t));
  if (bz > 0) {
    x.fillStyle = `rgba(200,212,225,${0.3 * bz})`; x.fillRect(0, 0, W, H);
    x.save(); x.strokeStyle = '#fff'; x.lineCap = 'round';
    for (let i = 0; i < 650; i++) {
      const depth = rnd(i + 5), sp = 700 + depth * 1500, dx = sp * 0.45;
      const xx = (rnd(i + 9) * (W + 600) + t * dx) % (W + 600) - 300, yy = (rnd(i + 3) * (H + 300) + t * sp) % (H + 300) - 150;
      const len = 5 + depth * 15; x.lineWidth = 2.5 + depth * 5.5; x.globalAlpha = bz * (0.35 + depth * 0.6);
      x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx - len * 0.45, yy - len); x.stroke();
    }
    x.restore();
  }

  // ---- act 5: the Boston relief train, the thank-you tree, the tradition
  if (t > v(48.6) && t < v(66.0)) {
    const a = ss(v(48.8), v(49.6), t) * (1 - ss(v(64.3), v(65.0), t));
    wash(x, ['Canada'], 'rgba(214,40,40,0.55)', a);
    wash(x, ['United States of America'], 'rgba(40,170,190,0.38)', a);
    const Bo = P(...BOSTON), Hx = P(...HALIFAX);
    pin(x, ...Bo, 'Boston', a); pin(x, ...Hx, 'Halifax', a);
    if (t < v(55.2)) {   // the train
      const k = ss(v(49.3), v(54.4), t), ta = a * (1 - ss(v(54.8), v(55.2), t)) * ss(0.02, 0.07, k);
      const path = dashedArc(x, Bo, Hx, ss(v(49.0), v(50.3), t) * ta, { lift: 0.32, col: 'rgba(255,214,80,0.95)' });
      if (path) {
        const kk = k * 0.6, p = path(kk), q = path(Math.min(1, kk + 0.02));   // stops short so the Halifax label stays readable
        prop(x, 'train', p[0], p[1], 190, { rot: Math.atan2(q[1] - p[1], q[0] - p[0]) * 0.3, a: ta, flip: true });
        [['ic-doctor', v(51.94)], ['ic-nurse', v(52.74)], ['ic-bread', v(53.58)]].forEach(([ic, t0], i) => {
          const pk = pop(t, t0, 0.35); if (pk <= 0) return; const pm = path(0.3);   // a tidy row above the route, never on the labels
          x.save(); x.globalAlpha = ta; x.translate(pm[0] + (i - 1) * 145, pm[1] - 240); x.scale(pk, pk);
          const g = x.createRadialGradient(0, 4, 10, 0, 4, 78); g.addColorStop(0, 'rgba(255,240,200,0.55)'); g.addColorStop(1, 'rgba(255,240,200,0)');
          x.fillStyle = g; x.beginPath(); x.arc(0, 4, 78, 0, 7); x.fill();
          icon3d(x, ic, 0, 0, 118); x.restore();
        });
      }
    }
    // thank-you tree (1918), then every year since 1971
    const hop = (t0, d, h, gone) => { const k = ss(t0, t0 + d, t); if (k <= 0) return; const path = dashedArc(x, Hx, Bo, k * (1 - ss(gone, gone + 0.4, t)), { lift: -0.3, col: 'rgba(160,255,170,0.85)', w: 3 }); const p = path ? path(k) : Hx; prop(x, 'tree', p[0], p[1], h * pop(t, t0 - 0.25), { ay: 0.92, a: a * (1 - ss(gone, gone + 0.4, t)) }); };
    hop(v(57.4), 1.4, 230, v(60.2));
    const years = [[1971, 60.8], [1985, 61.8], [2001, 62.7], [2015, 63.4], [2026, 64.0]];
    years.forEach(([y, s], i) => { if (i < years.length) hop(v(s), 0.8, 150, i < years.length - 1 ? v(s) + 1.0 : v(65.0)); });
    const cur = years.filter(([, s]) => t >= v(s)).pop();
    if (cur) { const i = years.indexOf(cur), t0 = v(cur[1]); const flip = i > 0 ? 1 - ss(t0, t0 + 0.18, t) : 0; calendar(x, 760, 430, cur[0], pop(t, v(years[0][1]), 0.4) * (1 - ss(v(63.9), v(64.3), t)), flip * 0.8); }
  }

  // ---- act 6: Boston Common tonight
  if (t > v(64.6)) {
    const [cx, cy] = P(...COMMON), sc = zs(16.3);
    const night = ss(v(65.6), v(67.0), t);
    if (night > 0) { x.fillStyle = `rgba(8,12,30,${0.45 * night})`; x.fillRect(0, 0, W, H); }
    const tk = pop(t, v(65.9), 0.5);
    for (let i = 0; i < 3; i++) blastGlow(x, cx, cy - 120 * sc, (220 + 30 * Math.sin(t * 3 + i)) * sc, 0.28 * night);
    prop(x, 'littree', cx, cy + 60 * sc, 340 * sc * tk, { ay: 0.95 });
    // sparkles
    if (night > 0) for (let i = 0; i < 40; i++) {
      const ph = (t * 0.7 + rnd(i)) % 1, sx = cx + (rnd(i + 1) - 0.5) * 520, sy = cy - 120 + (rnd(i + 2) - 0.5) * 560;
      x.save(); x.globalAlpha = night * Math.sin(ph * Math.PI) * 0.9; x.fillStyle = '#fff3b0'; x.shadowColor = YEL; x.shadowBlur = 14; x.beginPath(); x.arc(sx, sy, 2 + rnd(i + 4) * 3, 0, 7); x.fill(); x.restore();
    }
    label(x, 'Boston Common', cx, cy + 140 * sc + 40, { size: 34, a: ss(v(67.0), v(67.5), t) });
    // neon "Merry Christmas" writes on
    const nk = ss(v(67.3), v(68.6), t);
    if (nk > 0) {
      x.save(); x.translate(CX, 470); x.rotate(-0.05); x.font = '128px "Snell Roundhand", "Apple Chancery", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const tw = x.measureText('Merry Christmas').width;
      x.beginPath(); x.rect(-tw / 2 - 20, -120, (tw + 40) * nk, 240); x.clip();
      const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3);
      x.shadowColor = '#ff2a3d'; x.shadowBlur = 40; x.fillStyle = `rgba(255,60,80,${fl})`; x.fillText('Merry Christmas', 0, 0);
      x.shadowBlur = 12; x.fillStyle = '#ffe9ec'; x.fillText('Merry Christmas', 0, 0); x.restore();
    }
  }
}

function splitScreen(x, t, S0, S1) {
  const a = ss(S0, S0 + 0.35, t), mid = W / 2 + (1 - a) * W / 2;
  const halves = [
    { lon: PIER6[0], lat: PIER6[1] - 0.004, z: 13.2, left: 0, right: mid, hiro: false, name: 'HALIFAX', date: 'Dec 6, 1917', val: 2.9 * ss(S0 + 0.05, S0 + 1.5, t), col: '#ffd23f' },
    { lon: HIRO[0], lat: HIRO[1] - 0.004, z: 13.2, left: mid, right: W, hiro: true, name: 'HIROSHIMA', date: 'Aug 6, 1945', val: 15 * ss(S0 + 0.05, S0 + 1.5, t), col: '#ffd23f' },
  ];
  for (const h of halves) {
    if (h.right - h.left < 2) continue;
    const cx = (h.left + h.right) / 2 + (h.hiro ? 0 : 0);
    x.save(); x.beginPath(); x.rect(h.left, 0, h.right - h.left, H); x.clip();
    const cam = { x: wx(h.lon, h.z), y: wy(h.lat, h.z), z: h.z, ox: h.hiro ? W * 0.75 : W * 0.25, oy: CY, set: h.hiro ? 'hiro' : undefined };
    drawPlates(x, cam);
    const [bx, by] = P(...(h.hiro ? HIRO : PIER6)), k = ss(S0 + 0.05, S0 + 1.5, t);
    prop(x, 'smoke', bx, by, (h.hiro ? 520 : 300) * (0.5 + 0.5 * k), { a: 0.9, shadow: false, rot: t * 0.05 });
    prop(x, 'blast', bx, by, (h.hiro ? 380 : 210) * (0.6 + 0.4 * k), { a: 0.95, shadow: false });
    kt(x, cam.ox, 330, h.val, 15, h.col, ss(S0 + 0.2, S0 + 0.6, t));
    label(x, h.name, cam.ox, 1170, { size: 50, font: SERIF, weight: 700 });
    label(x, h.date, cam.ox, 1228, { size: 36, font: SERIF, weight: 400 });
    x.restore();
  }
  x.fillStyle = '#fff'; x.fillRect(mid - 3, 0, 6, H);
  const vg = x.createRadialGradient(CX, CY, 500, CX, CY, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
}
