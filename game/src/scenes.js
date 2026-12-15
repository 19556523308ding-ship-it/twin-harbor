// Twin Harbor — four hand-drawn (in code) scenes. Each scene is drawn twice;
// `variant` 0 is the original, 1 carries the differences listed in `diffs`.
// Coordinates are in a 640x480 logical space for both panels.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [28, 4, 20], [-28, 6, 18], [8, -12, 20]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  rr(c, x - 44 * s, y, 92 * s, 18 * s, 9 * s); c.fill();
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 14 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function house(c, x, y, w, h, wall, roof, litWindows) {
  rect(c, x, y, w, h, wall);
  tri(c, x - 6, y + 2, x + w / 2, y - h * 0.55, x + w + 6, y + 2, roof);
  rect(c, x + w * 0.42, y + h * 0.45, w * 0.18, h * 0.55, '#5b3a29');
  const wins = [[0.14, 0.22], [0.68, 0.22], [0.14, 0.58], [0.68, 0.58]];
  wins.forEach(([fx, fy], i) => {
    rect(c, x + w * fx, y + h * fy, w * 0.17, h * 0.24, litWindows.includes(i) ? '#ffd97a' : '#33506b');
    line(c, x + w * fx + w * 0.085, y + h * fy, x + w * fx + w * 0.085, y + h * (fy + 0.24), '#22303f', 1.6);
  });
}
function boat(c, x, y, s, hull, sail, stripe) {
  tri(c, x, y - 78 * s, x, y - 6 * s, x + 46 * s, y - 6 * s, sail);
  tri(c, x - 4 * s, y - 62 * s, x - 4 * s, y - 6 * s, x - 34 * s, y - 6 * s, '#f4ead2');
  if (stripe) { c.save(); c.beginPath(); c.moveTo(x, y - 78 * s); c.lineTo(x, y - 6 * s); c.lineTo(x + 46 * s, y - 6 * s); c.closePath(); c.clip(); rect(c, x, y - 34 * s, 48 * s, 11 * s, stripe); c.restore(); }
  line(c, x, y - 84 * s, x, y + 4 * s, '#4a3220', 3.4 * s);
  c.beginPath();
  c.moveTo(x - 48 * s, y); c.lineTo(x + 56 * s, y); c.lineTo(x + 40 * s, y + 20 * s); c.lineTo(x - 32 * s, y + 20 * s);
  c.closePath(); c.fillStyle = hull; c.fill();
  rect(c, x - 48 * s, y - 4 * s, 104 * s, 6 * s, '#7a4b2a');
}
function tree(c, x, y, s, leaf, trunk = '#5b3a29') {
  rect(c, x - 4 * s, y - 42 * s, 8 * s, 42 * s, trunk);
  for (const [dx, dy, r] of [[0, -72, 34], [-26, -50, 24], [26, -50, 24], [0, -44, 27]]) circ(c, x + dx * s, y + dy * s, r * s, leaf);
}
function lamp(c, x, y, s, glow) {
  line(c, x, y, x, y - 74 * s, '#26313d', 4 * s);
  line(c, x, y - 74 * s, x + 18 * s, y - 74 * s, '#26313d', 3.4 * s);
  if (glow) { const g = c.createRadialGradient(x + 20 * s, y - 64 * s, 2, x + 20 * s, y - 64 * s, 42 * s); g.addColorStop(0, 'rgba(255,214,120,.75)'); g.addColorStop(1, 'rgba(255,214,120,0)'); circ(c, x + 20 * s, y - 64 * s, 42 * s, g); }
  circ(c, x + 20 * s, y - 64 * s, 8 * s, glow ? '#ffe3a1' : '#9fb4c4');
  tri(c, x + 8 * s, y - 72 * s, x + 20 * s, y - 84 * s, x + 32 * s, y - 72 * s, '#26313d');
}
function cat(c, x, y, s, fur, collar) {
  c.beginPath(); c.ellipse(x, y, 24 * s, 13 * s, 0, 0, Math.PI * 2); c.fillStyle = fur; c.fill();
  circ(c, x + 22 * s, y - 10 * s, 12 * s, fur);
  tri(c, x + 13 * s, y - 18 * s, x + 16 * s, y - 30 * s, x + 21 * s, y - 19 * s, fur);
  tri(c, x + 24 * s, y - 20 * s, x + 30 * s, y - 30 * s, x + 32 * s, y - 17 * s, fur);
  c.beginPath(); c.moveTo(x - 22 * s, y - 2 * s); c.quadraticCurveTo(x - 42 * s, y - 16 * s, x - 36 * s, y - 30 * s);
  c.strokeStyle = fur; c.lineWidth = 6 * s; c.lineCap = 'round'; c.stroke();
  if (collar) { c.beginPath(); c.arc(x + 15 * s, y - 4 * s, 9 * s, 0.4, 2.4); c.strokeStyle = collar; c.lineWidth = 4 * s; c.stroke(); circ(c, x + 18 * s, y + 5 * s, 3.4 * s, '#ffd97a'); }
  circ(c, x + 26 * s, y - 12 * s, 1.8 * s, '#1d2733');
}
function bunting(c, x1, y1, x2, y2, sag, colors, skip = -1) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = 'rgba(30,35,45,.65)'; c.lineWidth = 2; c.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    tri(c, x - 11, y, x + 11, y, x, y + 24, colors[i % colors.length]);
  }
}

