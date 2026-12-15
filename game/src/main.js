import { LEVELS } from './scenes.js';

const $ = (id) => document.getElementById(id);
const canvases = [$('left'), $('right')];
const ctxs = canvases.map((cv) => cv.getContext('2d'));
const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // start | play | deep | end — screenshot poses

const state = {
  level: 0,
  unlocked: Number(localStorage.getItem('twin-harbor-unlocked') || 0),
  found: new Set(),
  score: 0,
  mistakes: 0,
  hints: 0,
  startedAt: performance.now(),
  elapsedBefore: 0,
  finished: false,
  cursor: { side: 1, x: 320, y: 240, visible: false },
  hintAt: -1,
  hintUntil: 0,
  wrong: null, // {side,x,y,until}
  pops: [], // {x,y,until} ring pop animation on both panels
  shakeUntil: 0,
};

/* ---------- tiny synth ---------- */
let audio = null;
function tone(freq, dur = 0.14, type = 'sine', gain = 0.16, when = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + when;
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* sound is optional */ }
}
const sfx = {
  found: () => { tone(880, 0.16, 'sine', 0.18); tone(1318, 0.22, 'sine', 0.14, 0.07); },
  wrong: () => tone(164, 0.2, 'triangle', 0.16),
  hint: () => tone(1046, 0.18, 'sine', 0.12),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.16, i * 0.11)),
};

/* ---------- level flow ---------- */
function level() { return LEVELS[state.level]; }
function elapsed() {
  return state.elapsedBefore + (state.finished ? 0 : (performance.now() - state.startedAt) / 1000);
}
function fmtTime(s) {
  s = Math.floor(s);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function say(text, kind = '') {
  const m = $('message');
  m.textContent = text;
  m.className = kind;
}
function startLevel(i, keepScore = true) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0;
  state.hints = 0;
  state.finished = false;
  state.startedAt = performance.now();
  state.elapsedBefore = 0;
  state.hintAt = -1;
  state.wrong = null;
  state.pops = [];
  if (!keepScore) state.score = 0;
  $('overlay').classList.remove('show');
  $('nextBtn').hidden = true;
  $('levelName').textContent = `${i + 1}. ${level().name}`;
  $('levelTag').textContent = level().tag;
  say('Compare the two pictures and click every change you find.');
  renderChrome();
}
function renderChrome() {
  const total = level().diffs.length;
  $('remain').textContent = total - state.found.size;
  $('found').textContent = `${state.found.size} / ${total}`;
  $('score').textContent = state.score;
  $('pips').innerHTML = level().diffs
    .map((_, i) => `<span class="pip${state.found.has(i) ? ' found' : ''}"></span>`).join('');
  $('dots').innerHTML = LEVELS.map((lv, i) =>
    `<button type="button" class="dot${i === state.level ? ' now' : ''}${i < state.unlocked ? ' done' : ''}"
       data-level="${i}" ${i > state.unlocked ? 'disabled' : ''} title="${lv.name}">${i + 1}</button>`).join('');
  for (const b of $('dots').querySelectorAll('button')) {
    b.addEventListener('click', () => startLevel(Number(b.dataset.level)));
  }
}
function finishLevel() {
  state.finished = true;
  state.elapsedBefore = elapsed();
  const secs = state.elapsedBefore;
  const par = 55 + level().diffs.length * 14;
  const stars = state.mistakes === 0 && state.hints === 0 && secs < par ? 3
    : state.mistakes + state.hints * 2 <= 3 ? 2 : 1;
  const bonus = Math.max(0, Math.round((par - secs) * 2));
  state.score += bonus;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.level + 1));
  localStorage.setItem('twin-harbor-unlocked', String(state.unlocked));
  const last = state.level === LEVELS.length - 1;
  $('cardTitle').textContent = last ? 'Every twin unmasked!' : 'Picture complete!';
  $('cardStars').innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('cardText').textContent =
    `${level().name} solved in ${fmtTime(secs)} with ${state.mistakes} wrong click${state.mistakes === 1 ? '' : 's'}`
    + ` and ${state.hints} hint${state.hints === 1 ? '' : 's'}. Speed bonus +${bonus}. Total score ${state.score}.`
    + (last ? ' You found every change in all four pictures — the harbor twins salute you.' : '');
  $('cardNext').textContent = last ? 'Play again from picture 1' : 'Next picture →';
  $('overlay').classList.add('show');
  $('nextBtn').hidden = last;
  sfx.win();
  renderChrome();
}

