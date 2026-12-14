// Map story 6 (14 Dec 2026): the 1914 Christmas Truce, on map-kit (engine.js). Facts: _maps/SOURCES.md (m6 section).
// Europe at night -> the 440-mile trench line -> dive to the field by Ploegsteert Wood -> candle trees, Silent Night ->
// a German climbs out -> they meet in the middle -> 100,000 men -> gifts, burials, football 3-2 -> 1915 the guns fire ->
// 2014 memorial -> "for one day the war just stopped". All beat times are narration seconds of take g2 (v() adds VO).
import { W, H, CX, CY, F, SERIF, YEL, clamp, lerp, ss, ease, pop, v, rnd, K, wx, wy, P, zs, run, DUR, wash, label, prop, pin,
  icon3d, rr, statCard, calendar, blastGlow, kt, tag, S } from './engine.js';
export { DUR };

// ---------------------------------------------------------------- places [lon, lat]
const FRONT = [[2.75, 51.13], [2.86, 51.03], [2.90, 50.90], [2.97, 50.85], [2.91, 50.74], [2.88, 50.69], [2.80, 50.53], [2.79, 50.42],
  [2.83, 50.29], [2.75, 50.10], [2.72, 49.95], [2.79, 49.70], [2.99, 49.58], [3.32, 49.42], [3.75, 49.40], [4.05, 49.30], [4.50, 49.25],
  [4.95, 49.20], [5.38, 49.20], [5.55, 48.92], [6.05, 48.90], [6.70, 48.62], [7.05, 48.15], [7.10, 47.81], [7.15, 47.49]];
const BRIT = 2.9085, GER = 2.9100, LAT0 = 50.7392, LAT1 = 50.7468;      // the two trench lines NE of Ploegsteert Wood (~105 m apart)
const MID = [(BRIT + GER) / 2, 50.7430], WOOD = [2.8955, 50.7365], STYVON = [2.9128, 50.7452];
const ALLIES = ['United Kingdom', 'France', 'Belgium', 'Russia', 'Serbia', 'Montenegro', 'Ireland'];
const CENTRAL = ['Germany', 'Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Turkey'];

// point at fraction k along the front, by ground length
const FLEN = (() => { const L = [0]; for (let i = 1; i < FRONT.length; i++) { const [a, b] = [FRONT[i - 1], FRONT[i]]; L.push(L[i - 1] + Math.hypot((b[0] - a[0]) * Math.cos(50 * Math.PI / 180), b[1] - a[1])); } return L; })();
function frontAt(k) { const d = clamp(k, 0, 1) * FLEN[FLEN.length - 1]; for (let i = 1; i < FRONT.length; i++) if (d <= FLEN[i]) { const u = (d - FLEN[i - 1]) / (FLEN[i] - FLEN[i - 1]); return [lerp(FRONT[i - 1][0], FRONT[i][0], u), lerp(FRONT[i - 1][1], FRONT[i][1], u)]; } return FRONT[FRONT.length - 1]; }
const PEN0 = 7.2, PEN1 = 13.4;   // the line draws from the North Sea to Switzerland over these narration seconds
const PEN_KEYS = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k, i) => { const [lo, la] = frontAt(k); return K(v(lerp(PEN0, PEN1, k)) + (i ? 0 : 0.2), lo + 0.35, la - 0.25, 8.0); });
// ---------------------------------------------------------------- camera keys [film t, lon, lat, zoom]
const FZ = 18.2;
const CAM = [
  K(0, 6.4, 50.0, 5.55), K(v(6.3), 7.4, 50.6, 5.15),
  ...PEN_KEYS, K(v(14.0), 4.95, 49.3, 6.95),
  K(v(15.3), 2.95, 50.78, 9.6), K(v(16.9), MID[0], MID[1], 16.6), K(v(18.3), MID[0], MID[1], 17.2), K(v(19.9), MID[0], MID[1], 17.6), K(v(21.0), MID[0], MID[1], FZ),
  K(v(27.6), MID[0], MID[1], FZ + 0.12), K(v(33.4), MID[0], MID[1], FZ + 0.2), K(v(39.3), MID[0] + 0.0001, MID[1], FZ + 0.32),
  K(v(42.2), MID[0], MID[1], FZ + 0.4),
  K(v(43.7), 4.95, 49.3, 6.85), K(v(45.4), 4.95, 49.3, 6.95),
  K(v(46.6), 2.906, 50.741, 15.0), K(v(50.6), 2.907, 50.742, 15.3),
  K(v(51.6), MID[0], MID[1], FZ), K(v(55.4), MID[0], MID[1], FZ + 0.15),
  K(v(56.9), 3.4, 50.05, 7.4), K(v(62.4), 3.5, 50.0, 7.6),
  K(v(64.3), 2.905, 50.741, 15.9), K(v(66.6), 2.906, 50.7415, 16.3),
  K(v(68.2), MID[0], MID[1], 17.7), K(DUR, MID[0], MID[1], 17.95),
];

