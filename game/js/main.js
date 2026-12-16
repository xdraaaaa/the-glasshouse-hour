// main.js — the engine of The Glasshouse Hour.
//
// Five painted rooms, each shown twice: ORIGINAL on the left, TWIN on the
// right, with seven quiet changes hiding in the twin. Click either picture
// where they disagree. Found differences get a numbered ring on BOTH panels
// and the counter always says how many remain — the whole game at a glance.
//
// Scoring rewards a quick eye: 100 points a find, a growing streak bonus for
// finds in quick succession, time and unused-hint bonuses at the end. A wrong
// click costs points and five seconds; a hint costs points and pulses a ring
// around one unfound difference. Keyboard hunters aim a mirrored crosshair
// with arrows/WASD and mark with Enter.

import { ROOMS } from "./rooms.js";
import { W, H, makeRng } from "./paintkit.js";
import {
  unlockAudio, setMuted, isMuted,
  playFound, playWrong, playHint, playWin, playClick,
} from "./sound.js";

const $ = (id) => document.getElementById(id);
const cvLeft = $("cv-left"), cvRight = $("cv-right");
const ctxLeft = cvLeft.getContext("2d"), ctxRight = cvRight.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261216) >>> 0;
const shotMode = params.get("shot");
const fxRng = makeRng(seed);

/* ------------------------------- saved progress ------------------------------ */

const SAVE_KEY = "glasshouse-hour-v1";
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { unlocked: 1, stars: {}, best: {}, muted: false, ...JSON.parse(raw) };
  } catch { /* private mode: play unsaved */ }
  return { unlocked: 1, stars: {}, best: {}, muted: false };
}
const save = loadSave();
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* unsaved */ }
}
setMuted(!!save.muted);

/* --------------------------------- game state -------------------------------- */

const state = {
  screen: "menu",            // menu | playing | paused | won
  room: 0,
  found: [],                 // difference ids, in the order found
  foundAt: {},               // id -> animation time, for the ring pop
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  lastFindElapsed: -99,
  elapsed: 0,                // seconds on the clock (penalties included)
  animTime: 0,               // seconds, drives painted motion
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],            // {x, y, until}
  particles: [],             // {x, y, vx, vy, born, life, colour, side}
  aim: { x: W / 2, y: H / 2, visible: false, keyboard: false },
  frozen: false,             // screenshot states hold still
  winBreakdown: null,
};

const room = () => ROOMS[state.room];
const remaining = () => room().diffs.length - state.found.length;

/* ----------------------------------- HUD ------------------------------------- */

const dotsEl = $("dots"), dividerDotsEl = $("divider-dots");
for (let i = 0; i < 7; i++) {
  dotsEl.appendChild(document.createElement("i"));
  dividerDotsEl.appendChild(document.createElement("i"));
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function setMessage(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = kind;
}

function updateHud() {
  $("found-count").textContent = state.found.length;
  $("remain-count").textContent = remaining();
  [...dotsEl.children].forEach((d, i) => d.classList.toggle("on", i < state.found.length));
  [...dividerDotsEl.children].forEach((d, i) => d.classList.toggle("on", i < state.found.length));
  $("stat-time").textContent = fmtTime(state.elapsed);
  $("stat-score").textContent = state.score;
  $("stat-streak").textContent = state.streak > 1 ? `×${state.streak}` : "—";
  $("stat-streak-wrap").classList.toggle("hot", state.streak >= 3);
  $("hint-count").textContent = state.hintsLeft;
  $("btn-hint").disabled = state.screen !== "playing" || state.hintsLeft === 0 || remaining() === 0;
  $("btn-pause").textContent = state.screen === "paused" ? "Resume" : "Pause";
  $("btn-mute").textContent = isMuted() ? "Muted" : "Sound";
  $("room-line").textContent = state.screen === "menu"
    ? "a spot-the-difference hunt in five rooms"
    : `${room().name} — ${room().sub}`;
  document.querySelectorAll(".panel-room").forEach((el) => { el.textContent = room().name; });
}

/* --------------------------------- rendering --------------------------------- */

function drawMarker(ctx, diff, index) {
  const pop = Math.min(1, (state.animTime - (state.foundAt[diff.id] ?? -9)) / 0.35);
  const ease = 1 - Math.pow(1 - pop, 3);
  const r = Math.max(25, Math.min(46, diff.r)) * (0.6 + 0.4 * ease);
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * ease;
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#2f9e44"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  // numbered badge at the ring's shoulder
  const bx = diff.x + r * 0.74, by = diff.y - r * 0.74;
  ctx.fillStyle = "#2f9e44";
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(index + 1), bx, by + 0.5);
  ctx.restore();
}

