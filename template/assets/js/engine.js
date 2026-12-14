// Map-story engine (map-kit). One vertical 1080x1920 satellite map film, drawn on a 2D canvas as a pure function of t
// (seek-safe for HyperFrames). The engine owns: the satellite plate ladder + camera, country washes, props/icons, the
// drawing kit (labels, pins, routes, cards, calendars, counters), karaoke captions, the hook title and the vignette.
// A story (assets/js/story.js) owns: places, camera keys, which plates/props it loads, and its acts (draw(x, t, cam)).
// Built from the m5 Halifax film (14 Dec 2026). Read ../../SKILL.md before writing a story.
import { VO, DUR, ALIGN } from './cuts.js';
export { VO, DUR, ALIGN };
export const W = 1080, H = 1920, CX = 540, CY = 900;
export const F = '"Helvetica Neue", Helvetica, Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
export const YEL = '#ffd23f';
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const backOut = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const pop = (t, t0, d = 0.35) => t < t0 ? 0 : backOut(clamp((t - t0) / d, 0, 1));
// v(s): a beat time in narration seconds -> film time. If beats were planned on another take, ALIGN maps them word by word
// onto the take we use (one continuous take, never cut). vw(s): caption words are already in the used take's time.
export const v = s => { for (let i = 1; i < ALIGN.length; i++) if (s <= ALIGN[i][0]) { const [x0, y0] = ALIGN[i - 1], [x1, y1] = ALIGN[i]; return y0 + (s - x0) / ((x1 - x0) || 1) * (y1 - y0) + VO; } return s + VO; };
export const vw = s => s + VO;
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const K = (t, lon, lat, z) => ({ t, lon, lat, z });

// ---------------------------------------------------------------- web mercator + camera
export const wx = (lon, z) => (lon + 180) / 360 * 256 * 2 ** z;
export const wy = (lat, z) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 256 * 2 ** z;
let STORY = null;
export function camAt(t, CAM = STORY.cam) {
  if (t <= CAM[0].t) return { x: wx(CAM[0].lon, CAM[0].z), y: wy(CAM[0].lat, CAM[0].z), z: CAM[0].z };
  for (let i = 1; i < CAM.length; i++) if (t <= CAM[i].t) {
    const a = CAM[i - 1], b = CAM[i], u = (t - a.t) / (b.t - a.t), k = ease(u);
    // big zoom-in: travel first, then dive; big zoom-out: rise first, then travel
    const kp = b.z - a.z > 3 ? ease(clamp(u * 1.8, 0, 1)) : a.z - b.z > 3 ? ease(clamp((u - 0.4) / 0.6, 0, 1)) : k;
    const kz = b.z - a.z > 3 ? ease(clamp((u - 0.15) / 0.85, 0, 1)) : a.z - b.z > 3 ? ease(clamp(u / 0.7, 0, 1)) : k;
    const z = lerp(a.z, b.z, kz), zr = Math.min(a.z, b.z);
    const x = lerp(wx(a.lon, zr), wx(b.lon, zr), kp), y = lerp(wy(a.lat, zr), wy(b.lat, zr), kp);
    return { x: x * 2 ** (z - zr), y: y * 2 ** (z - zr), z };
  }
  const c = CAM[CAM.length - 1]; return { x: wx(c.lon, c.z), y: wy(c.lat, c.z), z: c.z };
}

// ---------------------------------------------------------------- loading
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export const S = { PLATES: [], PROPS: {}, WORDS: [], CAPS: [], GEO: {}, PROV: {} };

