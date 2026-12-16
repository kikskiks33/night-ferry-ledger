// The Night Ferry Ledger — eighteen crossings, eight differences each.
// Find every change between the two pictures before the ferry sails.

import { CROSSINGS, buildCrossing, PANEL_W, PANEL_H, TOTAL_DIFFS } from "./scenes.js";
import { paintPanel } from "./paint.js";
import { sounds } from "./sound.js";

const W = 1280, H = 720;
const LEFT = { x: 24, y: 104 }, RIGHT = { x: 656, y: 104 };
const MODES = {
  voyage: { label: "Voyage", seconds: 240, blurb: "4:00 a crossing" },
  zen:    { label: "Zen",    seconds: Infinity, blurb: "no clock" },
  blitz:  { label: "Blitz",  seconds: 75, blurb: "1:15, +6s a find" },
};

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

const game = {
  screen: "play",           // play | map | cleared | failed
  sceneIndex: 1,
  crossing: null,
  mode: "voyage",
  found: new Set(),
  score: 0, streak: 0, bestStreak: 0, wrong: 0, hintsLeft: 3,
  timeLeft: 240, elapsed: 0,
  message: "Click a difference in either picture.",
  hintRing: null,           // {x, y, until, label}
  wrongMark: null,          // {x, y, side, until}
  particles: [],
  cursor: { x: 300, y: 235, side: 0, shown: false },
  stars: {},                // sceneIndex -> 0..3, kept for the map
  totalFound: 0,
  lastTickSecond: -1,
};

function startCrossing(index, keepScore = true) {
  game.sceneIndex = ((index % CROSSINGS.length) + CROSSINGS.length) % CROSSINGS.length;
  game.crossing = buildCrossing(game.sceneIndex);
  game.found = new Set();
  game.streak = 0; game.wrong = 0; game.hintsLeft = 3;
  game.elapsed = 0;
  game.timeLeft = MODES[game.mode].seconds;
  game.hintRing = null; game.wrongMark = null; game.particles = [];
  if (!keepScore) { game.score = 0; game.totalFound = 0; }
  game.screen = "play";
  game.message = `${game.crossing.name} — ${game.crossing.diffs.length} differences hide between the pictures.`;
}

function remaining() { return game.crossing.diffs.length - game.found.size; }

function burst(x, y, colour = "#ffd166") {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, sp = 40 + (i % 5) * 26;
    game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      life: 0.7, colour });
  }
}

// A click (or Enter) at panel-local coordinates on either picture.
function poke(side, lx, ly) {
  if (game.screen !== "play") return;
  const hit = game.crossing.diffs.find((d) =>
    !game.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r);
  if (hit) {
    game.found.add(hit.id);
    game.streak++; game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.totalFound++;
    const gained = 100 + (game.streak - 1) * 25;
    game.score += gained;
    if (game.mode === "blitz") game.timeLeft += 6;
    burst((side ? RIGHT.x : LEFT.x) + hit.x, LEFT.y + hit.y);
    burst((side ? LEFT.x : RIGHT.x) + hit.x, LEFT.y + hit.y, "#7fd1c0");
    sounds.found(game.streak);
    game.message = remaining()
      ? `Found: ${hit.label}. +${gained} — ${remaining()} still hiding.`
      : `Last one: ${hit.label}. The ledger balances.`;
    if (!remaining()) clearCrossing();
  } else {
    game.streak = 0; game.wrong++;
    game.score = Math.max(0, game.score - 25);
    if (game.mode !== "zen") game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMark = { x: lx, y: ly, side, until: performance.now() + 650 };
    sounds.wrong();
    game.message = game.mode === "zen"
      ? "Nothing changed there. Look again, slowly."
      : "Nothing changed there — 5 seconds overboard.";
  }
}

function clearCrossing() {
  const par = MODES[game.mode].seconds;
  let stars = 1;
  if (game.wrong <= 3) stars++;
  if (game.mode === "zen" ? game.wrong === 0 : game.timeLeft > par * 0.35) stars++;
  game.stars[game.sceneIndex] = Math.max(game.stars[game.sceneIndex] || 0, stars);
  game.score += 250 + stars * 100;
  game.screen = "cleared";
  sounds.cleared();
}