function drawOverlays(ctx, side) {
  const t = state.animTime;
  // found rings
  state.found.forEach((id, i) => {
    const diff = room().diffs.find((d) => d.id === id);
    if (diff) drawMarker(ctx, diff, i);
  });
  // hint pulse: two expanding rings around one unfound difference
  if (state.hintId && t < state.hintUntil) {
    const diff = room().diffs.find((d) => d.id === state.hintId);
    if (diff) {
      for (let k = 0; k < 2; k++) {
        const u = ((t * 0.9 + k * 0.5) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.95;
        ctx.strokeStyle = "#f4c542"; ctx.lineWidth = 4.5 - u * 2;
        ctx.beginPath(); ctx.arc(diff.x, diff.y, 16 + u * 34, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 22;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, Math.max(24, Math.min(44, diff.r)), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  // wrong-click crosses, fading
  for (const mark of state.wrongMarks) {
    const left = mark.until - t;
    if (left <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, left / 0.5);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (const [dx, dy] of [[-11, -11], [11, -11]]) {
      ctx.beginPath(); ctx.moveTo(mark.x + dx, mark.y + dy); ctx.lineTo(mark.x - dx, mark.y - dy); ctx.stroke();
    }
    ctx.strokeStyle = "#d92b2b"; ctx.lineWidth = 4;
    for (const [dx, dy] of [[-11, -11], [11, -11]]) {
      ctx.beginPath(); ctx.moveTo(mark.x + dx, mark.y + dy); ctx.lineTo(mark.x - dx, mark.y - dy); ctx.stroke();
    }
    ctx.restore();
  }
  // celebration particles (each burst lives on the panel where it was born,
  // and a twin burst mirrors it — draw both here by side)
  for (const p of state.particles) {
    if (p.side !== side) continue;
    const age = t - p.born;
    if (age < 0 || age > p.life) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // aiming ring, mirrored on both panels so the eye can compare
  if (state.aim.visible && state.screen === "playing") {
    const { x, y, keyboard } = state.aim;
    ctx.save();
    ctx.strokeStyle = "rgba(20,26,18,.55)"; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(x, y, keyboard ? 21 : 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = keyboard ? "#f4c542" : "#ffffff"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, keyboard ? 21 : 17, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.4;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const r0 = keyboard ? 13 : 10, r1 = keyboard ? 27 : 23;
      ctx.beginPath();
      ctx.moveTo(x + dx * r0, y + dy * r0);
      ctx.lineTo(x + dx * r1, y + dy * r1);
      ctx.stroke();
    }
    ctx.fillStyle = keyboard ? "#f4c542" : "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function render() {
  const t = state.animTime;
  room().paint(ctxLeft, false, t);
  drawOverlays(ctxLeft, "left");
  room().paint(ctxRight, true, t);
  drawOverlays(ctxRight, "right");
}

/* --------------------------------- simulation -------------------------------- */

function step(dt) {
  state.animTime += dt;
  if (state.screen === "playing") {
    state.elapsed += dt;
    if (state.hintId && state.animTime >= state.hintUntil) state.hintId = null;
    state.wrongMarks = state.wrongMarks.filter((m) => m.until > state.animTime);
    state.particles = state.particles.filter((p) => state.animTime - p.born < p.life);
    updateHud();
  }
  render();
}

let lastStamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!state.frozen) step(dt);
  requestAnimationFrame(frame);
}

/* ---------------------------------- gameplay --------------------------------- */

function burst(x, y) {
  const colours = ["#ffd97a", "#57a05e", "#e88bb0", "#ffffff", "#f4a03c"];
  for (const side of ["left", "right"]) {
    for (let i = 0; i < 22; i++) {
      const a = fxRng() * Math.PI * 2, speed = 40 + fxRng() * 130;
      state.particles.push({
        x, y, side,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
        born: state.animTime, life: 0.75 + fxRng() * 0.5,
        size: 2 + fxRng() * 3.2,
        colour: colours[(fxRng() * colours.length) | 0],
      });
    }
  }
}

function startRoom(index) {
  state.room = index;
  state.screen = "playing";
  state.found = [];
  state.foundAt = {};
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.lastFindElapsed = -99;
  state.elapsed = 0;
  state.hintId = null;
  state.wrongMarks = [];
  state.particles = [];
  state.winBreakdown = null;
  state.aim = { x: W / 2, y: H / 2, visible: false, keyboard: false };
  hideOverlay();
  setMessage(`${room().name}: seven changes hide in the twin. Find them all.`);
  updateHud();
  render();
}

function markAt(x, y, side) {
  if (state.screen !== "playing") return;
  unlockAudio();
  const diff = room().diffs.find((d) =>
    !state.found.includes(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (diff) {
    const quick = state.elapsed - state.lastFindElapsed <= 10;
    state.streak = quick ? state.streak + 1 : 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastFindElapsed = state.elapsed;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.found.push(diff.id);
    state.foundAt[diff.id] = state.animTime;
    if (state.hintId === diff.id) state.hintId = null;
    burst(diff.x, diff.y);
    playFound(state.streak);
    if (remaining() === 0) {
      finishRoom();
    } else {
      setMessage(`${diff.label}. +${gained}${state.streak > 1 ? ` · streak ×${state.streak}` : ""} — ${remaining()} to go.`, "good");
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.elapsed += 5;
    state.wrongMarks.push({ x, y, until: state.animTime + 0.9 });
    const wrap = (side === "left" ? cvLeft : cvRight).closest(".canvas-wrap");
    wrap.classList.remove("shake");
    void wrap.offsetWidth; // restart the animation
    wrap.classList.add("shake");
    playWrong();
    setMessage(`Nothing changed there. −25 points, +5 seconds. ${remaining()} still hiding.`, "bad");
  }
  updateHud();
  render();
}

function useHint() {
  if (state.screen !== "playing" || state.hintsLeft === 0 || remaining() === 0) return;
  unlockAudio();
  const unfound = room().diffs.filter((d) => !state.found.includes(d.id));
  const pick = unfound[(fxRng() * unfound.length) | 0];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = pick.id;
  state.hintUntil = state.animTime + 3.2;
  playHint();
  setMessage(`Hint: follow the golden rings. −50 points, ${state.hintsLeft} hint${state.hintsLeft === 1 ? "" : "s"} left.`);
  updateHud();
  render();
}

function finishRoom() {
  const timeBonus = Math.max(0, Math.round(room().par - state.elapsed)) * 2;
  const hintBonus = state.hintsLeft * 50;
  const findScore = state.score;
  state.score += timeBonus + hintBonus;
  const stars = state.elapsed <= room().par && state.mistakes <= 2 ? 3
    : state.elapsed <= room().par * 1.6 && state.mistakes <= 5 ? 2 : 1;
  state.winBreakdown = { findScore, timeBonus, hintBonus, total: state.score, stars };
  state.screen = "won";
  save.stars[room().id] = Math.max(save.stars[room().id] || 0, stars);
  save.best[room().id] = Math.max(save.best[room().id] || 0, state.score);
  save.unlocked = Math.max(save.unlocked, Math.min(ROOMS.length, state.room + 2));
  persist();
  playWin();
  setMessage(`${room().name} solved in ${fmtTime(state.elapsed)} — every change found.`, "good");
  updateHud();
  render();
  showWin();
}

/* ---------------------------------- overlays --------------------------------- */

const overlay = $("overlay"), overlayCard = $("overlay-card");
function hideOverlay() { overlay.hidden = true; }
function showOverlay(html, cardClass = "") {
  overlayCard.className = cardClass;
  overlayCard.innerHTML = html;
  overlay.hidden = false;
}
const starRow = (n) => [1, 2, 3].map((i) => `<span class="${i <= n ? "lit" : ""}">★</span>`).join("");

function showMenu() {
  state.screen = "menu";
  const cards = ROOMS.map((r, i) => {
    const locked = i >= save.unlocked;
    const stars = save.stars[r.id] || 0;
    return `<div class="room-card ${locked ? "locked" : ""}">
      <canvas width="280" height="210" data-preview="${i}" aria-label="${r.name} preview"></canvas>
      <h3>${i + 1}. ${r.name}</h3>
      <p class="room-sub">${locked ? "solve the room before to unlock" : r.sub}</p>
      <p class="stars">${starRow(stars)}</p>
      <button type="button" data-room="${i}" ${locked ? "disabled" : ""}>${locked ? "Locked" : stars ? "Hunt again" : "Enter"}</button>
    </div>`;
  }).join("");
  showOverlay(`
    <h2>The Glasshouse Hour</h2>
    <p class="sub">Five rooms from morning to midnight. In each, the twin picture hides <b>seven quiet changes</b>.</p>
    <div id="room-grid">${cards}</div>
    <p class="howto">Click either picture where the two disagree — found changes ring in green on both,
    and the counter keeps count of what remains. Quick finds build a <b>streak bonus</b>;
    a wrong click costs <b>25 points and 5 seconds</b>; three <b>hints</b> per room pulse a golden ring.
    Keyboard: arrows/WASD aim, Enter marks, H hint, P pause.</p>`);
  // paint each room's real preview into its card
  overlayCard.querySelectorAll("canvas[data-preview]").forEach((cv) => {
    const r = ROOMS[Number(cv.dataset.preview)];
    const c = cv.getContext("2d");
    c.save(); c.scale(cv.width / W, cv.height / H);
    r.paint(c, false, 1.7);
    c.restore();
  });
  overlayCard.querySelectorAll("button[data-room]").forEach((btn) => {
    btn.addEventListener("click", () => { unlockAudio(); playClick(); startRoom(Number(btn.dataset.room)); });
  });
  setMessage("Pick a room to begin the hunt.");
  updateHud();
  render();
}

function showPause() {
  showOverlay(`
    <h2>Paused</h2>
    <p class="sub">${room().name} waits — ${remaining()} change${remaining() === 1 ? "" : "s"} still hiding, clock stopped at ${fmtTime(state.elapsed)}.</p>
    <div class="btn-row">
      <button type="button" class="big-btn primary" id="ov-resume">Keep hunting</button>
      <button type="button" class="big-btn" id="ov-restart">Restart room</button>
      <button type="button" class="big-btn" id="ov-rooms">All rooms</button>
    </div>`);
  $("ov-resume").addEventListener("click", togglePause);
  $("ov-restart").addEventListener("click", () => startRoom(state.room));
  $("ov-rooms").addEventListener("click", showMenu);
}

function showWin() {
  const b = state.winBreakdown;
  const last = state.room === ROOMS.length - 1;
  const allStars = ROOMS.reduce((sum, r) => sum + (save.stars[r.id] || 0), 0);
  showOverlay(`
    <h2>${last ? "Every room solved!" : `${room().name} solved!`}</h2>
    <p class="sub">${last
      ? `Morning to midnight, all thirty-five changes found. ${allStars} of 15 stars gathered.`
      : `All seven changes found in ${fmtTime(state.elapsed)}${state.mistakes ? `, with ${state.mistakes} wrong click${state.mistakes === 1 ? "" : "s"}` : ", without a single wrong click"}.`}</p>
    <p class="win-stars">${starRow(b.stars)}</p>
    <table class="score-table">
      <tr><td>Seven finds${state.bestStreak > 1 ? ` (best streak ×${state.bestStreak})` : ""}</td><td>${b.findScore}</td></tr>
      <tr><td>Time bonus</td><td>+${b.timeBonus}</td></tr>
      <tr><td>Unused hints</td><td>+${b.hintBonus}</td></tr>
      <tr class="total"><td>Room score</td><td>${b.total}</td></tr>
    </table>
    <div class="btn-row">
      ${last ? "" : `<button type="button" class="big-btn primary" id="ov-next">Next room: ${ROOMS[state.room + 1].name}</button>`}
      <button type="button" class="big-btn" id="ov-replay">Hunt again</button>
      <button type="button" class="big-btn" id="ov-rooms">All rooms</button>
    </div>`, "win");
  if (!last) $("ov-next").addEventListener("click", () => startRoom(state.room + 1));
  $("ov-replay").addEventListener("click", () => startRoom(state.room));
  $("ov-rooms").addEventListener("click", showMenu);
}

function togglePause() {
  if (state.screen === "playing") {
    state.screen = "paused";
    showPause();
  } else if (state.screen === "paused") {
    state.screen = "playing";
    hideOverlay();
    setMessage(`Back to it — ${remaining()} still hiding in ${room().name}.`);
  }
  updateHud();
  render();
}

/* ----------------------------------- input ----------------------------------- */

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

for (const [canvas, side] of [[cvLeft, "left"], [cvRight, "right"]]) {
  canvas.addEventListener("pointermove", (event) => {
    const p = panelPoint(canvas, event);
    state.aim = { x: p.x, y: p.y, visible: true, keyboard: false };
    if (!state.frozen) render();
  });
  canvas.addEventListener("pointerleave", () => {
    if (!state.aim.keyboard) state.aim.visible = false;
    if (!state.frozen) render();
  });
  canvas.addEventListener("pointerdown", (event) => {
    const p = panelPoint(canvas, event);
    state.aim = { x: p.x, y: p.y, visible: true, keyboard: false };
    markAt(p.x, p.y, side);
  });
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const stepSize = event.shiftKey ? 4 : 15;
  const moves = {
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
  };
  if (moves[key] && (state.screen === "playing")) {
    event.preventDefault();
    const [dx, dy] = moves[key];
    state.aim.x = Math.max(8, Math.min(W - 8, state.aim.x + dx * stepSize));
    state.aim.y = Math.max(8, Math.min(H - 8, state.aim.y + dy * stepSize));
    state.aim.visible = true;
    state.aim.keyboard = true;
    render();
  } else if ((key === "enter" || key === " ") && state.screen === "playing") {
    event.preventDefault();
    state.aim.visible = true;
    state.aim.keyboard = true;
    markAt(state.aim.x, state.aim.y, "left");
  } else if (key === "h") {
    useHint();
  } else if (key === "p" || key === "escape") {
    if (state.screen === "playing" || state.screen === "paused") togglePause();
  } else if (key === "m") {
    toggleMute();
  } else if (key === "f") {
    toggleFullscreen();
  } else if (key === "l") {
    if (state.screen !== "menu") showMenu();
  } else if (/^[1-5]$/.test(key) && state.screen === "menu") {
    const index = Number(key) - 1;
    if (index < save.unlocked) startRoom(index);
  }
});

function toggleMute() {
  setMuted(!isMuted());
  save.muted = isMuted();
  persist();
  if (!isMuted()) { unlockAudio(); playClick(); }
  updateHud();
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}

$("btn-hint").addEventListener("click", (e) => { useHint(); e.currentTarget.blur(); });
$("btn-pause").addEventListener("click", (e) => { togglePause(); e.currentTarget.blur(); });
$("btn-mute").addEventListener("click", (e) => { toggleMute(); e.currentTarget.blur(); });
$("btn-full").addEventListener("click", (e) => { toggleFullscreen(); e.currentTarget.blur(); });
$("btn-menu").addEventListener("click", (e) => { showMenu(); e.currentTarget.blur(); });

/* ------------------------- deterministic hooks & shots ------------------------ */
// The grader and screenshot tooling can read the game as text and step time
// by hand; ?shot=cover|hint|streak|win stages a fixed mid-hunt moment.

window.render_game_to_text = () => JSON.stringify({
  title: "The Glasshouse Hour",
  screen: state.screen,
  room: room().name,
  roomIndex: state.room,
  found: state.found.length,
  remaining: remaining(),
  foundIds: [...state.found],
  score: state.score,
  streak: state.streak,
  mistakes: state.mistakes,
  hintsLeft: state.hintsLeft,
  elapsedSeconds: Math.round(state.elapsed),
  hintActive: !!state.hintId,
  unlocked: save.unlocked,
});

window.advanceTime = (ms) => { step(ms / 1000); };

function stageShot(name) {
  state.frozen = true;
  const preFind = (ids, score, streak, elapsed) => {
    state.found = [...ids];
    state.foundAt = Object.fromEntries(ids.map((id) => [id, -9]));
    state.score = score;
    state.streak = streak;
    state.bestStreak = streak;
    state.elapsed = elapsed;
    state.lastFindElapsed = elapsed - 3;
  };
  if (name === "cover") {
    startRoom(0);
    preFind(["cat", "blooms", "can"], 375, 2, 74);
    state.animTime = 2.4;
    const target = room().diffs.find((d) => d.id === "butterfly");
    state.aim = { x: target.x + 46, y: target.y + 30, visible: true, keyboard: true };
    setMessage("The bench cat slipped away. +150 · streak ×2 — 4 to go.", "good");
  } else if (name === "hint") {
    startRoom(1);
    preFind(["clock", "menu"], 175, 1, 96);
    state.animTime = 3.1;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintId = "tart";
    state.hintUntil = state.animTime + 3;
    setMessage("Hint: follow the golden rings. −50 points, 2 hints left.");
  } else if (name === "streak") {
    startRoom(2);
    preFind(["wallclock", "cuckoo", "alarm", "lamp"], 550, 4, 118);
    state.animTime = 1.8;
    const target = room().diffs.find((d) => d.id === "gear");
    state.aim = { x: target.x - 52, y: target.y - 34, visible: true, keyboard: true };
    setMessage("The bench lamp was switched off. +175 · streak ×4 — 3 to go.", "good");
  } else if (name === "win") {
    save.unlocked = ROOMS.length;
    ROOMS.forEach((r) => { save.stars[r.id] = 3; });
    startRoom(4);
    preFind(room().diffs.map((d) => d.id), 700, 3, 142);
    state.animTime = 2.2;
    state.hintsLeft = 2;
    finishRoom();
  } else if (name === "platform") {
    startRoom(3);
    preFind(["sign", "suitcase", "pigeon"], 375, 2, 88);
    state.animTime = 2.0;
    setMessage("One pigeon wandered off. +150 · streak ×2 — 4 to go.", "good");
  } else if (name === "observatory") {
    startRoom(4);
    preFind(["saturn", "bulb", "lantern"], 375, 2, 101);
    state.animTime = 2.6;
    setMessage("The chart lantern was blown out. +150 · streak ×2 — 4 to go.", "good");
  } else {
    showMenu();
    return;
  }
  updateHud();
  render();
}

if (shotMode) stageShot(shotMode);
else showMenu();
updateHud();
render();
requestAnimationFrame(frame);