// story = { plates: [names in draw order], feather: {name: frac}, plateSets: {set: [names]}, props: [names], keys: RegExp,
//           hook: [line1, line2], cam: [K(...)], draw(x, t, cam), shake?(t) -> 0..1, override?(x, t) -> bool }
export async function run(canvas, story) {
  STORY = story;
  const base = new URL('../../', import.meta.url).href;
  const meta = await (await fetch(base + 'assets/plates/plates.json')).json();
  S.PLATES = (await Promise.all(story.plates.map(async n => ({ n, ...meta[n], im: await img(base + 'assets/plates/' + n + '.jpg') })))).filter(p => p.im);
  for (const p of S.PLATES) if (p.z > 3) p.im = feather(p.im, Math.round(Math.min(p.w, p.h) * ((story.feather || {})[p.n] ?? 0.09)));
  for (const n of story.props) S.PROPS[n] = await img(base + 'assets/props/' + n + '.png');
  S.WORDS = await (await fetch(base + 'assets/js/words.json')).json();
  S.CAPS = chunks(S.WORDS);
  const topo = await (await fetch(base + 'assets/geo/countries-50m.json')).json();
  for (const f of topojson.feature(topo, topo.objects.countries).features) S.GEO[f.properties.name] = f.geometry;
  const adm = await (await fetch(base + 'assets/geo/admin1-ne.json')).json();
  for (const f of adm.features) S.PROV[f.properties.name] = f.geometry;
  await document.fonts.ready;
  const ctx = canvas.getContext('2d');
  return { renderAt: t => frame(ctx, clamp(t, 0, DUR)) };
}
function feather(im, f) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in';
  const m = document.createElement('canvas'); m.width = im.width; m.height = im.height; const h = m.getContext('2d');
  h.fillStyle = '#000'; h.filter = `blur(${f / 2}px)`; h.fillRect(f, f, im.width - 2 * f, im.height - 2 * f);
  g.drawImage(m, 0, 0); return c;
}