/* ---------- guessing ---------- */
function guess(side, x, y) {
  if (state.finished) return;
  const diffs = level().diffs;
  let best = -1, bestD = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r && dist < bestD) { best = i; bestD = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.score += 100;
    state.pops.push({ x: diffs[best].x, y: diffs[best].y, until: performance.now() + 650 });
    if (state.hintAt === best) state.hintAt = -1;
    sfx.found();
    const left = diffs.length - state.found.size;
    say(left ? `Found: ${diffs[best].label}. ${left} still hidden.` : `Found: ${diffs[best].label}. That's the last one!`, 'good');
    renderChrome();
    if (left === 0) setTimeout(finishLevel, 750);
  } else {
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 25);
    state.wrong = { side, x, y, until: performance.now() + 600 };
    state.shakeUntil = performance.now() + 320;
    sfx.wrong();
    say('No change there — the twins are identical at that spot. (−25)', 'bad');
    renderChrome();
  }
}
function useHint() {
  if (state.finished) return;
  const hidden = level().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!hidden.length) return;
  state.hintAt = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintUntil = performance.now() + 2600;
  state.hints += 1;
  state.score = Math.max(0, state.score - 40);
  sfx.hint();
  say('A lantern glow marks the neighbourhood of one change… (−40)');
  renderChrome();
}