/* ---------------- Level 1: Harbor at Dawn ---------------- */
function drawHarbor(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#2c4a7c'); sky.addColorStop(0.55, '#7fa8c9'); sky.addColorStop(1, '#f6c98b');
  rect(c, 0, 0, 640, 480, sky);
  const R = rng(7101);
  for (let i = 0; i < 46; i++) { const x = R() * 640, y = R() * 150; circ(c, x, y, 1 + R() * 1.6, 'rgba(255,255,255,.75)'); }
  // moon (diff: crescent flips)
  circ(c, 86, 72, 30, '#f7ead0');
  circ(c, v ? 70 : 102, 62, 26, '#35537f');
  if (!v) star(c, 168, 58, 11, '#ffe9a8'); // diff: bright star vanishes
  cloud(c, 300, 74, 1, 'rgba(255,240,220,.88)');
  cloud(c, 520, 52, 0.8, 'rgba(255,240,220,.8)');
  cloud(c, 150, 138, 0.65, 'rgba(250,230,210,.7)');
  gull(c, 250, 118, 1, '#31465e'); gull(c, 292, 96, 0.8, '#31465e');
  if (!v) gull(c, 448, 108, 0.9, '#31465e'); // diff: third gull
  // far hills
  c.beginPath(); c.moveTo(0, 300);
  for (const [x, y] of [[90, 238], [190, 282], [300, 228], [420, 286], [520, 244], [640, 292]]) c.lineTo(x, y);
  c.lineTo(640, 330); c.lineTo(0, 330); c.closePath(); c.fillStyle = '#4d6f8e'; c.fill();
  // lighthouse on the point
  const lx = 548;
  tri(c, lx - 52, 338, lx + 62, 338, lx + 30, 292, '#3d5a74');
  for (let i = 0; i < 4; i++) {
    const y = 292 - i * 34, w = 30 - i * 2.4;
    rect(c, lx - w / 2, y - 34, w, 34, i % 2 ? '#f2ede2' : (v && i === 2 ? '#2e7f86' : '#c94f4f')); // diff: stripe colour
  }
  rect(c, lx - 15, 138, 30, 20, '#26313d');
  circ(c, lx, 148, 7, '#ffe3a1');
  tri(c, lx - 18, 138, lx, 120, lx + 18, 138, '#26313d');
  const beam = c.createLinearGradient(lx, 148, lx - 210, 196);
  beam.addColorStop(0, 'rgba(255,227,161,.5)'); beam.addColorStop(1, 'rgba(255,227,161,0)');
  tri(c, lx - 6, 142, lx - 215, 178 + Math.sin(t * 0.7) * 8, lx - 215, 222 + Math.sin(t * 0.7) * 8, beam);
  // shore houses
  house(c, 34, 262, 86, 74, '#e8dcc4', '#8a4b3a', v ? [0, 2] : [0, 1, 2]); // diff: window goes dark
  house(c, 132, 276, 74, 60, '#d9e4ea', '#3f6d7a', [1, 3]);
  house(c, 214, 266, 80, 70, '#f0dfc8', '#74553a', [0, 3]);
  tree(c, 318, 338, 0.9, '#3f7355');
  tree(c, 356, 342, 0.7, '#4c8464');
  rect(c, 0, 322, 640, 14, '#5d7a68');
  // water
  const sea = c.createLinearGradient(0, 330, 0, 480);
  sea.addColorStop(0, '#e9b57e'); sea.addColorStop(0.18, '#5d8fae'); sea.addColorStop(1, '#2c5a7c');
  rect(c, 0, 330, 640, 150, sea);
  const R2 = rng(991);
  for (let i = 0; i < 90; i++) {
    const x = R2() * 640, y = 338 + R2() * 132, w = 8 + R2() * 26;
    line(c, x, y, x + w, y, `rgba(255,240,210,${0.12 + R2() * 0.3})`, 2);
  }
  boat(c, 150, 392, 1.05, '#8a4b3a', '#fdf6e3', v ? null : '#c94f4f'); // diff: sail stripe gone
  boat(c, 392, 368, 0.72, '#2e6d7a', '#f4ead2', '#2e7f86');
  boat(c, 492, 414, 0.55, '#74553a', '#fdf6e3', null);
  // buoy (diff: colour)
  circ(c, 292, 430, 13, v ? '#f2b134' : '#d84f4f');
  rect(c, 279, 424, 26, 7, '#f2ede2');
  line(c, 292, 418, 292, 404, '#26313d', 3);
  circ(c, 292, 401, 4, '#ffe3a1');
  // dock + cat
  rect(c, 0, 446, 250, 12, '#6b4a2f');
  for (let x = 8; x < 250; x += 34) rect(c, x, 446, 7, 34, '#54382a');
  for (let x = 0; x < 250; x += 42) line(c, x, 446, x + 42, 446, '#8a6544', 2);
  lamp(c, 44, 448, 0.9, true);
  cat(c, 196, 438, 0.95, '#3a3f4a', v ? null : '#d84f4f'); // diff: collar gone
  // crates & barrels
  rect(c, 96, 420, 30, 26, '#9a6b42'); line(c, 96, 420, 126, 446, '#6b4a2f', 2); line(c, 126, 420, 96, 446, '#6b4a2f', 2);
  rr(c, 132, 416, 24, 30, 6); c.fillStyle = '#7a4b2a'; c.fill();
  line(c, 132, 426, 156, 426, '#54382a', 3); line(c, 132, 437, 156, 437, '#54382a', 3);
}