// ---------------------------------------------------------------- story-only drawing
function tint(x, col, a) { if (a <= 0.003) return; x.save(); x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, W, H); x.restore(); }
function snow(x, t, a, n = 90) {
  if (a <= 0.003) return;
  x.save(); x.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const sp = 60 + rnd(i) * 90, sx = (rnd(i + 7) * W + Math.sin(t * 0.8 + i) * 24) % W, sy = (rnd(i + 3) * H + t * sp) % H, r = 1.5 + rnd(i + 11) * 3.5;
    x.globalAlpha = a * (0.45 + 0.5 * rnd(i + 5)); x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill();
  }
  x.restore();
}
// the whole Western Front as one line, drawn to fraction k; glow: gold version for the ending
function frontLine(x, k, a, glow = 0) {
  if (k <= 0 || a <= 0.003) return [];
  const pts = FRONT.map(p => P(...p)); const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let left = tot * k; const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) { const u = Math.min(1, left / seg[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); left -= seg[i - 1]; }
  x.save(); x.globalAlpha = a; x.lineJoin = 'round'; x.lineCap = 'round';
  const path = () => { x.beginPath(); out.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); };
  path(); x.lineWidth = 24; x.strokeStyle = glow ? `rgba(255,214,90,${0.45 * glow})` : 'rgba(255,255,255,0.55)'; if (glow) { x.shadowColor = YEL; x.shadowBlur = 30 * glow; } x.stroke();
  x.shadowBlur = 0; path(); x.lineWidth = 12; x.strokeStyle = glow ? '#ffd23f' : '#8a2a14'; x.stroke();
  // barbed-wire ticks
  x.lineWidth = 2.5; x.strokeStyle = glow ? '#fff1b8' : '#3b140b';
  for (let i = 1; i < out.length; i++) { const [ax, ay] = out[i - 1], [bx, by] = out[i], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / (l || 1), ny = (bx - ax) / (l || 1);
    for (let d = 6; d < l; d += 14) { const px = ax + (bx - ax) * d / l, py = ay + (by - ay) * d / l; x.beginPath(); x.moveTo(px - nx * 7, py - ny * 7); x.lineTo(px + nx * 7, py + ny * 7); x.stroke(); } }
  x.restore();
  return out;
}
// one zig-zag trench (fire bays) running north-south at longitude lon; side +1 = parapet faces east
function trench(x, lon, col, k, a) {
  if (k <= 0 || a <= 0.003) return;
  const [, y0] = P(lon, LAT1), [, y1] = P(lon, LAT0), [X] = P(lon, MID[1]);
  const bay = 46 * zs(FZ), amp = 11 * zs(FZ), yEnd = lerp(y0, y1, k);
  x.save(); x.globalAlpha = a; x.lineJoin = 'miter';
  const path = () => { x.beginPath(); let i = 0; for (let y = y0; y <= yEnd; y += bay / 2, i++) { const px = X + (i % 4 < 2 ? -amp : amp); i ? x.lineTo(px, y) : x.moveTo(px, y); } };
  path(); x.lineWidth = 40 * zs(FZ); x.strokeStyle = 'rgba(70,48,26,0.9)'; x.stroke();          // the cut earth
  path(); x.lineWidth = 18 * zs(FZ); x.strokeStyle = '#1c130b'; x.stroke();                     // the ditch
  path(); x.setLineDash([9 * zs(FZ), 5 * zs(FZ)]); x.lineWidth = 9 * zs(FZ); x.strokeStyle = col; x.stroke();   // sandbags
  x.restore();
}
function flag(x, kind, X, Y, w, h) {   // Union flag / 1914 German Empire black-white-red
  x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  const H3 = (a, b, c) => { x.fillStyle = a; x.fillRect(0, 0, w, h / 3 + 1); x.fillStyle = b; x.fillRect(0, h / 3, w, h / 3 + 1); x.fillStyle = c; x.fillRect(0, 2 * h / 3, w, h / 3 + 1); };
  const V3 = (a, b, c) => { x.fillStyle = a; x.fillRect(0, 0, w / 3 + 1, h); x.fillStyle = b; x.fillRect(w / 3, 0, w / 3 + 1, h); x.fillStyle = c; x.fillRect(2 * w / 3, 0, w / 3 + 1, h); };
  if (kind === 'de') H3('#111', '#fff', '#d6282a');
  else if (kind === 'fr') V3('#0055a4', '#fff', '#ef4135');
  else if (kind === 'be') V3('#111', '#fdda24', '#ef3340');
  else if (kind === 'ru') H3('#fff', '#0039a6', '#d52b1e');
  else if (kind === 'at') H3('#c8102e', '#fff', '#c8102e');
  else {
    x.fillStyle = '#1f3d8a'; x.fillRect(0, 0, w, h);
    const diag = (lw, col) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); };
    diag(h * 0.2, '#fff'); diag(h * 0.08, '#d6282a');
    x.fillStyle = '#fff'; x.fillRect(w / 2 - h * 0.17, 0, h * 0.34, h); x.fillRect(0, h / 2 - h * 0.17, w, h * 0.34);
    x.fillStyle = '#d6282a'; x.fillRect(w / 2 - h * 0.1, 0, h * 0.2, h); x.fillRect(0, h / 2 - h * 0.1, w, h * 0.2);
  }
  x.restore(); x.save(); x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 2; x.strokeRect(X, Y, w, h); x.restore();
}
function polePlant(x, X, Y, kind, a, ph, dir) {   // a small flag on a pole stuck in the parapet, waving
  if (a <= 0.003) return;
  const s = zs(FZ), h = 190 * s, fw = 120 * s, fh = 72 * s;
  x.save(); x.globalAlpha = clamp(a, 0, 1); x.strokeStyle = '#2a1d12'; x.lineWidth = 6 * s; x.lineCap = 'round';
  x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - h); x.stroke();
  x.translate(X, Y - h); x.scale(dir, 1); x.transform(1, 0.08 * Math.sin(ph * 3), 0, 1, 0, 0);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 8; flag(x, kind, 0, 0, fw, fh); x.restore();
}
function sideLabel(x, X, Y, txt, flags, rgb, a, k) {   // a big side name with its flags underneath
  if (a <= 0.003 || k <= 0.003) return;
  x.save(); x.globalAlpha = clamp(a, 0, 1); x.translate(X, Y); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `900 60px ${F}`; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,0.8)'; x.strokeText(txt, 0, 0);
  x.shadowColor = `rgba(${rgb},0.9)`; x.shadowBlur = 24; x.fillStyle = '#fff'; x.fillText(txt, 0, 0); x.shadowBlur = 0;
  const fw = 78, fh = 48, gap = 14, tw = flags.length * fw + (flags.length - 1) * gap;
  flags.forEach((f, i) => { x.save(); x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 10; flag(x, f, -tw / 2 + i * (fw + gap), 46, fw, fh); x.restore(); });
  x.restore();
}
function sideBanner(x, X, Y, kind, txt, a, k) {
  if (a <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); x.globalAlpha = clamp(a, 0, 1); x.font = `900 44px ${F}`;
  const w = x.measureText(txt).width + 150;
  rr(x, -w / 2, -42, w, 84, 18); x.fillStyle = 'rgba(14,16,22,0.88)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 18; x.fill(); x.shadowBlur = 0;
  flag(x, kind, -w / 2 + 16, -24, 80, 48);
  x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(txt, -w / 2 + 112, 3); x.restore();
}
function bigCount(x, X, Y, n, small, a, k) {   // a big kinetic number with a glow, counting
  if (a <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); x.globalAlpha = clamp(a, 0, 1); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `900 190px ${F}`; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = 'rgba(0,0,0,0.75)'; x.strokeText(String(n), 0, 0);
  x.shadowColor = '#ff7a3c'; x.shadowBlur = 36; x.fillStyle = '#fff'; x.fillText(String(n), 0, 0); x.shadowBlur = 0;
  x.font = `900 46px ${F}`; x.lineWidth = 10; x.strokeText(small, 0, 120); x.fillStyle = '#ffb48a'; x.fillText(small, 0, 120); x.restore();
}
function noMansLand(x, a, t) {   // side tints, the churned strip between the lines, shell craters, barbed wire
  if (a <= 0.003) return;
  const [bx, y0] = P(BRIT, LAT1), [gx, y1] = P(GER, LAT0);
  x.save(); x.globalAlpha = a;
  x.fillStyle = 'rgba(78,58,36,0.42)'; x.fillRect(bx, y0, gx - bx, y1 - y0);
  for (let i = 0; i < 46; i++) {   // craters
    const cx = lerp(bx + 20 * zs(FZ), gx - 20 * zs(FZ), rnd(i + 200)), cy = lerp(y0, y1, rnd(i + 201)), r = (8 + 16 * rnd(i + 202)) * zs(FZ);
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = 'rgba(30,22,14,0.7)'; x.fill(); x.lineWidth = 3 * zs(FZ); x.strokeStyle = 'rgba(150,120,85,0.55)'; x.stroke();
  }
  x.strokeStyle = 'rgba(200,200,205,0.75)'; x.lineWidth = 2;   // wire just in front of each trench
  for (const wxp of [bx + 26 * zs(FZ), gx - 26 * zs(FZ)]) { x.beginPath(); for (let y = y0, i = 0; y < y1; y += 9 * zs(FZ), i++) x.lineTo(wxp + (i % 2 ? 7 : -7) * zs(FZ), y); x.stroke(); }
  x.restore();
  label(x, "NO MAN'S LAND", (bx + gx) / 2, 560, { size: 29, a: a * (ss(v(19.9), v(20.2), t) * (1 - ss(v(20.8), v(21.2), t))), col: '#f1dfc0' });
}
function pitch(x, a) {   // a 105 x 68 m football pitch laid across no man's land
  if (a <= 0.003) return;
  const [x0, yc] = P(BRIT, MID[1]), [x1] = P(GER, MID[1]), w = x1 - x0, h = w * 68 / 105;
  x.save(); x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,0.92)'; x.lineWidth = 4; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 6;
  x.strokeRect(x0, yc - h / 2, w, h); x.beginPath(); x.moveTo((x0 + x1) / 2, yc - h / 2); x.lineTo((x0 + x1) / 2, yc + h / 2); x.stroke();
  x.beginPath(); x.arc((x0 + x1) / 2, yc, h * 0.13, 0, 7); x.stroke();
  for (const [gx, d] of [[x0, 1], [x1, -1]]) x.strokeRect(Math.min(gx, gx + d * w * 0.16), yc - h * 0.3, w * 0.16, h * 0.6);
  x.restore();
}
function notes(x, t, from, dir, t0, t1, col) {   // ♪ drifting from one trench towards the other
  if (t < t0 || t > t1 + 2.5) return;
  x.save(); x.font = `900 54px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < 9; i++) {
    const st = t0 + i * (t1 - t0) / 9, u = (t - st) / 2.6; if (u < 0 || u > 1) continue;
    const [X, Y] = P(from, lerp(LAT0 + 0.0015, LAT1 - 0.0015, rnd(i + 21)));
    x.globalAlpha = Math.sin(u * Math.PI) * 0.95; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18;
    x.fillText(i % 2 ? '♫' : '♪', X + dir * u * 150 * zs(FZ), Y - u * 60 + Math.sin(u * 9 + i) * 14);
  }
  x.restore();
}
function giftCard(x, X, Y, icon, txt, k) {
  if (k <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); x.globalAlpha = clamp(k * 1.4, 0, 1);
  rr(x, -135, -130, 270, 260, 26); x.fillStyle = 'rgba(18,20,26,0.88)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 24; x.fill();
  x.shadowBlur = 0; x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.25)'; x.stroke();
  icon3d(x, icon, 0, -28, 150);
  x.fillStyle = '#fff'; x.font = `900 30px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 92); x.restore();
}
function scoreboard(x, X, Y, k, g, b) {
  if (k <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); x.globalAlpha = clamp(k * 1.4, 0, 1);
  rr(x, -330, -90, 660, 180, 26); x.fillStyle = 'rgba(14,16,22,0.92)'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 26; x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#7d8590'; x.fillRect(-330, -90, 14, 180); x.fillStyle = '#c8a46a'; x.fillRect(316, -90, 14, 180);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c9ccd6'; x.font = `800 26px ${F}`;
  x.fillText('GERMANS', -190, -48); x.fillText('BRITISH', 190, -48);
  x.fillStyle = '#fff'; x.font = `900 110px ${F}`; x.fillText(String(g), -190, 26); x.fillText(String(b), 190, 26);
  x.fillStyle = YEL; x.font = `900 70px ${F}`; x.fillText('–', 0, 22);
  x.restore(); label(x, 'AS THE GERMANS TOLD IT', X, Y + 125, { size: 28, a: clamp(k * 1.4, 0, 1), col: '#d9dde6' });
}
function bigTag(x, X, Y, txt, k) {
  if (k <= 0.003) return;
  x.save(); x.translate(X, Y); x.scale(k, k); x.rotate(-0.04); x.font = `900 64px ${F}`; const w = x.measureText(txt).width + 70;
  rr(x, -w / 2, -54, w, 108, 18); x.fillStyle = '#d6282a'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 20; x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 4); x.restore();
}
function stamp(x, X, Y, big, small, k) {   // a red rubber stamp that slams down
  if (k <= 0.003) return;
  const s = 1 + 0.5 * (1 - clamp(k, 0, 1));
  x.save(); x.translate(X, Y); x.rotate(-0.08); x.scale(s, s); x.globalAlpha = clamp(k, 0, 1);
  x.font = `900 84px ${F}`; const w = x.measureText(big).width + 80;
  rr(x, -w / 2, -95, w, 190, 14); x.fillStyle = 'rgba(20,6,6,0.55)'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#e3342f'; x.stroke();
  x.fillStyle = '#ff4a43'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(big, 0, -14);
  x.font = `800 30px ${F}`; x.fillStyle = '#ffd6d3'; x.fillText(small, 0, 54); x.restore();
}
function flash(x, X, Y, s, a) { if (a <= 0.003) return; blastGlow(x, X, Y, 60 * s, a, '255,170,70', '255,90,30'); }