/* ---------- drawing ---------- */
function drawPanel(side, now) {
  const c = ctxs[side];
  c.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 320;
    c.translate(Math.sin(now / 28) * 5 * k, 0);
  }
  level().draw(c, side, shot ? 1.6 : now / 1000);
  // found markers on both panels
  for (const i of state.found) {
    const d = level().diffs[i];
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
    c.strokeStyle = '#ffd166'; c.lineWidth = 4.5; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.72 + 5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,209,102,.4)'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.arc(d.x + d.r * 0.52, d.y - d.r * 0.52, 11, 0, Math.PI * 2);
    c.fillStyle = '#2e6d4f'; c.fill();
    c.strokeStyle = '#eafff2'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(d.x + d.r * 0.52 - 5, d.y - d.r * 0.52);
    c.lineTo(d.x + d.r * 0.52 - 1.5, d.y - d.r * 0.52 + 4);
    c.lineTo(d.x + d.r * 0.52 + 5.5, d.y - d.r * 0.52 - 4.5);
    c.stroke();
  }
  // pop rings
  for (const p of state.pops) {
    const k = 1 - (p.until - now) / 650;
    if (k < 0 || k > 1) continue;
    c.beginPath(); c.arc(p.x, p.y, 18 + k * 58, 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,209,102,${0.85 * (1 - k)})`; c.lineWidth = 4; c.stroke();
  }
  // hint glow
  if (state.hintAt >= 0 && now < state.hintUntil) {
    const d = level().diffs[state.hintAt];
    const pulse = 0.6 + 0.4 * Math.sin(now / 160);
    const g = c.createRadialGradient(d.x, d.y, 4, d.x, d.y, d.r * 2.1);
    g.addColorStop(0, `rgba(255,227,161,${0.55 * pulse})`);
    g.addColorStop(1, 'rgba(255,227,161,0)');
    c.beginPath(); c.arc(d.x, d.y, d.r * 2.1, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    c.beginPath(); c.arc(d.x, d.y, d.r * (1.15 + 0.12 * Math.sin(now / 160)), 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,209,102,${0.8 * pulse})`; c.lineWidth = 3; c.setLineDash([8, 7]); c.stroke(); c.setLineDash([]);
  }
  // wrong X
  if (state.wrong && state.wrong.side === side && now < state.wrong.until) {
    const { x, y } = state.wrong;
    c.strokeStyle = '#ef476f'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 13, y - 13); c.lineTo(x + 13, y + 13);
    c.moveTo(x + 13, y - 13); c.lineTo(x - 13, y + 13);
    c.stroke();
  }
  // keyboard magnifier
  if (state.cursor.visible && state.cursor.side === side) {
    const { x, y } = state.cursor;
    c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(23,32,58,.65)'; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.6; c.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [[x - 40, y, x - 18, y], [x + 18, y, x + 40, y], [x, y - 40, x, y - 18], [x, y + 18, x, y + 40]]) {
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    }
    c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fillStyle = '#ffd166'; c.fill();
  }
  c.restore();
}
function frame(now) {
  drawPanel(0, now);
  drawPanel(1, now);
  $('clock').textContent = fmtTime(elapsed());
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
canvases.forEach((cv, side) => {
  cv.addEventListener('pointerdown', (e) => {
    const rect = cv.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * 640;
    const y = (e.clientY - rect.top) / rect.height * 480;
    state.cursor = { side, x, y, visible: false };
    guess(side, x, y);
  });
});
window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 26 : 11;
  const cur = state.cursor;
  let handled = true;
  switch (e.key) {
    case 'ArrowLeft': cur.x = Math.max(8, cur.x - step); break;
    case 'ArrowRight': cur.x = Math.min(632, cur.x + step); break;
    case 'ArrowUp': cur.y = Math.max(8, cur.y - step); break;
    case 'ArrowDown': cur.y = Math.min(472, cur.y + step); break;
    case 'Tab': cur.side = 1 - cur.side; break;
    case 'Enter': case ' ': guess(cur.side, cur.x, cur.y); break;
    case 'h': case 'H': useHint(); break;
    case 'r': case 'R': startLevel(state.level); break;
    default: handled = false;
  }
  if (handled) { cur.visible = true; e.preventDefault(); }
});
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startLevel(state.level));
$('nextBtn').addEventListener('click', () => startLevel(Math.min(LEVELS.length - 1, state.level + 1)));
$('cardReplay').addEventListener('click', () => startLevel(state.level));
$('cardNext').addEventListener('click', () =>
  startLevel(state.level === LEVELS.length - 1 ? 0 : state.level + 1));

/* ---------- screenshot poses ---------- */
function pose() {
  if (!shot) return;
  state.unlocked = LEVELS.length - 1;
  if (shot === 'start') {
    startLevel(0, false);
    state.found = new Set([0, 4]);
    state.score = 200;
    say('Found: The moon turned around. 6 still hidden.', 'good');
  } else if (shot === 'play') {
    startLevel(1, false);
    state.found = new Set([0, 2, 5]);
    state.score = 300;
    state.cursor = { side: 1, x: 468, y: 430, visible: true };
    say('Found: The dog\'s spot vanished. 4 still hidden.', 'good');
  } else if (shot === 'deep') {
    startLevel(2, false);
    state.found = new Set([1, 3, 6]);
    state.score = 540;
    state.hintAt = 4;
    state.hintUntil = performance.now() + 1e9;
    say('A lantern glow marks the neighbourhood of one change… (−40)');
  } else if (shot === 'end') {
    startLevel(3, false);
    state.found = new Set([0, 2, 3, 5, 7]);
    state.score = 860;
    say('Found: The balloon changed colour. 4 still hidden.', 'good');
  }
  state.elapsedBefore = 74;
  state.startedAt = performance.now();
  renderChrome();
}

startLevel(0, false);
pose();
requestAnimationFrame(frame);