/* ---------------- Level 2: Market at Noon ---------------- */
function stall(c, x, y, w, awn, goods) {
  rect(c, x, y, w, 86, '#e9dcc2');
  rect(c, x - 4, y + 52, w + 8, 10, '#8a6544');
  for (let i = 0; i < 6; i++) tri(c, x - 8 + i * (w + 16) / 6, y - 34, x - 8 + (i + 1) * (w + 16) / 6, y - 34, x - 8 + (i + 0.5) * (w + 16) / 6, y - 2, i % 2 ? '#f6efe0' : awn);
  rect(c, x - 8, y - 40, w + 16, 9, awn);
  line(c, x + 4, y - 34, x + 4, y + 86, '#6b4a2f', 4);
  line(c, x + w - 4, y - 34, x + w - 4, y + 86, '#6b4a2f', 4);
  goods(c, x, y, w);
}
function cratesOf(c, x, y, w, colors, rows = 2) {
  for (let rI = 0; rI < rows; rI++) for (let i = 0; i < 5; i++) {
    const cx = x + 14 + i * (w - 24) / 4, cy = y + 38 - rI * 17;
    circ(c, cx, cy, 9, colors[(i + rI) % colors.length]);
    circ(c, cx - 3, cy - 3, 2.6, 'rgba(255,255,255,.55)');
  }
}
function drawMarket(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#8ec9e8'); sky.addColorStop(1, '#e8f3e2');
  rect(c, 0, 0, 640, 480, sky);
  circ(c, 566, 64, 34, '#ffd94d'); circ(c, 566, 64, 46, 'rgba(255,217,77,.25)');
  cloud(c, 120, 66, 0.9, 'rgba(255,255,255,.95)');
  cloud(c, 360, 48, 0.7, 'rgba(255,255,255,.9)');
  // clock tower
  rect(c, 286, 84, 68, 216, '#e3d3ae');
  tri(c, 278, 86, 320, 34, 362, 86, '#a34a3a');
  circ(c, 320, 128, 24, '#fdf6e3');
  c.beginPath(); c.arc(320, 128, 24, 0, Math.PI * 2); c.strokeStyle = '#6b4a2f'; c.lineWidth = 3; c.stroke();
  line(c, 320, 128, 320, 112, '#26313d', 3.4);
  line(c, 320, 128, v ? 306 : 334, v ? 140 : 138, '#26313d', 3); // diff: clock hands
  rect(c, 306, 196, 28, 44, '#5b3a29');
  circ(c, 320, 188, 9, '#33506b');
  house(c, 18, 196, 96, 104, '#f2e3c2', '#b45a41', []);
  house(c, 452, 190, 104, 110, '#e8d8e8', '#5d6d9e', []);
  house(c, 140, 216, 84, 84, '#dcead2', '#4c8464', []);
  bunting(c, 30, 150, 286, 108, 44, ['#d84f4f', '#f2b134', '#2e7f86', '#7a5fa0'], v ? 4 : -1); // diff: pennant missing
  bunting(c, 354, 108, 610, 146, 44, ['#2e7f86', '#d84f4f', '#f2b134', '#4c8464']);
  // ground
  rect(c, 0, 300, 640, 180, '#c9b18a');
  const R = rng(4242);
  for (let i = 0; i < 130; i++) { const x = R() * 640, y = 306 + R() * 166; c.beginPath(); c.ellipse(x, y, 12 + R() * 14, 4.5, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(120,95,60,.22)'; c.fill(); }
  stall(c, 26, 330, 168, '#c94f4f', (cc, x, y, w) => cratesOf(cc, x, y, w, ['#e84f3d', '#f28c28', '#f6c945']));
  stall(c, 236, 344, 168, v ? '#7a5fa0' : '#2e7f86', (cc, x, y, w) => { // diff: awning colour
    for (let i = 0; i < 4; i++) { rr(cc, x + 16 + i * 38, y + 14, 30, 34, 4); cc.fillStyle = ['#7fb069', '#a7c957', '#588157', '#dde5b6'][i]; cc.fill(); }
  });
  stall(c, 446, 330, 168, '#e08a2e', (cc, x, y, w) => {
    for (let i = 0; i < 5; i++) {
      const fx = x + 24 + i * 30;
      tri(cc, fx - 10, y + 44, fx + 10, y + 44, fx, y + 8, ['#e56399', '#f2b134', '#9b5de5', '#ef476f', '#ffd166'][i]);
      circ(cc, fx, y + 8, 6, '#fff3d6');
    }
    if (!v) star(cc, x + w - 18, y - 52, 10, '#ffd94d'); // diff: stall star gone
  });
  // fountain
  c.beginPath(); c.ellipse(320, 458, 86, 17, 0, 0, Math.PI * 2); c.fillStyle = '#7fb3c8'; c.fill();
  c.beginPath(); c.ellipse(320, 454, 92, 18, 0, 0, Math.PI); c.fillStyle = '#b8a888'; c.fill();
  rect(c, 312, 410, 16, 44, '#a89a7c');
  circ(c, 320, 404, 13, '#b8a888');
  for (const dx of [-34, -18, 18, 34]) {
    c.beginPath(); c.moveTo(320, 398); c.quadraticCurveTo(320 + dx, 382, 320 + dx * 1.7, 448);
    c.strokeStyle = 'rgba(190,230,250,.85)'; c.lineWidth = 2.6; c.stroke();
  }
  // bicycle (diff: basket flowers)
  const bx = 128, by = 452;
  for (const dx of [-30, 30]) { c.beginPath(); c.arc(bx + dx, by, 19, 0, Math.PI * 2); c.strokeStyle = '#26313d'; c.lineWidth = 3.4; c.stroke(); }
  line(c, bx - 30, by, bx - 4, by - 26, '#2e7f86', 3.6); line(c, bx - 4, by - 26, bx + 24, by - 28, '#2e7f86', 3.6);
  line(c, bx + 24, by - 28, bx + 30, by, '#2e7f86', 3.6); line(c, bx - 4, by - 26, bx + 2, by, '#2e7f86', 3.6);
  line(c, bx + 2, by, bx + 30, by, '#2e7f86', 3.6); line(c, bx - 12, by - 32, bx + 2, by - 32, '#26313d', 4);
  if (!v) { rr(c, bx + 34, by - 34, 26, 20, 3); c.fillStyle = '#9a6b42'; c.fill(); for (const [dx, col] of [[40, '#ef476f'], [50, '#ffd166'], [58, '#e56399']]) circ(c, bx + dx, by - 38, 6, col); }
  // dog by the fountain (diff: spot)
  const dx0 = 468, dy0 = 452;
  c.beginPath(); c.ellipse(dx0, dy0, 30, 16, 0, 0, Math.PI * 2); c.fillStyle = '#e8dcc4'; c.fill();
  if (!v) { c.beginPath(); c.ellipse(dx0 - 8, dy0 - 4, 13, 9, 0.4, 0, Math.PI * 2); c.fillStyle = '#8a5a3a'; c.fill(); }
  circ(c, dx0 + 30, dy0 - 14, 14, '#e8dcc4');
  c.beginPath(); c.ellipse(dx0 + 24, dy0 - 20, 6, 11, 0.5, 0, Math.PI * 2); c.fillStyle = '#8a5a3a'; c.fill();
  circ(c, dx0 + 35, dy0 - 16, 2.2, '#26313d'); circ(c, dx0 + 43, dy0 - 10, 3, '#26313d');
  for (const lx2 of [-20, -8, 14, 24]) line(c, dx0 + lx2, dy0 + 10, dx0 + lx2, dy0 + 24, '#d9c8a8', 6);
  c.beginPath(); c.moveTo(dx0 - 28, dy0 - 6); c.quadraticCurveTo(dx0 - 44, dy0 - 20, dx0 - 38, dy0 - 30);
  c.strokeStyle = '#e8dcc4'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
  // pigeons (diff: one fewer)
  const pigeon = (x, y) => { c.beginPath(); c.ellipse(x, y, 11, 7, 0, 0, Math.PI * 2); c.fillStyle = '#8d9db0'; c.fill(); circ(c, x + 10, y - 6, 5, '#6d7f95'); tri(c, x + 14, y - 6, x + 20, y - 4, x + 14, y - 2, '#f2b134'); };
  pigeon(226, 462); pigeon(262, 470); if (!v) pigeon(398, 466);
  lamp(c, 606, 448, 0.85, false);
  tree(c, 66, 322, 0.75, '#5d9c6e');
}

/* ---------------- Level 3: The Glasshouse ---------------- */
function drawGlass(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#bfe3d8'); sky.addColorStop(1, '#eef3d8');
  rect(c, 0, 0, 640, 480, sky);
  // glass panes
  c.strokeStyle = 'rgba(90,130,120,.35)'; c.lineWidth = 3;
  for (let x = 0; x <= 640; x += 80) line(c, x, 0, x, 480, 'rgba(90,130,120,.30)', 3);
  for (let y = 0; y <= 480; y += 80) line(c, 0, y, 640, y, 'rgba(90,130,120,.22)', 2);
  c.beginPath(); c.moveTo(0, 120); c.quadraticCurveTo(320, -60, 640, 120);
  c.strokeStyle = 'rgba(70,110,100,.5)'; c.lineWidth = 7; c.stroke();
  circ(c, 92, 76, 30, 'rgba(255,217,77,.9)');
  // hanging plants
  const hang = (x, len, leaf) => {
    line(c, x, 0, x, len, '#7a6a4a', 2.4);
    c.beginPath(); c.moveTo(x - 20, len); c.lineTo(x + 20, len); c.lineTo(x + 13, len + 26); c.lineTo(x - 13, len + 26); c.closePath();
    c.fillStyle = '#b45a41'; c.fill();
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; circ(c, x + Math.cos(a) * 24, len - 6 - Math.sin(a) * 16, 10, leaf); }
  };
  hang(150, 92, '#4c8464'); hang(320, 66, '#5d9c6e'); hang(492, 98, '#3f7355');
  if (!v) { // diff: butterfly
    const bx = 408, by = 132 + Math.sin(t * 2) * 4;
    c.beginPath(); c.ellipse(bx - 10, by, 11, 7, -0.6, 0, Math.PI * 2); c.fillStyle = '#9b5de5'; c.fill();
    c.beginPath(); c.ellipse(bx + 10, by, 11, 7, 0.6, 0, Math.PI * 2); c.fillStyle = '#c77dff'; c.fill();
    line(c, bx, by - 8, bx, by + 9, '#26313d', 3);
  }
  // back shelf of pots
  rect(c, 30, 252, 580, 10, '#8a6544');
  const pot = (x, y, s, flower) => {
    c.beginPath(); c.moveTo(x - 16 * s, y); c.lineTo(x + 16 * s, y); c.lineTo(x + 11 * s, y + 26 * s); c.lineTo(x - 11 * s, y + 26 * s); c.closePath();
    c.fillStyle = '#b45a41'; c.fill(); rect(c, x - 18 * s, y - 6 * s, 36 * s, 8 * s, '#a34a3a');
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; line(c, x, y - 4 * s, x + Math.cos(a) * 30 * s, y - 4 * s + Math.sin(a) * 30 * s, '#4c8464', 3 * s); circ(c, x + Math.cos(a) * 32 * s, y - 4 * s + Math.sin(a) * 32 * s, 7 * s, flower); }
  };
  pot(84, 226, 1, '#ef476f'); pot(168, 226, 0.9, '#ffd166'); pot(252, 226, 1, '#e56399');
  pot(392, 226, 0.9, v ? '#ef476f' : '#9b5de5'); // diff: flower colour
  pot(476, 226, 1, '#f28c28'); pot(556, 226, 0.9, '#ffd166');
  // tall palm (diff: coconut count)
  const px = 322;
  c.beginPath(); c.moveTo(px, 430); c.quadraticCurveTo(px + 14, 340, px + 6, 268);
  c.strokeStyle = '#8a6544'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    c.beginPath(); c.moveTo(px + 6, 268);
    c.quadraticCurveTo(px + 6 + Math.cos(a) * 78, 268 - Math.sin(a) * 62, px + 6 + Math.cos(a) * 118, 268 - Math.sin(a) * 40 + 34);
    c.strokeStyle = i % 2 ? '#3f7355' : '#4c8464'; c.lineWidth = 7; c.stroke();
  }
  circ(c, px - 6, 282, 10, '#7a5a34'); circ(c, px + 16, 284, 10, '#8a6544');
  if (!v) circ(c, px + 5, 296, 9, '#7a5a34');
  // ground + path
  rect(c, 0, 404, 640, 76, '#7fae6e');
  c.beginPath(); c.moveTo(272, 480); c.lineTo(306, 404); c.lineTo(348, 404); c.lineTo(396, 480); c.closePath();
  c.fillStyle = '#d9c8a8'; c.fill();
  const R = rng(777);
  for (let i = 0; i < 70; i++) { const x = R() * 640, y = 410 + R() * 64; line(c, x, y, x + 3, y - 9, '#5d9c6e', 2.2); }
  // flower beds
  const bed = (x, colors) => {
    c.beginPath(); c.ellipse(x, 448, 96, 26, 0, 0, Math.PI * 2); c.fillStyle = '#6b4a2f'; c.fill();
    const Rb = rng(x);
    for (let i = 0; i < 26; i++) {
      const fx = x - 84 + Rb() * 168, fy = 432 + Rb() * 30;
      line(c, fx, fy + 8, fx, fy, '#4c8464', 2);
      circ(c, fx, fy - 3, 5.5, colors[i % colors.length]);
      circ(c, fx, fy - 3, 2, '#fff3d6');
    }
  };
  bed(128, ['#ef476f', '#ffd166', '#e56399', '#ffffff']);
  bed(516, ['#9b5de5', '#f28c28', '#ef476f', '#ffd166']);
  // watering can (diff: colour) + tools
  const wx = 218, wy = 428;
  rr(c, wx, wy, 44, 34, 7); c.fillStyle = v ? '#c94f4f' : '#2e7f86'; c.fill();
  line(c, wx + 4, wy + 8, wx - 26, wy - 8, v ? '#c94f4f' : '#2e7f86', 7);
  circ(c, wx - 30, wy - 10, 7, '#9fb4c4');
  c.beginPath(); c.arc(wx + 24, wy - 2, 17, Math.PI, 0); c.strokeStyle = '#26313d'; c.lineWidth = 4; c.stroke();
  // birdhouse (diff: roof)
  line(c, 574, 404, 574, 318, '#6b4a2f', 7);
  rect(c, 548, 272, 52, 48, '#e8dcc4');
  tri(c, 542, 274, 574, v ? 238 : 246, 606, 274, v ? '#2e7f86' : '#c94f4f');
  circ(c, 574, 292, 10, '#26313d');
  line(c, 562, 310, 586, 310, '#6b4a2f', 4);
  if (!v) { circ(c, 574, 306, 6, '#4a90c2'); circ(c, 579, 301, 4.4, '#7fb3d8'); tri(c, 583, 301, 590, 303, 583, 305, '#f2b134'); } // diff: bird
  // bench + book (diff: book colour) + teacup
  rect(c, 56, 372, 128, 10, '#8a6544'); rect(c, 56, 342, 128, 8, '#9a7350'); rect(c, 56, 356, 128, 8, '#9a7350');
  rect(c, 64, 382, 9, 34, '#6b4a2f'); rect(c, 166, 382, 9, 34, '#6b4a2f');
  rr(c, 92, 356, 40, 15, 3); c.fillStyle = v ? '#2e7f86' : '#c94f4f'; c.fill();
  rect(c, 96, 359, 32, 4, '#fdf6e3');
  rr(c, 146, 358, 18, 13, 3); c.fillStyle = '#fdf6e3'; c.fill();
  c.beginPath(); c.arc(166, 364, 6, -1.2, 1.2); c.strokeStyle = '#fdf6e3'; c.lineWidth = 3; c.stroke();
  // snail on path (diff: shell spiral colour / presence of antenna ball)
  const sx = 356, sy = 452;
  c.beginPath(); c.ellipse(sx, sy, 26, 10, 0, 0, Math.PI * 2); c.fillStyle = '#a7c957'; c.fill();
  circ(c, sx - 8, sy - 14, 17, '#f28c28');
  c.beginPath(); c.arc(sx - 8, sy - 14, 10, 0, Math.PI * 2); c.strokeStyle = '#b45a41'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(sx - 8, sy - 14, 4.5, 0, Math.PI * 2); c.stroke();
  line(c, sx + 20, sy - 6, sx + 28, sy - 22, '#a7c957', 3.4);
  if (!v) circ(c, sx + 29, sy - 24, 4, '#588157');
  tree(c, 40, 404, 0.8, '#4c8464');
  // sunbeam
  const beam = c.createLinearGradient(92, 76, 420, 430);
  beam.addColorStop(0, 'rgba(255,240,190,.28)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
  tri(c, 70, 60, 130, 44, 470, 430, beam);
}