// the opening card: "WORLD WAR I" slams in, a lit tree sways, a red gift tag swings from a branch with the date
function xmasHook(x, t) {
  const end = v(6.5), a = 1 - ss(end - 0.45, end, t); if (a <= 0.003) return;
  x.save(); x.globalAlpha = a;
  // a soft dark band behind the top so the card reads over the map
  const g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(4,8,20,0.78)'); g.addColorStop(0.7, 'rgba(4,8,20,0.35)'); g.addColorStop(1, 'rgba(4,8,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, 640);
  // the tree, left, swaying on its crate
  const sway = 0.035 * Math.sin(t * 2.2) + 0.09 * Math.exp(-t * 3.5) * Math.sin(t * 14);
  blastGlow(x, 200, 360, 260 + 12 * Math.sin(t * 5), 0.5, '255,205,120', '255,150,60');
  prop(x, 'tree-candles', 205, 585, 540, { ay: 0.95, rot: sway });
  // the tag hangs from a branch on the right side of the tree, swinging like a pendulum and settling
  const px = 300, py = 250, L = 150, th = 0.42 * Math.exp(-t * 1.6) * Math.cos(t * 4.2) + 0.03 * Math.sin(t * 1.7);
  const tx = px + Math.sin(th) * L, ty = py + Math.cos(th) * L;
  x.strokeStyle = '#e8c36a'; x.lineWidth = 4; x.beginPath(); x.moveTo(px, py); x.lineTo(tx, ty); x.stroke();
  x.save(); x.translate(tx, ty); x.rotate(-th * 0.9);
  const w = 430, h = 230;
  x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
  x.beginPath(); x.moveTo(-w / 2 + 44, 0); x.lineTo(w / 2 - 22, 0); x.quadraticCurveTo(w / 2, 0, w / 2, 22); x.lineTo(w / 2, h - 22); x.quadraticCurveTo(w / 2, h, w / 2 - 22, h);
  x.lineTo(-w / 2 + 44, h); x.lineTo(-w / 2, h - 44); x.lineTo(-w / 2, 44); x.closePath();     // a gift tag: clipped corners on the string side
  x.fillStyle = '#b3121f'; x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.lineWidth = 6; x.strokeStyle = '#e8c36a'; x.stroke();
  x.fillStyle = '#e8c36a'; x.beginPath(); x.arc(-w / 2 + 34, h / 2, 12, 0, 7); x.fill(); x.fillStyle = '#5a0a10'; x.beginPath(); x.arc(-w / 2 + 34, h / 2, 6, 0, 7); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9b0';
  x.font = `800 34px ${F}`; x.fillText('CHRISTMAS EVE', 18, 46);
  x.font = `900 92px ${F}`; x.fillStyle = '#fff'; x.fillText('24 DEC', 18, 122);
  x.font = `800 50px ${SERIF}`; x.fillStyle = '#ffe9b0'; x.fillText('1914', 18, 190);
  x.restore();
  // WORLD WAR I slams down at the top right
  const k = clamp(t / 0.22, 0, 1), sc = lerp(1.35, 1, ease(k)) + 0.06 * Math.sin(clamp((t - 0.22) / 0.4, 0, 1) * Math.PI);
  x.save(); x.translate(720, 150); x.scale(sc, sc); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `900 84px ${F}`; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = 'rgba(0,0,0,0.9)';
  x.strokeText('WORLD', 0, -46); x.strokeText('WAR I', 0, 44); x.fillStyle = '#fff'; x.fillText('WORLD', 0, -46); x.fillStyle = '#ff4b3e'; x.fillText('WAR I', 0, 44);
  x.restore();
  x.restore();
}