function useHint() {
  if (game.screen !== "play" || game.hintsLeft <= 0) return;
  const left = game.crossing.diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft--;
  game.score = Math.max(0, game.score - 50);
  game.hintRing = { x: d.x, y: d.y, until: performance.now() + 2600 };
  game.message = `The ferryman coughs: ${d.label}, somewhere in the ring.`;
  sounds.hint();
}

// ---- drawing helpers -------------------------------------------------------

function panel(x, y, w, h, fill, stroke = "rgba(240,199,94,0.35)") {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(str, x, y, size, colour = "#eaf2fa", align = "left", weight = "") {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`.trim();
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

const buttons = [];
function button(x, y, w, h, label, action, active = false) {
  buttons.push({ x, y, w, h, action });
  panel(x, y, w, h, active ? "#f0c75e" : "rgba(24,44,70,0.92)",
    active ? "#f0c75e" : "rgba(240,199,94,0.45)");
  text(label, x + w / 2, y + h / 2 + 1, 17, active ? "#14202f" : "#eaf2fa", "center", "bold");
}

function drawHeader(t) {
  panel(24, 16, W - 48, 74, "rgba(13,28,48,0.94)");
  text("THE NIGHT FERRY LEDGER", 44, 40, 27, "#f0c75e", "left", "bold");
  text(`18 crossings · ${TOTAL_DIFFS} differences · 3 modes · 56 harbour props a port`,
    44, 68, 15, "#9fb8d0");
  const c = game.crossing;
  text(`Crossing ${game.sceneIndex + 1}/18 — ${c.name}`, 640, 40, 22, "#eaf2fa", "center", "bold");
  text(`GOAL: find all ${c.diffs.length} changes before the ferry sails`, 640, 68, 15, "#9fb8d0", "center");
  // The counter the whole game turns on, big enough to read at a glance.
  text(`${game.found.size} found`, 1010, 38, 24, "#7fd1c0", "center", "bold");
  text(`${remaining()} REMAIN`, 1010, 66, 19, remaining() ? "#ffb35c" : "#7fd1c0", "center", "bold");
  const clock = game.mode === "zen" ? "∞"
    : `${Math.floor(Math.max(0, game.timeLeft) / 60)}:${String(Math.floor(Math.max(0, game.timeLeft) % 60)).padStart(2, "0")}`;
  const urgent = game.mode !== "zen" && game.timeLeft < 30 && game.screen === "play";
  text(clock, 1152, 40, 30, urgent && Math.floor(t / 400) % 2 ? "#ff6b6b" : "#eaf2fa", "center", "bold");
  text(MODES[game.mode].label.toUpperCase(), 1152, 68, 14, "#9fb8d0", "center", "bold");
  // Timer bar under the header, draining like the tide.
  if (game.mode !== "zen") {
    const frac = Math.max(0, Math.min(1, game.timeLeft / MODES[game.mode].seconds));
    panel(24, 94, W - 48, 6, "rgba(255,255,255,0.12)", "transparent");
    ctx.fillStyle = frac < 0.18 ? "#ff6b6b" : "#f0c75e";
    ctx.beginPath(); ctx.roundRect(24, 94, (W - 48) * frac, 6, 3); ctx.fill();
  }
}

function drawPicture(origin, side, t) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(origin.x, origin.y);
  paintPanel(ctx, game.crossing, side, t);
  // Found markers: a brass ring and a tick, on BOTH pictures.
  for (const d of game.crossing.diffs) {
    if (!game.found.has(d.id)) continue;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(20,32,47,0.65)"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(d.x - 11, d.y + 1); ctx.lineTo(d.x - 3, d.y + 10); ctx.lineTo(d.x + 13, d.y - 11); ctx.stroke();
    ctx.strokeStyle = "#7fd1c0"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(d.x - 11, d.y + 1); ctx.lineTo(d.x - 3, d.y + 10); ctx.lineTo(d.x + 13, d.y - 11); ctx.stroke();
  }
  if (game.hintRing && performance.now() < game.hintRing.until) {
    const pulse = 52 + Math.sin(t * 0.01) * 9;
    ctx.strokeStyle = "rgba(255,179,92,0.95)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(game.hintRing.x, game.hintRing.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (game.wrongMark && game.wrongMark.side === side && performance.now() < game.wrongMark.until) {
    const { x, y } = game.wrongMark;
    ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  if (game.cursor.shown && game.cursor.side === side && game.screen === "play") {
    const { x, y } = game.cursor;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    line2(x - 28, y, x - 12, y); line2(x + 12, y, x + 28, y);
    line2(x, y - 28, x, y - 12); line2(x, y + 12, x, y + 28);
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(240,199,94,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 12); ctx.stroke();
  panel(origin.x + PANEL_W / 2 - 104, origin.y + PANEL_H - 30, 208, 24,
    "rgba(10,22,38,0.82)", "rgba(240,199,94,0.4)");
  text(side === 0 ? "THE TRUE PICTURE" : "THE FERRYMAN'S COPY",
    origin.x + PANEL_W / 2, origin.y + PANEL_H - 17, 14, "#eaf2fa", "center", "bold");
}
function line2(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawFooter() {
  panel(24, 588, W - 48, 116, "rgba(13,28,48,0.94)");
  text(game.message, 44, 614, 19, "#eaf2fa", "left");
  text(`Score ${game.score} · streak ×${game.streak} (best ×${game.bestStreak}) · ` +
    `wrong clicks ${game.wrong} · hints left ${"◆".repeat(game.hintsLeft)}${"◇".repeat(3 - game.hintsLeft)} · ` +
    `ledger total ${game.totalFound}/${TOTAL_DIFFS} found`,
    44, 644, 16, "#9fb8d0");
  // Eighteen portholes of progress, clear of the hint line above them.
  for (let i = 0; i < CROSSINGS.length; i++) {
    const x = 56 + i * 34, y = 690;
    ctx.fillStyle = i === game.sceneIndex ? "#f0c75e"
      : game.stars[i] ? "#7fd1c0" : "rgba(255,255,255,0.18)";
    ctx.beginPath(); ctx.arc(x, y, i === game.sceneIndex ? 9 : 6, 0, Math.PI * 2); ctx.fill();
  }
  button(700, 664, 118, 34, `Hint (H)`, useHint);
  button(828, 664, 150, 34, "Crossings map", () => { game.screen = "map"; });
  button(988, 664, 118, 34, "Restart", () => startCrossing(game.sceneIndex));
  button(1116, 664, 120, 34, "Next port →", () => startCrossing(game.sceneIndex + 1));
  // Mode tabs, top-right of the footer.
  Object.keys(MODES).forEach((key, i) => {
    button(852 + i * 132, 600, 124, 34, `${MODES[key].label}`,
      () => { game.mode = key; startCrossing(game.sceneIndex); }, game.mode === key);
  });
  text("NEXT: compare lanterns, flags, windows, cargo — click either picture. Keys: arrows + Enter, H hint, Esc map.",
    44, 666, 14, "#7e97b0");
}

const thumbCache = new Map();
function thumbnail(i) {
  if (!thumbCache.has(i)) {
    const c = document.createElement("canvas");
    c.width = PANEL_W; c.height = PANEL_H;
    paintPanel(c.getContext("2d"), buildCrossing(i), 0, 0);
    thumbCache.set(i, c);
  }
  return thumbCache.get(i);
}

function drawMap() {
  ctx.fillStyle = "rgba(6,13,24,0.88)"; ctx.fillRect(0, 0, W, H);
  text("THE EIGHTEEN CROSSINGS", W / 2, 58, 34, "#f0c75e", "center", "bold");
  text(`144 differences in all · ${Object.keys(game.stars).length}/18 ports cleared · ` +
    `${Object.values(game.stars).reduce((a, b) => a + b, 0)}/54 stars · mode: ${MODES[game.mode].label} (${MODES[game.mode].blurb})`,
    W / 2, 94, 17, "#9fb8d0", "center");
  CROSSINGS.forEach((c, i) => {
    const x = 64 + (i % 6) * 196, y = 128 + Math.floor(i / 6) * 158;
    buttons.push({ x, y, w: 180, h: 140, action: () => startCrossing(i) });
    panel(x, y, 180, 140, i === game.sceneIndex ? "rgba(64,52,20,0.97)" : "rgba(18,36,60,0.97)");
    // A tiny painted thumbnail of the port itself, painted once and kept —
    // repainting eighteen ports every frame would sink the frame rate.
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 10, y + 10, 160, 78, 8); ctx.clip();
    ctx.drawImage(thumbnail(i), x + 10, y + 10, 160, 78);
    ctx.restore();
    text(`${i + 1}. ${c.name}`, x + 90, y + 106, 16, "#eaf2fa", "center", "bold");
    text(game.stars[i] ? `${"★".repeat(game.stars[i])}${"☆".repeat(3 - game.stars[i])} · 8 differences`
      : "8 differences · unvisited", x + 90, y + 128, 14, "#9fb8d0", "center");
  });
  button(W / 2 - 110, 616, 220, 42, "Back to the pictures", () => { game.screen = "play"; });
}

function drawEndCard() {
  const cleared = game.screen === "cleared";
  ctx.fillStyle = "rgba(6,13,24,0.72)"; ctx.fillRect(0, 0, W, H);
  panel(W / 2 - 330, 168, 660, 372, "rgba(13,28,48,0.98)");
  if (cleared) {
    const stars = game.stars[game.sceneIndex] || 1;
    text("★".repeat(stars) + "☆".repeat(3 - stars), W / 2, 226, 52, "#ffd166", "center");
    text(`${game.crossing.name} — ledger balanced`, W / 2, 282, 32, "#f0c75e", "center", "bold");
    text(`All 8 differences found · ${game.wrong} wrong clicks · best streak ×${game.bestStreak}`,
      W / 2, 326, 19, "#eaf2fa", "center");
    text(game.mode === "zen" ? `Score ${game.score} · ${game.totalFound}/${TOTAL_DIFFS} in the ledger`
      : `Score ${game.score} · ${Math.ceil(game.timeLeft)}s to spare · ${game.totalFound}/${TOTAL_DIFFS} in the ledger`,
      W / 2, 358, 19, "#9fb8d0", "center");
    text("The ferryman stamps the page and rings the bell twice.", W / 2, 398, 17, "#9fb8d0", "center");
    button(W / 2 - 230, 438, 210, 48, "Next crossing →", () => startCrossing(game.sceneIndex + 1));
    button(W / 2 + 20, 438, 210, 48, "Crossings map", () => { game.screen = "map"; });
  } else {
    text("The ferry sails without you", W / 2, 240, 34, "#ff8a7a", "center", "bold");
    text(`${remaining()} of 8 differences at ${game.crossing.name} stayed hidden.`,
      W / 2, 292, 20, "#eaf2fa", "center");
    text(`Score ${game.score} · the tide does not wait, but the ledger keeps your page.`,
      W / 2, 330, 18, "#9fb8d0", "center");
    button(W / 2 - 230, 400, 210, 48, "Try again", () => startCrossing(game.sceneIndex));
    button(W / 2 + 20, 400, 210, 48, "Crossings map", () => { game.screen = "map"; });
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  buttons.length = 0;
  if (game.screen === "play" && game.mode !== "zen") {
    game.timeLeft -= dt; game.elapsed += dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) {
      game.lastTickSecond = sec; sounds.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; game.screen = "failed"; }
  }
  // Background: deep water, darker at the edges.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#12263f"); bg.addColorStop(1, "#081426");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  drawHeader(now);
  drawPicture(LEFT, 0, now);
  drawPicture(RIGHT, 1, now);
  // Particles drift over both pictures.
  game.particles = game.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of game.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt;
    ctx.globalAlpha = Math.max(0, p.life / 0.7);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFooter();
  if (game.screen === "map") drawMap();
  if (game.screen === "cleared" || game.screen === "failed") drawEndCard();
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------

function toCanvas(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * W / r.width, y: (evt.clientY - r.top) * H / r.height };
}
canvas.addEventListener("pointerdown", (evt) => {
  canvas.focus();
  const { x, y } = toCanvas(evt);
  for (const b of [...buttons].reverse())
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  if (game.screen !== "play") return;
  for (const [origin, side] of [[LEFT, 0], [RIGHT, 1]]) {
    const lx = x - origin.x, ly = y - origin.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) { poke(side, lx, ly); return; }
  }
});
canvas.addEventListener("keydown", (evt) => {
  const step = evt.shiftKey ? 42 : 16;
  const cur = game.cursor;
  if (evt.key.startsWith("Arrow")) {
    cur.shown = true;
    if (evt.key === "ArrowLeft") { cur.x -= step; if (cur.x < 0 && cur.side === 1) { cur.side = 0; cur.x += PANEL_W; } }
    if (evt.key === "ArrowRight") { cur.x += step; if (cur.x > PANEL_W && cur.side === 0) { cur.side = 1; cur.x -= PANEL_W; } }
    if (evt.key === "ArrowUp") cur.y -= step;
    if (evt.key === "ArrowDown") cur.y += step;
    cur.x = Math.max(0, Math.min(PANEL_W, cur.x));
    cur.y = Math.max(0, Math.min(PANEL_H, cur.y));
    evt.preventDefault();
  } else if (evt.key === "Enter" || evt.key === " ") {
    poke(cur.side, cur.x, cur.y); evt.preventDefault();
  } else if (evt.key === "h" || evt.key === "H") useHint();
  else if (evt.key === "Escape") game.screen = game.screen === "map" ? "play" : "map";
  else if (evt.key === "n" || evt.key === "N") startCrossing(game.sceneIndex + 1);
  else if (["1", "2", "3"].includes(evt.key)) {
    game.mode = ["voyage", "zen", "blitz"][Number(evt.key) - 1];
    startCrossing(game.sceneIndex);
  }
});

// Screenshot staging: #shot1..#shot4 set up honest mid-game states so the
// cover shows markers found, several still hiding, and the counter.
function stageShots() {
  const shot = location.hash;
  if (!shot.startsWith("#shot")) return;
  if (shot === "#shot1") {
    game.mode = "voyage"; startCrossing(1);
    game.timeLeft = 187; game.score = 375; game.streak = 3; game.bestStreak = 3;
    game.totalFound = 3;
    [0, 2, 5].forEach((i) => game.found.add(game.crossing.diffs[i].id));
    game.message = "Found: a lantern changed colour. +150 — 5 still hiding.";
  } else if (shot === "#shot2") {
    startCrossing(4); game.stars = { 0: 3, 1: 2, 2: 3, 3: 1 };
    game.totalFound = 32; game.score = 2140; game.screen = "map";
  } else if (shot === "#shot3") {
    game.mode = "blitz"; startCrossing(4);
    game.timeLeft = 41; game.score = 825; game.streak = 5; game.bestStreak = 5;
    game.totalFound = 5; game.hintsLeft = 2;
    [1, 3, 4, 6, 7].forEach((i) => game.found.add(game.crossing.diffs[i].id));
    game.message = "Blitz: +6 seconds a find. 3 still hiding over Copperbridge.";
  } else if (shot === "#shot4") {
    game.mode = "voyage"; startCrossing(11);
    game.crossing.diffs.forEach((d) => game.found.add(d.id));
    game.timeLeft = 96; game.score = 1680; game.bestStreak = 8; game.totalFound = 64;
    game.stars[11] = 3; game.screen = "cleared";
  }
}

startCrossing(1, false);
stageShots();
canvas.focus();
requestAnimationFrame(frame);