/* ---------------- Level 4: Night Festival ---------------- */
function drawFestival(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#141b38'); sky.addColorStop(0.6, '#2c2a55'); sky.addColorStop(1, '#4a3566');
  rect(c, 0, 0, 640, 480, sky);
  const R = rng(31337);
  for (let i = 0; i < 110; i++) circ(c, R() * 640, R() * 260, 0.8 + R() * 1.7, 'rgba(255,255,255,.85)');
  circ(c, 84, 70, 27, '#f7ead0'); circ(c, 98, 60, 23, '#1a2148');
  // fireworks (diff: one burst colour / missing spark)
  const firework = (x, y, col, n = 14) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, r1 = 16, r2 = 44 + (i % 3) * 9;
      line(c, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, col, 3);
      circ(c, x + Math.cos(a) * (r2 + 7), y + Math.sin(a) * (r2 + 7), 3, col);
    }
    circ(c, x, y, 5, '#fff3d6');
  };
  firework(470, 96, v ? '#4cc9f0' : '#ef476f');
  firework(588, 168, '#ffd166', 12);
  if (!v) firework(196, 84, '#7bf1a8', 11);
  // ferris wheel
  const fx = 452, fy = 268, fr = 118;
  line(c, fx, fy, fx - 62, 452, '#8d9db0', 7); line(c, fx, fy, fx + 62, 452, '#8d9db0', 7);
  c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2); c.strokeStyle = '#cfd8e6'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(fx, fy, fr * 0.62, 0, Math.PI * 2); c.strokeStyle = 'rgba(207,216,230,.55)'; c.lineWidth = 3; c.stroke();
  const cabCols = ['#ef476f', '#ffd166', '#4cc9f0', '#7bf1a8', '#c77dff', '#f28c28'];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.26;
    const x = fx + Math.cos(a) * fr, y = fy + Math.sin(a) * fr;
    line(c, fx, fy, x, y, 'rgba(207,216,230,.7)', 2.6);
    if (v && i === 3) continue; // diff: cabin missing
    rr(c, x - 15, y + 2, 30, 24, 7); c.fillStyle = cabCols[i % 6]; c.fill();
    rect(c, x - 9, y + 7, 18, 10, 'rgba(255,243,214,.9)');
    circ(c, x, y, 4, '#ffe3a1');
  }
  circ(c, fx, fy, 13, '#ffd166'); star(c, fx, fy, 9, '#b45a41');
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; circ(c, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 2.6, i % 2 ? '#ffe3a1' : '#ef9fc0'); }
  // carousel
  const cx = 150;
  tri(c, cx - 118, 238, cx, 158, cx + 118, 238, v ? '#2e7f86' : '#c94f4f'); // diff: canopy colour
  for (let i = 0; i < 6; i++) tri(c, cx - 118 + i * 39, 238, cx, 158, cx - 79 + i * 39, 238, i % 2 ? 'rgba(253,246,227,.85)' : 'rgba(0,0,0,0)');
  star(c, cx, 146, 13, '#ffd94d');
  rect(c, cx - 6, 238, 12, 176, '#8a6544');
  c.beginPath(); c.ellipse(cx, 426, 126, 20, 0, 0, Math.PI * 2); c.fillStyle = '#5d4a7a'; c.fill();
  c.beginPath(); c.ellipse(cx, 420, 126, 20, 0, 0, Math.PI * 2); c.fillStyle = '#7a5fa0'; c.fill();
  const horse = (x, y, s, body, mane) => {
    line(c, x, 244, x, y + 6, '#cfd8e6', 3.4);
    c.beginPath(); c.ellipse(x, y, 30 * s, 15 * s, 0, 0, Math.PI * 2); c.fillStyle = body; c.fill();
    c.beginPath(); c.ellipse(x + 30 * s, y - 16 * s, 13 * s, 9 * s, -0.6, 0, Math.PI * 2); c.fill();
    tri(c, x + 18 * s, y - 22 * s, x + 26 * s, y - 34 * s, x + 32 * s, y - 20 * s, mane);
    for (const [lx2, bend] of [[-20, -8], [-10, 6], [16, 8], [24, -6]]) {
      line(c, x + lx2 * s, y + 10 * s, x + (lx2 + bend) * s, y + 30 * s, body, 6 * s);
    }
    c.beginPath(); c.moveTo(x - 28 * s, y - 6 * s); c.quadraticCurveTo(x - 44 * s, y + 8 * s, x - 38 * s, y + 24 * s);
    c.strokeStyle = mane; c.lineWidth = 6 * s; c.lineCap = 'round'; c.stroke();
    rr(c, x - 13 * s, y - 16 * s, 26 * s, 13 * s, 4); c.fillStyle = mane; c.fill();
    circ(c, x + 34 * s, y - 19 * s, 2.2 * s, '#26313d');
  };
  horse(cx - 74, 330, 0.95, '#f2ede2', '#c94f4f');
  horse(cx + 6, 352, 1.05, v ? '#8ec9e8' : '#e8b4d8', '#7a5fa0'); // diff: horse colour
  horse(cx + 82, 328, 0.9, '#d9c8a8', '#2e7f86');
  for (let i = 0; i < 11; i++) circ(c, cx - 110 + i * 22, 244, 4.4, i % 2 ? '#ffe3a1' : '#ef9fc0');
  // string lights
  const stringLights = (x1, y1, x2, y2, sag, skip = -1) => {
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    c.strokeStyle = 'rgba(20,24,40,.8)'; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 13; i++) {
      if (i === skip) continue;
      const tt = (i + 0.5) / 13;
      const x = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * ((x1 + x2) / 2) + tt * tt * x2;
      const y = (1 - tt) * (1 - tt) * y1 + 2 * (1 - tt) * tt * (Math.max(y1, y2) + sag) + tt * tt * y2;
      circ(c, x, y + 8, 9, 'rgba(255,214,120,.28)');
      circ(c, x, y + 8, 4.6, ['#ffe3a1', '#ef9fc0', '#9be7ff', '#b8f1cc'][i % 4]);
    }
  };
  stringLights(8, 196, 300, 150, 52, v ? 6 : -1); // diff: bulb out
  stringLights(300, 150, 632, 206, 56);
  // ground, stalls, crowd silhouettes
  rect(c, 0, 440, 640, 40, '#241d42');
  stall(c, 262, 356, 118, '#7a5fa0', (cc, x, y, w) => cratesOf(cc, x, y, w, ['#ef476f', '#ffd166', '#4cc9f0'], 1));
  const person = (x, y, s, col, hat) => {
    circ(c, x, y - 34 * s, 9 * s, '#e8c39e');
    if (hat) { rect(c, x - 13 * s, y - 42 * s, 26 * s, 5 * s, hat); rect(c, x - 8 * s, y - 54 * s, 16 * s, 13 * s, hat); }
    rr(c, x - 11 * s, y - 26 * s, 22 * s, 34 * s, 8 * s); c.fillStyle = col; c.fill();
    line(c, x - 6 * s, y + 8 * s, x - 7 * s, y + 26 * s, '#26313d', 6 * s);
    line(c, x + 6 * s, y + 8 * s, x + 8 * s, y + 26 * s, '#26313d', 6 * s);
  };
  person(64, 446, 0.95, '#c94f4f', v ? null : '#ffd166'); // diff: hat gone
  person(112, 452, 0.85, '#2e7f86', null);
  person(560, 448, 0.95, '#e08a2e', '#4cc9f0');
  person(606, 454, 0.82, '#7a5fa0', null);
  // balloon seller balloon (diff: balloon colour)
  line(c, 560, 408, 540, 356, 'rgba(255,255,255,.7)', 1.8);
  c.beginPath(); c.ellipse(538, 330, 21, 27, 0, 0, Math.PI * 2); c.fillStyle = v ? '#4cc9f0' : '#ef476f'; c.fill();
  c.beginPath(); c.ellipse(530, 318, 6, 11, -0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
  tri(c, 533, 356, 543, 356, 538, 364, v ? '#4cc9f0' : '#ef476f');
  lamp(c, 24, 452, 0.9, true);
  // popcorn cart sign star
  if (!v) star(c, 321, 322, 11, '#ffd94d'); // diff: stall star
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor at Dawn', tag: 'Eight quiet changes on the water',
    draw: drawHarbor,
    diffs: [
      { x: 86, y: 72, r: 40, label: 'The moon turned around' },
      { x: 168, y: 58, r: 30, label: 'A bright star vanished' },
      { x: 448, y: 108, r: 34, label: 'One gull flew away' },
      { x: 548, y: 241, r: 38, label: 'A lighthouse stripe changed colour' },
      { x: 92, y: 278, r: 34, label: 'A cottage window went dark' },
      { x: 164, y: 366, r: 40, label: 'The sail lost its stripe' },
      { x: 292, y: 420, r: 36, label: 'The buoy changed colour' },
      { x: 204, y: 434, r: 40, label: 'The cat lost its collar' },
    ],
  },
  {
    id: 'market', name: 'Market at Noon', tag: 'Seven changes among the stalls',
    draw: drawMarket,
    diffs: [
      { x: 320, y: 128, r: 38, label: 'The clock tells a different time' },
      { x: 158, y: 140, r: 38, label: 'A pennant is missing' },
      { x: 320, y: 330, r: 52, label: 'The middle awning changed colour' },
      { x: 596, y: 278, r: 34, label: 'The flower stall lost its star' },
      { x: 168, y: 424, r: 42, label: 'The bicycle basket is gone' },
      { x: 460, y: 448, r: 44, label: "The dog's spot vanished" },
      { x: 398, y: 466, r: 34, label: 'One pigeon wandered off' },
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', tag: 'Eight changes under the glass',
    draw: drawGlass,
    diffs: [
      { x: 408, y: 132, r: 38, label: 'The butterfly fluttered away' },
      { x: 392, y: 204, r: 40, label: 'A flower changed colour' },
      { x: 327, y: 292, r: 38, label: 'One coconut dropped' },
      { x: 222, y: 440, r: 48, label: 'The watering can changed colour' },
      { x: 574, y: 256, r: 44, label: 'The birdhouse roof changed' },
      { x: 574, y: 304, r: 34, label: 'The little bird left home' },
      { x: 112, y: 362, r: 40, label: 'The book changed colour' },
      { x: 382, y: 432, r: 38, label: "The snail's antenna lost its tip" },
    ],
  },
  {
    id: 'festival', name: 'Night Festival', tag: 'Nine changes after dark — the finale',
    draw: drawFestival,
    diffs: [
      { x: 470, y: 96, r: 62, label: 'A firework changed colour' },
      { x: 196, y: 84, r: 58, label: 'A whole firework is missing' },
      { x: 534, y: 196, r: 44, label: 'A ferris-wheel cabin vanished' },
      { x: 150, y: 198, r: 70, label: 'The carousel canopy changed colour' },
      { x: 156, y: 344, r: 52, label: 'A carousel horse changed colour' },
      { x: 154, y: 196, r: 40, label: 'One string-light bulb went out' },
      { x: 64, y: 404, r: 42, label: 'A festival hat disappeared' },
      { x: 538, y: 330, r: 46, label: 'The balloon changed colour' },
      { x: 321, y: 322, r: 34, label: 'The stall star is gone' },
    ],
  },
];