// ---------------------------------------------------------------- the film
function draw(x, t, cam) {
  const endA = ss(v(67.0), v(67.8), t), openA = 0;   // (cold open cut: the film starts on the war map)
  const fieldA = ss(v(16.0), v(17.0), t) * (1 - ss(v(42.6), v(43.4), t)) + ss(v(50.9), v(51.6), t) * (1 - ss(v(55.9), v(56.6), t)) + endA + openA;
  // night falls over the field (20.7 .. 33.5), Christmas morning (33.5 ..)
  const nightE = ss(-0.2, 0.2, t) * (1 - ss(v(6.3), v(7.4), t));          // Christmas Eve over Europe
  const night = ss(v(20.4), v(21.2), t) * (1 - ss(v(33.3), v(34.6), t));
  tint(x, '#07122e', 0.42 * nightE * (1 - openA) + 0.62 * night + 0.5 * endA + 0.55 * openA);
  tint(x, '#cfe3ff', 0.10 * ss(v(33.6), v(35.0), t) * (1 - ss(v(42.6), v(43.4), t)));   // frosty morning

  // ---- act 1: Christmas Eve 1914 (cold open in the field, see act 2), the war, the line
  if (openA > 0 && t < 1.6) {   // a shell lands in no man's land at 0.55 s: flash + flying earth
    const [sx0, sy0] = P(MID[0] + 0.0002, MID[1] - 0.0009), u = clamp((t - 0.55) / 0.9, 0, 1);
    blastGlow(x, sx0, sy0, 380 * ss(0.5, 0.62, t), 0.9 * (1 - u) * ss(0.5, 0.56, t), '255,170,70', '255,90,30');
    if (t > 0.55) for (let i = 0; i < 26; i++) { const an = rnd(i + 70) * 6.28, r = (60 + 320 * rnd(i + 71)) * ease(u);
      x.save(); x.globalAlpha = 1 - u; x.fillStyle = '#2a1d12'; x.beginPath(); x.arc(sx0 + Math.cos(an) * r, sy0 + Math.sin(an) * r - 120 * Math.sin(u * Math.PI), 6 + 8 * rnd(i + 72), 0, 7); x.fill(); x.restore(); }
  }
  if (false) { const g = x.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(0,0,0,0.65)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.globalAlpha = 1 - ss(v(6.5) - 0.5, v(6.5), t); x.fillRect(0, 0, W, 520); x.globalAlpha = 1; }
  if (openA > 0 && t > 6.9 && t < 8.2) { const [sx1, sy1] = P(MID[0] - 0.0001, MID[1] + 0.0016), u = clamp((t - 7.0) / 0.9, 0, 1);   // a second shell on "world war"
    blastGlow(x, sx1, sy1, 320 * ss(6.95, 7.06, t), 0.85 * (1 - u) * ss(6.95, 7.02, t), '255,170,70', '255,90,30'); }
  const aWar = 1 - ss(v(6.4), v(7.2), t);
  wash(x, ALLIES, 'rgba(60,110,230,0.5)', aWar); wash(x, CENTRAL, 'rgba(214,40,40,0.55)', aWar);
  { const [ax, ay] = P(1.5, 47.2), [cx2, cy2] = P(11.0, 53.4);
    const out = 1 - ss(v(6.3), v(6.9), t);
    sideLabel(x, ax, ay, 'ALLIES', ['uk', 'fr', 'be', 'ru'], '60,110,230', out, 1);
    sideLabel(x, cx2, cy2, 'CENTRAL POWERS', ['de', 'at'], '214,40,40', out, 1); }
  // the German armies sweep west ... and get stuck
  for (const [i, A, B] of [[0, [8.8, 51.2], [3.6, 50.9]], [1, [8.4, 50.0], [2.6, 49.3]], [2, [8.2, 48.9], [4.6, 48.6]]]) {
    const k = ss(v(4.0) + i * 0.18, v(5.4) + i * 0.18, t), a = aWar;
    if (k <= 0 || a <= 0.003) continue;
    const [x0, y0] = P(...A), [x1, y1] = P(...B), ex = lerp(x0, x1, k), ey = lerp(y0, y1, k), an = Math.atan2(y1 - y0, x1 - x0);
    x.save(); x.globalAlpha = a; x.strokeStyle = '#ff3b30'; x.fillStyle = '#ff3b30'; x.lineWidth = 16; x.lineCap = 'round'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 10;
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(ex, ey); x.stroke();
    x.translate(ex, ey); x.rotate(an); x.beginPath(); x.moveTo(26, 0); x.lineTo(-14, -24); x.lineTo(-14, 24); x.closePath(); x.fill(); x.restore();
  }
  { const months = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC'], mi = clamp(Math.floor((t - v(4.86)) / 0.22), 0, 4);   // five months, flipping on "five months old"
    const fl0 = t > v(4.86) && t < v(4.86) + 1.0 ? Math.abs(Math.sin(((t - v(4.86)) / 0.22) * Math.PI)) * 0.6 : 0;
    calendar(x, 880, 560, t < v(4.86) ? 'AUG' : months[mi], pop(t, v(3.7), 0.4) * (1 - ss(v(6.4), v(6.9), t)), fl0); }
  const lineK = ss(v(PEN0), v(PEN1), t), lineA = ss(v(6.9), v(7.3), t) * (1 - ss(v(15.2), v(16.0), t)) + ss(v(42.8), v(43.5), t) * (1 - ss(v(45.6), v(46.4), t))
    + ss(v(56.0), v(56.8), t) * (1 - ss(v(62.4), v(63.4), t));
  // the two sides either side of the line while it is dug
  const sides = ss(v(7.0), v(7.6), t) * (1 - ss(v(14.6), v(15.4), t));
  wash(x, ['France', 'Belgium', 'United Kingdom'], 'rgba(60,110,230,0.32)', sides); wash(x, ['Germany'], 'rgba(214,40,40,0.38)', sides);
  for (const [n, lo, la] of [['FRANCE', 2.2, 47.4]]) { const [lx, ly] = P(lo, la); label(x, n, lx, ly, { size: 44, a: sides * 0.95, col: '#ffffff' }); }
  const glow = 0;
  const lineDone = t > v(PEN1) ? 1 : lineK;
  const fl = frontLine(x, lineDone, clamp(lineA, 0, 1), glow);
  if (t < v(16)) {
    const a1 = ss(v(7.2), v(7.6), t) * (1 - ss(v(14.4), v(15.0), t));
    { const [nx, ny] = P(...FRONT[0]); pin(x, nx, ny, 'North Sea', a1, 46); }
    { const [sx, sy] = P(...FRONT[FRONT.length - 1]); pin(x, sx, sy, 'Switzerland', ss(v(13.3), v(13.7), t) * (1 - ss(v(14.4), v(15.0), t)), 46); }
    // the pen: a glowing head digging south, the miles counting up beside it
    if (t > v(PEN0) && t < v(PEN1) + 0.6) {
      const [hx, hy] = P(...frontAt(lineK)), pa = 1 - ss(v(PEN1) + 0.2, v(PEN1) + 0.6, t);
      blastGlow(x, hx, hy, 70 + 10 * Math.sin(t * 20), 0.9 * pa, '255,200,90', '255,120,40');
      for (let i = 0; i < 10; i++) { const an = rnd(i + Math.floor(t * 12)) * 6.28, r = 20 + 30 * rnd(i + 3 + Math.floor(t * 12));
        x.save(); x.globalAlpha = 0.8 * pa; x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(hx + Math.cos(an) * r, hy + Math.sin(an) * r, 3, 0, 7); x.fill(); x.restore(); }
    }
    { const [hx, hy] = P(...frontAt(Math.min(lineK, 1)));
      const mi = 440 * ss(v(9.78), v(PEN1), t);
      bigCount(x, CX, 330, Math.round(mi), 'MILES OF TRENCHES', ss(v(9.6), v(10.0), t) * (1 - ss(v(14.4), v(15.0), t)), pop(t, v(9.78), 0.4)); }
    wash(x, ['Belgium'], 'rgba(255,210,63,0.35)', ss(v(14.6), v(15.1), t) * (1 - ss(v(16.0), v(16.6), t)), S.GEO, true);
    { const [fx, fy] = P(2.9, 50.75); pin(x, fx, fy, 'FLANDERS, BELGIUM', ss(v(14.9), v(15.2), t) * (1 - ss(v(16.0), v(16.4), t)), 62); }
  }

  // ---- act 2: the field by Ploegsteert Wood
  if (fieldA > 0.003) {
    const [bx] = P(BRIT, MID[1]), [gx] = P(GER, MID[1]);
    const UL = 0.222, UR = 0.787, fimg = S.PROPS['field'], fw = (gx - bx) / (UR - UL), fh = fw * fimg.height / fimg.width, fL = bx - UL * fw, [, fyc] = P(BRIT, MID[1]);
    { const sa = fieldA * ss(v(16.6), v(17.4), t), gl = x.createLinearGradient(0, 0, bx, 0), gr = x.createLinearGradient(gx, 0, W, 0);
      gl.addColorStop(0, 'rgba(60,110,230,0.14)'); gl.addColorStop(1, 'rgba(60,110,230,0.34)'); gr.addColorStop(0, 'rgba(214,40,40,0.34)'); gr.addColorStop(1, 'rgba(214,40,40,0.14)');
      x.save(); x.globalAlpha = clamp(sa, 0, 1); const mx = (bx + gx) / 2; x.fillStyle = gl; x.fillRect(0, 0, mx, H); x.fillStyle = gr; x.fillRect(mx, 0, W, H); x.restore();
    // the illustrated battlefield (Flow art, toy diorama look), its two trenches laid exactly on ours
    { const fa = clamp(fieldA * Math.max(ss(v(16.2), v(17.2), t), openA), 0, 1);
      if (fa > 0.003) { const nt = 0.62 * night + 0.5 * endA;   // night: the art darkens with the map (filter keeps its soft edges)
        x.save(); x.globalAlpha = fa; if (nt > 0.003) x.filter = `brightness(${(1 - 0.75 * nt).toFixed(3)}) saturate(${(1 - 0.3 * nt).toFixed(3)})`;
        x.drawImage(fimg, fL, fyc - fh / 2, fw, fh); x.restore();
        label(x, "NO MAN'S LAND", (bx + gx) / 2, 560, { size: 29, a: fa * (ss(v(19.9), v(20.2), t) * (1 - ss(v(20.8), v(21.2), t))), col: '#fff3d6' }); } }
      for (const [j, d] of [[0, -0.0031], [1, 0.0], [2, 0.0031]]) {
        const [px, py] = P(BRIT - 0.00011, MID[1] + d), [qx, qy] = P(GER + 0.00011, MID[1] + d - 0.0002);
        polePlant(x, px, py, 'uk', sa * pop(t, v(17.0) + j * 0.12, 0.4), t + j, -1);
        polePlant(x, qx, qy, 'de', sa * pop(t, v(17.2) + j * 0.12, 0.4), t + j * 1.3, 1);
      } }
    const lab = fieldA * (1 - ss(v(20.2), v(20.7), t));
    sideBanner(x, 250, 430, 'uk', 'BRITISH', lab * ss(v(16.9), v(17.3), t), pop(t, v(16.9), 0.4));
    sideBanner(x, 830, 430, 'de', 'GERMAN', lab * ss(v(17.1), v(17.5), t), pop(t, v(17.1), 0.4));
    const troops = fieldA * ss(v(17.6), v(18.2), t) * (1 - ss(v(35.5), v(36.0), t)) + ss(v(51.4), v(51.9), t) * (1 - ss(v(55.6), v(56.0), t));
    if (troops > 0.003) for (const [i, d] of [[0, -0.0024], [1, -0.0012], [2, 0.0012], [3, 0.0024]].map(([i, d]) => [i, d])) {
      const bob = Math.sin(t * 2 + i) * 4, [tx, ty] = P(BRIT - 0.00004, MID[1] + d), [ux, uy] = P(GER + 0.00004, MID[1] + d + 0.0003);
      prop(x, 'sol-brit', tx, ty + bob, 200 * zs(FZ), { ay: 0.9, a: troops * 0.92, flip: i % 2 === 1 });
      prop(x, 'sol-ger', ux, uy - bob, 200 * zs(FZ), { ay: 0.9, a: troops * 0.92, flip: i % 2 === 0 });
    }
    { const [wx2, wy2] = P(...WOOD); label(x, 'Ploegsteert Wood', wx2, wy2, { size: 38, a: ss(v(16.6), v(17.0), t) * (1 - ss(v(18.2), v(18.6), t)) }); }
    if (openA > 0.003) {   // cold open: one big lit tree on the German parapet, a British soldier watching it
      const [hx, hy] = P(GER + 0.00004, MID[1] + 0.0003), [sx2, sy2] = P(BRIT - 0.00003, MID[1] + 0.0001);
      blastGlow(x, hx, hy - 150 * zs(FZ), (300 + 20 * Math.sin(t * 6)) * zs(FZ), 0.55 * openA * pop(t, 0.2, 0.5), '255,200,110', '255,150,60');
      prop(x, 'tree-candles', hx, hy, 430 * zs(FZ) * pop(t, 0.2, 0.5), { ay: 0.9, a: openA, rot: t > 0.55 ? 0.16 * Math.sin((t - 0.55) * 26) * Math.exp(-(t - 0.55) * 2.6) : 0 });
      prop(x, 'sol-brit', sx2, sy2, 360 * zs(FZ) * pop(t, 0.9, 0.5), { ay: 0.9, a: openA });
      if (t > 4.1 && t < 6.2) { const u = ss(4.2, 5.7, t), [fx0, fy0] = P(GER, MID[1] - 0.0004), [fx1, fy1] = P(BRIT + 0.0002, MID[1] - 0.0002);
        const bx2 = lerp(fx0, fx1, u), by2 = lerp(fy0, fy1, u) - 260 * Math.sin(u * Math.PI);
        for (let i = 1; i < 8; i++) { const uu = Math.max(0, u - i * 0.025); x.save(); x.globalAlpha = 0.25 * (1 - i / 8) * openA; x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(lerp(fx0, fx1, uu), lerp(fy0, fy1, uu) - 260 * Math.sin(uu * Math.PI), 22 * zs(FZ), 0, 7); x.fill(); x.restore(); }
        prop(x, 'football', bx2, by2, 120 * zs(FZ) * pop(t, 4.15, 0.3), { rot: t * 9, a: openA * (1 - ss(5.9, 6.2, t)) }); }
    }
    // "less than a football pitch"
    const pa = ss(v(18.9), v(19.5), t) * (1 - ss(v(20.4), v(20.9), t)) + ss(v(52.2), v(52.7), t) * (1 - ss(v(55.6), v(56.0), t));
    pitch(x, pa);
    { const [, yc] = P(BRIT, MID[1]); label(x, '≈ 100 m', (bx + gx) / 2, yc + 330, { size: 54, a: ss(v(19.2), v(19.6), t) * (1 - ss(v(20.4), v(20.9), t)), col: YEL }); }
    // night: candle lights on the German side, then the trees
    for (let i = 0; i < 7; i++) {
      const la = lerp(LAT0 + 0.0008, LAT1 - 0.0008, i / 6), [lx, ly] = P(GER + 0.00012, la);
      const on = (ss(v(22.0) + i * 0.08, v(22.4) + i * 0.08, t) * (1 - ss(v(33.4), v(34.4), t)) + endA + openA * ss(0.15 + i * 0.12, 0.45 + i * 0.12, t)) * fieldA;
      const flick = 0.8 + 0.2 * Math.sin(t * 13 + i * 2.1) * Math.sin(t * 7.3 + i);
      blastGlow(x, lx, ly, 70 * zs(FZ) * flick, 0.55 * on, '255,200,110', '255,150,60');
      if (i % 2 === 0) prop(x, 'tree-candles', lx + 40 * zs(FZ), ly, 210 * zs(FZ) * Math.max(pop(t, v(24.5) + i * 0.22, 0.4), endA), { ay: 0.9, a: on });
    }
    notes(x, t, GER, -1, v(29.2), v(31.0), '#fff1b8');
    notes(x, t, BRIT, 1, v(32.4), v(33.6), '#cfe9ff');
    label(x, '♪ Stille Nacht', gx + 20, 1120, { size: 48, a: ss(v(30.2), v(30.6), t) * (1 - ss(v(32.0), v(32.4), t)) * fieldA, col: '#fff1b8' });
    label(x, 'Carols ♪', bx - 20, 1180, { size: 48, a: ss(v(32.5), v(32.9), t) * (1 - ss(v(33.8), v(34.2), t)) * fieldA, col: '#cfe9ff' });
    // Christmas morning: a German climbs out, no gun ... nobody shoots ... they meet in the middle
    const [mx, my] = P(...MID);
    const gk = ss(v(35.9), v(41.4), t), gFade = 1 - ss(v(41.3), v(41.6), t);
    if (t > v(35.7)) {
      const up = pop(t, v(35.8), 0.5), gx2 = lerp(gx, mx + 40, ease(gk)), gy = my + 40 - 30 * up;
      prop(x, 'sol-ger', gx2, gy, 380 * zs(FZ) * up, { ay: 0.9, a: fieldA * gFade });
      bigTag(x, gx2, gy - 450, 'NO GUN', pop(t, v(37.02), 0.35) * (1 - ss(v(39.0), v(39.4), t)) * fieldA);
    }
    if (t > v(38.3)) {
      const bk = ss(v(40.1), v(41.4), t), up = pop(t, v(38.4), 0.5);
      prop(x, 'sol-brit', lerp(bx, mx - 60, ease(bk)), my + 40 - 30 * up, 380 * zs(FZ) * up, { ay: 0.9, a: fieldA * gFade });
    }
    prop(x, 'handshake', mx, my + 20, 480 * zs(FZ) * Math.max(pop(t, v(41.4), 0.45) * (1 - ss(v(42.5), v(43.0), t)), pop(t, v(68.6), 0.6) * endA), { ay: 0.9, a: fieldA });
    blastGlow(x, mx, my - 200, 420, 0.5 * ss(v(41.35), v(41.45), t) * (1 - ss(v(41.5), v(42.1), t)), '255,250,230', '255,240,200');
    blastGlow(x, mx, my - 180, 330, 0.32 * endA * pop(t, v(68.6), 0.6), '255,200,110', '255,150,60');
    if (t > v(41.4) && t < v(43.2)) for (let i = 0; i < 18; i++) {                 // a little burst of warmth on the handshake
      const u = clamp((t - v(41.4)) / 1.4, 0, 1), an = rnd(i) * 6.28, r = 80 + 180 * u;
      x.save(); x.globalAlpha = (1 - u) * fieldA; x.fillStyle = YEL; x.shadowColor = YEL; x.shadowBlur = 12; x.beginPath(); x.arc(mx + Math.cos(an) * r, my - 120 + Math.sin(an) * r, 4, 0, 7); x.fill(); x.restore();
    }
    // the football, Christmas Day
    if (t > v(51.8) && t < v(56.0)) {
      const u = ss(v(52.3), v(55.2), t), bxp = lerp(bx + 30, gx - 30, 0.5 + 0.42 * Math.sin(u * Math.PI * 3)), byp = my + 60 * Math.sin(u * Math.PI * 2);
      const hop = Math.abs(Math.sin(u * Math.PI * 7)) * 60;
      prop(x, 'football', bxp, byp - hop, 80 * zs(FZ) * pop(t, v(52.42), 0.35), { a: fieldA });
    }
  }
  // the 100,000 along the line (zoomed out)
  if (t > v(42.6) && t < v(46.6)) {
    const a = ss(v(43.0), v(43.6), t) * (1 - ss(v(45.6), v(46.3), t));
    for (let i = 0; i < 110; i++) {
      const j = Math.floor(rnd(i) * (fl.length - 1)); if (!fl[j + 1]) continue; const u = rnd(i + 3);
      const px = lerp(fl[j][0], fl[j + 1][0], u), py = lerp(fl[j][1], fl[j + 1][1], u), on = ss(v(43.2) + rnd(i + 9) * 1.6, v(43.5) + rnd(i + 9) * 1.6, t);
      x.save(); x.globalAlpha = a * on * (0.7 + 0.3 * Math.sin(t * 6 + i)); x.fillStyle = '#fff3b0'; x.shadowColor = YEL; x.shadowBlur = 14; x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill(); x.restore();
    }
    x.save(); x.translate(CX, 420); x.scale(1.75, 1.75); statCard(x, 0, 0, 'handshake', '100,000', 'MEN IN THE TRUCE', pop(t, v(42.96), 0.4) * a, ss(v(42.96), v(44.3), t)); x.restore();
  }
  // gifts, then burials
  if (t > v(45.8) && t < v(51.2)) {
    const ga = 1 - ss(v(48.5), v(49.0), t);
    for (const [i, ic, tx, t0] of [[0, 'ic-cig', 'CIGARETTES', 46.28], [1, 'ic-choc', 'CHOCOLATE', 47.02], [2, 'ic-buttons', 'BUTTONS', 47.82]]) {
      const k = pop(t, v(t0), 0.4) * ga, slide = (1 - ss(v(t0), v(t0) + 0.35, t)) * (i % 2 ? 420 : -420);
      x.save(); x.translate(190 + i * 350 + slide, 900); x.scale(1.25, 1.25); giftCard(x, 0, 0, ic, tx, k); x.restore();
    }
    const ba = ss(v(48.7), v(49.2), t) * (1 - ss(v(50.6), v(51.1), t));
    tint(x, '#0b0d14', 0.35 * ba);
    for (let i = 0; i < 7; i++) prop(x, 'ic-cross', CX + (i - 3) * 140, 980 + (i % 2) * 50, 190 * pop(t, v(48.9) + i * 0.1, 0.4), { ay: 0.9, a: ba });
    label(x, 'British and German, side by side', CX, 760, { size: 50, font: SERIF, weight: 700, col: '#fff3d6', a: ss(v(49.4), v(49.8), t) * (1 - ss(v(50.8), v(51.1), t)) });
  }
  scoreboard(x, CX, 430, pop(t, v(54.6), 0.4) * (1 - ss(v(55.7), v(56.1), t)), t > v(54.78) ? 3 : t > v(54.4) ? 2 : 0, t > v(54.6) ? 2 : t > v(54.3) ? 1 : 0);

  // ---- act 3: the generals, 1915, the guns
  if (t > v(55.8) && t < v(63.4)) {
    const ra = ss(v(56.2), v(56.9), t) * (1 - ss(v(62.6), v(63.3), t));
    tint(x, '#3a0705', 0.32 * ra);
    stamp(x, CX, 620, 'NO MORE TRUCES', 'ORDERS FROM THE GENERALS', pop(t, v(56.6), 0.3) * (1 - ss(v(57.9), v(58.3), t)) * ra);
    calendar(x, 830, 430, 1915, ra * pop(t, v(58.32), 0.4), 0);
    if (fl.length > 3 && t > v(59.2)) for (let i = 0; i < 26; i++) {
      const j = Math.floor(rnd(i + 40) * (fl.length - 1)), u = rnd(i + 41), px = lerp(fl[j][0], fl[j + 1][0], u), py = lerp(fl[j][1], fl[j + 1][1], u);
      const ph = (t * 1.7 + rnd(i + 42)) % 1, fa = ph < 0.12 ? 1 - ph / 0.12 : 0;
      flash(x, px + (rnd(i + 43) - 0.5) * 60, py + (rnd(i + 44) - 0.5) * 60, 1.2, fa * ra * (1 - ss(v(61.4), v(62.2), t)));
    }
    prop(x, 'gun', 760, 1230, 260 * pop(t, v(59.3), 0.4), { a: ra * (1 - ss(v(61.4), v(62.0), t)) });
    if (t > v(59.6)) flash(x, 760 - 165, 1230 - 104, 1.6, ((t * 1.7) % 1 < 0.15 ? 1 : 0) * ra * (1 - ss(v(61.2), v(61.6), t)));
    label(x, 'NEVER LIKE THAT AGAIN', CX, 640, { size: 64, font: SERIF, weight: 700, col: '#ffe2d6', a: ss(v(61.4), v(61.9), t) * (1 - ss(v(62.6), v(63.2), t)) });
  }
  // ---- act 4: 2014, the memorial, and the ending
  if (t > v(62.8)) {
    const ma = ss(v(63.0), v(63.5), t) * (1 - ss(v(66.6), v(67.3), t));
    const flp = Math.sin(clamp((t - v(63.0)) / 0.45, 0, 1) * Math.PI);
    calendar(x, 830, 430, t < v(63.2) ? 1915 : 2014, ma, flp);
    { const [px, py] = P(MID[0] - 0.0006, MID[1] - 0.0012); prop(x, 'memorial', px, py, 300 * pop(t, v(64.9), 0.45), { ay: 0.9, a: ma });
      label(x, 'Christmas Truce memorial', px, py + 70, { size: 46, a: ss(v(65.3), v(65.7), t) * (1 - ss(v(66.6), v(67.2), t)) }); }
    label(x, 'Christmas Day, 1914', CX, 420, { size: 70, font: SERIF, weight: 700, col: '#fff3d6', a: ss(v(68.8), v(69.6), t) });
  }
  snow(x, t, 1.3 * ss(-0.2, 0.2, t) * (1 - ss(v(6.3), v(7.2), t)) + 0.8 * ss(v(20.6), v(21.6), t) * (1 - ss(v(33.3), v(34.6), t)) + ss(v(67.4), v(68.6), t));
  xmasHook(x, t);
}

const STORY = {
  hookEnd: v(6.5),
  shake: t => 0.8 * ss(0.12, 0.2, t) * (1 - ss(0.3, 0.75, t)),
  plates: ['globe', 'world', 'eu6', 'wf8', 'fl11', 'fl13', 'fl15', 'fl17', 'fl18'],
  feather: { eu6: 0.12, wf8: 0.12 },
  props: ['field', 'sol-brit', 'sol-ger', 'handshake', 'tree-candles', 'football', 'ic-cig', 'ic-choc', 'ic-buttons', 'ic-cross', 'memorial', 'gun'],
  keys: /^(christmas|1914|war|europe|440|switzerland|flanders|football|lights|germans|trees|candles|silent|night|british|gun|nobody|middle|100,000|cigarettes|chocolate|buttons|dead|together|ball|3-2|generals|furious|firing|never|memorial|stopped)$/i,
  cam: CAM,
  draw,
};
export const createMap = canvas => run(canvas, STORY);