// ---------------------------------------------------------------- one frame
function frame(x, t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  if (STORY.override && STORY.override(x, t)) { caption(x, t); return; }
  const shake = STORY.shake ? STORY.shake(t) : 0;
  const cam = { ...camAt(t), ox: CX + Math.sin(t * 61) * 18 * shake, oy: CY + Math.cos(t * 53) * 14 * shake };
  drawPlates(x, cam);
  STORY.draw(x, t, cam);
  vignette(x, 0.45);
  hookTitle(x, t);
  caption(x, t);
}
export function vignette(x, a) {
  const vg = x.createRadialGradient(CX, CY, 500, CX, CY, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${a})`); x.fillStyle = vg; x.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- projection for the current view
let VIEW = null;   // {x, y, z, ox, oy, set?}
export const P = (lon, lat) => [wx(lon, VIEW.z) - VIEW.x + VIEW.ox, wy(lat, VIEW.z) - VIEW.y + VIEW.oy];
export const zs = z0 => 2 ** (VIEW.z - z0);   // scale of something sized for zoom z0
// drawPlates also sets the view used by P()/zs(). cam.set (optional) draws only that plate set (+ the globe), e.g. a split screen
export function drawPlates(x, cam) {
  VIEW = cam;
  x.fillStyle = '#0d2a3a'; x.fillRect(0, 0, W, H);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  const sets = STORY.plateSets || {}, inSet = n => Object.values(sets).some(l => l.includes(n));
  for (const p of S.PLATES) {
    const ok = cam.set ? (sets[cam.set] || []).includes(p.n) || p.n === 'globe' : !inSet(p.n);
    if (!ok) continue;
    const a = p.z <= 5 ? 1 : ss(p.z - 3.2, p.z - 2.2, cam.z);
    if (a <= 0.003) continue;
    const k = 2 ** (cam.z - p.z);
    const sx = p.tile_x0 * 256 * k - cam.x + cam.ox, sy = p.tile_y0 * 256 * k - cam.y + cam.oy;
    const w = p.w * k, h = p.h * k;
    if (sx > W || sy > H || sx + w < 0 || sy + h < 0) continue;
    x.globalAlpha = a; x.drawImage(p.im, sx, sy, w, h);
  }
  x.globalAlpha = 1;
}
function geoPath(x, g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  x.beginPath();
  for (const poly of polys) for (const ring of poly) {
    let prev = null;
    ring.forEach(([lon, lat], i) => { if (prev !== null && Math.abs(lon - prev) > 180) { const [px, py] = P(lon, lat); x.moveTo(px, py); } const [px, py] = P(lon, clamp(lat, -84, 84)); i ? x.lineTo(px, py) : x.moveTo(px, py); prev = lon; });
    x.closePath();
  }
}
// soft colour wash over countries (names from countries-50m) or admin-1 regions (src = S.PROV)
export function wash(x, names, col, a, src = S.GEO, glow = false) {
  if (a <= 0.003) return;
  x.save(); x.globalAlpha = a;
  for (const n of names) { const g = src[n]; if (!g) continue; geoPath(x, g); x.fillStyle = col; x.fill(); }
  x.globalAlpha = a * 0.9; x.lineWidth = glow ? 5 : 2.2; x.strokeStyle = glow ? '#fff7c2' : 'rgba(255,255,255,0.55)';
  if (glow) { x.shadowColor = YEL; x.shadowBlur = 22; }
  for (const n of names) { const g = src[n]; if (!g) continue; geoPath(x, g); x.stroke(); }
  x.restore();
}

// ---------------------------------------------------------------- small drawing kit
export function label(x, txt, X, Y, { size = 40, col = '#fff', font = F, weight = 800, a = 1, align = 'center', stroke = 'rgba(0,0,0,0.75)' } = {}) {
  if (a <= 0.003) return;
  x.save(); x.globalAlpha = a; x.font = `${weight} ${size}px ${font}`; x.textAlign = align; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.lineWidth = size * 0.16; x.strokeStyle = stroke; x.strokeText(txt, X, Y); x.fillStyle = col; x.fillText(txt, X, Y); x.restore();
}
export function prop(x, name, X, Y, h, { a = 1, rot = 0, ax = 0.5, ay = 0.5, flip = false, shadow = true } = {}) {
  const im = S.PROPS[name]; if (!im || a <= 0.003 || h < 1) return;
  const w = h * im.width / im.height;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(rot); if (flip) x.scale(-1, 1);
  if (shadow) { x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = h * 0.08; x.shadowOffsetY = h * 0.04; }
  x.drawImage(im, -w * ax, -h * ay, w, h); x.restore();
}
export function pin(x, X, Y, name, a = 1, size = 44) {
  if (a <= 0.003) return;
  x.save(); x.globalAlpha = a;
  x.beginPath(); x.arc(X, Y, 13, 0, 7); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 10; x.fill();
  x.beginPath(); x.arc(X, Y, 6, 0, 7); x.fillStyle = '#1b6fd8'; x.shadowBlur = 0; x.fill(); x.restore();
  label(x, name, X, Y + 48, { size, a });
}
// dashed curved route A->B drawn to fraction k; returns pt(u) along it (for a vehicle/prop riding the route)
export function dashedArc(x, A, B, k, { lift = 0.3, col = 'rgba(255,255,255,0.9)', w = 4 } = {}) {
  if (k <= 0) return null;
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1];
  const cx = mx - dy * lift, cy = my + dx * lift;
  const pt = u => [(1 - u) ** 2 * A[0] + 2 * (1 - u) * u * cx + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * (1 - u) * u * cy + u * u * B[1]];
  x.save(); x.setLineDash([16, 14]); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round';
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 6; x.beginPath();
  const n = 48; for (let i = 0; i <= n * k; i++) { const [px, py] = pt(i / n); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.restore();
  return pt;
}
// a Flow-made 3D icon (transparent PNG in assets/props), fit to height h, soft drop shadow
export function icon3d(x, name, X, Y, h) {
  const im = S.PROPS[name]; if (!im) return; const w = h * im.width / im.height, hh = w > h * 1.15 ? h * 1.15 * im.height / im.width : h, ww = hh * im.width / im.height;
  x.save(); x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 14; x.shadowOffsetY = 5; x.drawImage(im, X - ww / 2, Y - hh / 2, ww, hh); x.restore();
}
export function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// dark card: 3D icon + big number (counts up while cnt < 1) + small caps line
export function statCard(x, X, Y, icon, big, small, k, cnt = 1) {
  if (k <= 0.003) return;
  if (cnt < 1) { const n = parseInt(big.replace(/[^0-9]/g, ''), 10), plus = big.endsWith('+'), pre = big.match(/^[^0-9]*/)[0]; big = pre + Math.round(n * ease(clamp(cnt, 0, 1))).toLocaleString('en-US') + (plus && cnt >= 1 ? '+' : ''); }
  const s = (0.6 + 0.4 * k) * 1.3;
  x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha = clamp(k * 1.4, 0, 1);
  rr(x, -150, -52, 300, 104, 22); x.fillStyle = 'rgba(18,20,26,0.88)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 24; x.fill();
  x.shadowBlur = 0; x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.25)'; x.stroke();
  icon3d(x, icon, -98, -6, 112);
  x.textBaseline = 'middle';
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `900 46px ${F}`; x.fillText(big, -48, -12);
  x.fillStyle = '#e1e4ec'; x.font = `800 21px ${F}`; x.fillText(small, -46, 28); x.restore();
}
// tear-off calendar card; flip 0..1 squashes it for a page turn
export function calendar(x, X, Y, year, k, flip) {
  if (k <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(0.5 + 0.5 * k, (0.5 + 0.5 * k) * (1 - 0.85 * flip)); x.rotate(-0.06);
  x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
  rr(x, -120, -110, 240, 220, 26); x.fillStyle = '#f7f4ee'; x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.save(); rr(x, -120, -110, 240, 220, 26); x.clip(); x.fillStyle = '#e23b2e'; x.fillRect(-120, -110, 240, 62); x.restore();
  for (const dx of [-60, 60]) { x.beginPath(); x.arc(dx, -110, 10, 0, 7); x.fillStyle = '#444'; x.fill(); }
  x.fillStyle = '#16181d'; x.font = `900 italic 78px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(year), 0, 28);
  x.restore();
}
export function blastGlow(x, X, Y, r, a, col = '255,190,90', edge = '255,120,40') {
  if (a <= 0.003) return;
  const g = x.createRadialGradient(X, Y, 0, X, Y, r);
  g.addColorStop(0, `rgba(255,250,220,${a})`); g.addColorStop(0.35, `rgba(${col},${a * 0.8})`); g.addColorStop(1, `rgba(${edge},0)`);
  x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2);
}
// counter box with a bar: value / max, unit + small line
export function kt(x, X, Y, val, max, col, a, unit = ' kt', small = 'TNT EQUIVALENT') {
  if (a <= 0.003) return;
  x.save(); x.globalAlpha = a; rr(x, X - 140, Y - 58, 280, 116, 18); x.fillStyle = 'rgba(15,17,22,0.9)'; x.fill();
  x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.3)'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 56px ${F}`; x.fillStyle = col;
  const txt = (val < 10 ? val.toFixed(1) : Math.round(val)) + unit; x.fillText(txt, X, Y - 14);
  x.font = `700 17px ${F}`; x.fillStyle = '#b9bcc6'; x.fillText(small, X, Y + 22);
  rr(x, X - 110, Y + 38, 220, 10, 5); x.fillStyle = 'rgba(255,255,255,0.15)'; x.fill();
  rr(x, X - 110, Y + 38, 220 * clamp(val / max, 0, 1), 10, 5); x.fillStyle = col; x.fill(); x.restore();
}
// name tag with a colour bar (e.g. a ship's name + flag line)
export function tag(x, X, Y, name, sub, col, a) {
  if (a <= 0.003) return;
  x.save(); x.globalAlpha = a; x.font = `900 34px ${F}`; const w = Math.max(x.measureText(name).width, 200) + 44;
  rr(x, X - w / 2, Y - 40, w, 80, 14); x.fillStyle = 'rgba(14,16,22,0.9)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 16; x.fill(); x.shadowBlur = 0;
  x.fillStyle = col; x.fillRect(X - w / 2, Y - 40, 10, 80);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, X + 4, Y - 10);
  x.font = `800 17px ${F}`; x.fillStyle = '#c9ccd6'; x.fillText(sub, X + 4, Y + 20); x.restore();
}
// small chip: icon + caps name + big value
export function chip(x, X, Y, name, q, k, icon = 'ic-barrel', col = 'rgba(255,90,60,0.8)', nameCol = '#ffb199') {
  if (k <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(k, k);
  rr(x, -160, -48, 320, 96, 16); x.fillStyle = 'rgba(14,16,22,0.9)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 16; x.fill(); x.shadowBlur = 0;
  x.lineWidth = 2; x.strokeStyle = col; x.stroke();
  icon3d(x, icon, -128, 0, 78); x.textBaseline = 'middle'; x.textAlign = 'left';
  x.fillStyle = nameCol; x.font = `800 19px ${F}`; x.fillText(name, -96, -16);
  x.fillStyle = '#fff'; x.font = `900 40px ${F}`; x.fillText(q, -96, 18); x.restore();
}

// ---------------------------------------------------------------- captions (karaoke, key words yellow)
function chunks(words) {
  const out = []; let cur = [];
  words.forEach((wd, i) => {
    cur.push(wd);
    const endP = /[.,?!]$/.test(wd.w), gap = words[i + 1] ? words[i + 1].s - wd.e : 9;
    if (cur.length >= 3 || endP || gap > 0.35) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out.map((c, i, all) => { const last = c[c.length - 1].e, nxt = i + 1 < all.length ? all[i + 1][0].s : last + 0.8; return { words: c, s: vw(c[0].s) - 0.06, e: vw(nxt - last < 1.0 ? nxt : last + 0.5) - 0.06 }; });
}
export function caption(x, t) {
  const c = S.CAPS.find(c => t >= c.s && t < c.e); if (!c) return;
  const Y = 1430, fs = 54, gap = 15;
  x.save(); x.font = `800 ${fs}px ${F}`; x.textBaseline = 'middle';
  const ws = c.words.map(o => x.measureText(o.w.replace(/[.,?!]$/, '')).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const k = pop(t, c.s, 0.22), s = 0.85 + 0.15 * k;
  x.translate(CX, Y); x.scale(s, s); let X = -tot / 2;
  c.words.forEach((o, i) => {
    const txt = o.w.replace(/[.,?!]$/, ''), on = t >= vw(o.s) - 0.05;
    const key = STORY.keys.test(txt.replace(/[^A-Za-z0-9,\-]/g, ''));
    x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = 'rgba(0,0,0,0.8)'; x.strokeText(txt, X, 0);
    x.fillStyle = key ? YEL : (on ? '#fff' : 'rgba(255,255,255,0.86)'); x.fillText(txt, X, 0); X += ws[i] + gap;
  });
  x.restore();
}
// two-line hook title over the first ~3.4 s: white line, then a red slab wiping in
export function hookTitle(x, t) {
  if (!STORY.hook) return;   // a story may draw its own opening card instead
  const [l1, l2] = STORY.hook;
  const he = STORY.hookEnd || 3.4, z = STORY.hookAt0, a = (z ? 1 : ss(0, 0.15, t)) * (1 - ss(he - 0.5, he, t)); if (a <= 0.003) return;   // hookAt0: fully shown on frame 0 (the feed's still)
  const k1 = z ? 1 : pop(t, 0.0, 0.4), k2 = z ? 1 : ss(0.25, 0.65, t);
  x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.translate(CX, 250); x.scale(0.85 + 0.15 * k1, 0.85 + 0.15 * k1);
  x.font = `900 62px ${F}`; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.strokeText(l1, 0, 0); x.fillStyle = '#fff'; x.fillText(l1, 0, 0);
  x.font = `900 66px ${F}`; const w = x.measureText(l2).width + 50;
  x.save(); x.beginPath(); x.rect(-w / 2, 46, w * k2, 92); x.clip(); x.fillStyle = '#d6282a'; x.fillRect(-w / 2, 46, w, 92); x.fillStyle = '#fff'; x.fillText(l2, 0, 94); x.restore();
  x.restore();
}
