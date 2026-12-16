// Painting one port. Both pictures come through here; the right-hand one
// just runs its eight props through mutatedProp first. Everything is drawn
// with plain canvas shapes — no images to load, nothing to go missing.

import { PANEL_W, PANEL_H, mutatedProp } from "./scenes.js";

const INK = "#14202f";

function line(ctx, x1, y1, x2, y2, w = 3, colour = INK) {
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function box(ctx, x, y, w, h, colour, r = 4) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

// Stars from a cheap hash so both panels twinkle in exactly the same places.
function stars(ctx, seed, t) {
  for (let i = 0; i < 70; i++) {
    const x = ((seed * (i + 3) * 37) % 590) + 5;
    const y = ((seed * (i + 7) * 53) % 190) + 8;
    const tw = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.001 + i * 1.7));
    ctx.fillStyle = `rgba(255,244,214,${tw})`;
    ctx.fillRect(x, y, 2, 2);
  }
}

function backdrop(ctx, c) {
  const shore = "rgba(10,22,38,0.55)";
  ctx.fillStyle = shore;
  if (c.kind === "lighthouse") {
    // A striped light on the rocks, beam sweeping slowly.
    ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(90, 268); ctx.lineTo(190, 330); ctx.closePath(); ctx.fill();
    box(ctx, 62, 150, 34, 128, "#e8e3d9", 3);
    box(ctx, 62, 182, 34, 22, "#c94f4f", 0); box(ctx, 62, 228, 34, 22, "#c94f4f", 0);
    box(ctx, 56, 132, 46, 20, "#24344a", 3);
    blob(ctx, 79, 142, 9, 7, "#ffe9a8");
    ctx.fillStyle = "rgba(255,233,168,0.16)";
    ctx.beginPath(); ctx.moveTo(88, 142); ctx.lineTo(330, 96); ctx.lineTo(330, 196); ctx.closePath(); ctx.fill();
    skyline(ctx, 300, shore);
  } else if (c.kind === "cliffs") {
    ctx.beginPath();
    ctx.moveTo(0, 330); ctx.lineTo(0, 150); ctx.lineTo(110, 196); ctx.lineTo(170, 330);
    ctx.moveTo(600, 330); ctx.lineTo(600, 130); ctx.lineTo(492, 190); ctx.lineTo(438, 330);
    ctx.fill();
    skyline(ctx, 150, shore);
  } else if (c.kind === "bridge") {
    // An arched bridge the ferry slips under, lamps along its spine.
    ctx.strokeStyle = shore; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(300, 352, 300, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.16 + i * 0.085);
      blob(ctx, 300 + Math.cos(a) * 300, 352 + Math.sin(a) * 300 - 14, 4, 4, "#ffd98a");
    }
    skyline(ctx, 40, shore);
  } else if (c.kind === "reeds") {
    skyline(ctx, 60, shore);
    ctx.strokeStyle = "rgba(16,40,30,0.8)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x = (i * 47 + c.seed) % 600, h = 34 + ((i * 29) % 40);
      ctx.beginPath(); ctx.moveTo(x, 356); ctx.quadraticCurveTo(x + 6, 356 - h * 0.6, x + 12, 356 - h); ctx.stroke();
    }
  } else if (c.kind === "market") {
    // Awning roofs along the far quay.
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 100;
      box(ctx, x, 252, 88, 78, shore, 2);
      ctx.fillStyle = i % 2 ? "rgba(201,79,79,0.75)" : "rgba(46,158,138,0.75)";
      ctx.beginPath(); ctx.moveTo(x - 4, 254); ctx.lineTo(x + 44, 222); ctx.lineTo(x + 92, 254); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shore;
    }
  } else {
    skyline(ctx, 20, shore);
  }
}

// Little rooftops with lit windows — the town asleep behind the port.
function skyline(ctx, offset, colour) {
  ctx.fillStyle = colour;
  for (let i = 0; i < 8; i++) {
    const x = offset + i * 74, h = 52 + ((i * 37 + offset) % 46);
    box(ctx, x, 330 - h, 62, h, colour, 2);
    ctx.beginPath(); ctx.moveTo(x - 3, 330 - h); ctx.lineTo(x + 31, 330 - h - 20); ctx.lineTo(x + 65, 330 - h); ctx.closePath(); ctx.fill();
    for (let wnd = 0; wnd < 3; wnd++)
      if ((i + wnd) % 2 === 0) box(ctx, x + 10 + wnd * 18, 330 - h + 16 + (wnd % 2) * 20, 8, 11, "rgba(255,214,130,0.85)", 1);
  }
}

function ferry(ctx, c, t) {
  const bob = Math.sin(t * 0.0011) * 2;
  ctx.save(); ctx.translate(0, bob);
  // Hull with a cream stripe and a name-board left blank on purpose.
  ctx.fillStyle = "#274b63";
  ctx.beginPath();
  ctx.moveTo(140, 292); ctx.lineTo(470, 292); ctx.lineTo(438, 342); ctx.lineTo(178, 342); ctx.closePath(); ctx.fill();
  box(ctx, 140, 292, 330, 10, "#e8dcc0", 2);
  for (let i = 0; i < 7; i++) blob(ctx, 196 + i * 40, 320, 7, 7, "#ffd98a");
  // Cabin, roof, funnel with a curl of smoke.
  box(ctx, 188, 206, 252, 88, "#f2ead8", 6);
  box(ctx, 178, 194, 272, 16, "#8a4a3a", 6);
  box(ctx, 392, 150, 26, 48, "#33475e", 4); box(ctx, 392, 150, 26, 12, "#c94f4f", 4);
  ctx.fillStyle = "rgba(230,238,248,0.5)";
  for (let i = 0; i < 3; i++) blob(ctx, 408 + i * 16, 138 - i * 14, 9 + i * 4, 7 + i * 3, "rgba(230,238,248,0.45)");
  // Mast and rigging.
  line(ctx, 322, 292, 322, 84, 5, "#5a4632");
  line(ctx, 322, 88, 168, 292, 2, "rgba(20,32,47,0.55)");
  line(ctx, 322, 88, 462, 292, 2, "rgba(20,32,47,0.55)");
  // Gangplank down to the dock.
  ctx.save(); ctx.translate(452, 300); ctx.rotate(0.42);
  box(ctx, 0, 0, 96, 10, "#8a6a48", 3); ctx.restore();
  ctx.restore();
}

function dock(ctx, c) {
  box(ctx, 0, 392, PANEL_W, PANEL_H - 392, "#6b4e33", 0);
  ctx.strokeStyle = "rgba(40,26,14,0.55)"; ctx.lineWidth = 2;
  for (let x = 0; x <= PANEL_W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 392); ctx.lineTo(x - 14, PANEL_H); ctx.stroke(); }
  line(ctx, 0, 392, PANEL_W, 392, 5, "#8a6a48");
  for (const x of [70, 300, 530]) box(ctx, x, 378, 14, 22, "#4a3826", 3); // bollards
}

// An articulated stick figure: every joint placed per pose, so a waver waves
// and a hauler leans into the rope. Scarf and hat carry the identity.
function person(ctx, p, t) {
  const sway = Math.sin(t * 0.002 + p.x) * 1.6;
  const hipY = p.y - 30, shY = p.y - 58, headY = p.y - 70;
  const lean = { haul: 10, carry: 5, read: 3, wave: -2, point: 4, watch: 0 }[p.pose] || 0;
  const shX = p.x + lean + sway, hipX = p.x;
  // Legs, staggered so nobody stands like a fence post.
  const step = p.pose === "haul" ? 14 : 9;
  line(ctx, hipX, hipY, hipX - step, p.y - 15, 5); line(ctx, hipX - step, p.y - 15, hipX - step - 3, p.y, 5);
  line(ctx, hipX, hipY, hipX + step, p.y - 16, 5); line(ctx, hipX + step, p.y - 16, hipX + step + 5, p.y, 5);
  line(ctx, hipX, hipY, shX, shY, 6); // torso
  // Arms by pose: [elbow, hand] for each side, relative to the shoulder.
  const wave = Math.sin(t * 0.006 + p.x) * 7;
  const arms = {
    wave:  [[-13, 12], [-20, 26], [14, -12], [22 + wave, -30]],
    haul:  [[14, 8], [30, 16], [12, 16], [28, 26]],
    read:  [[-12, 14], [-4, 24], [12, 14], [6, 24]],
    point: [[-13, 14], [-18, 28], [16, -4], [34, -10]],
    carry: [[-14, 10], [-10, 26], [14, 10], [12, 26]],
    watch: [[-13, 14], [-16, 30], [13, 14], [17, 29]],
  }[p.pose] || [[-13, 14], [-16, 30], [13, 14], [17, 29]];
  line(ctx, shX, shY, shX + arms[0][0], shY + arms[0][1], 5);
  line(ctx, shX + arms[0][0], shY + arms[0][1], shX + arms[1][0], shY + arms[1][1], 5);
  line(ctx, shX, shY, shX + arms[2][0], shY + arms[2][1], 5);
  line(ctx, shX + arms[2][0], shY + arms[2][1], shX + arms[3][0], shY + arms[3][1], 5);
  if (p.pose === "read") box(ctx, shX - 9, shY + 16, 20, 15, "#e8e3d9", 2);
  if (p.pose === "carry") box(ctx, shX - 13, shY + 22, 27, 20, "#b07a45", 3);
  if (p.pose === "haul") line(ctx, shX + 30, shY + 20, shX + 74, shY + 34, 3, "#8a6a48");
  // Head, scarf, maybe a hat.
  blob(ctx, shX + lean * 0.4, headY, 10, 10, "#f2c9a0");
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(shX + lean * 0.4, headY, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = p.scarf;
  ctx.beginPath();
  ctx.moveTo(shX - 8, shY - 4); ctx.lineTo(shX + 9, shY - 4); ctx.lineTo(shX + 2, shY + 12); ctx.closePath(); ctx.fill();
  if (p.hat) {
    box(ctx, shX + lean * 0.4 - 13, headY - 12, 26, 5, "#33475e", 2);
    box(ctx, shX + lean * 0.4 - 8, headY - 22, 16, 11, "#33475e", 3);
  }
}

function drawProp(ctx, p, c, t) {
  switch (p.type) {
    case "lantern": {
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
      glow.addColorStop(0, p.colour + "cc"); glow.addColorStop(1, p.colour + "00");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, Math.PI * 2); ctx.fill();
      blob(ctx, p.x, p.y, p.size * 0.72, p.size, p.colour);
      line(ctx, p.x - 6, p.y - p.size, p.x + 6, p.y - p.size, 3, "#5a4632");
      line(ctx, p.x, p.y + p.size, p.x, p.y + p.size + 9, 2, p.colour);
      break;
    }
    case "window":
      box(ctx, p.x - 11, p.y - 13, 22, 26, p.lit ? "#ffd98a" : "#33475e", 3);
      line(ctx, p.x, p.y - 13, p.x, p.y + 13, 2, "rgba(20,32,47,0.5)");
      break;
    case "flag": {
      const dir = p.flip ? 1 : -1, wave = Math.sin(t * 0.004 + p.y) * 3;
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 9); ctx.lineTo(p.x + dir * 30, p.y - 3 + wave); ctx.lineTo(p.x, p.y + 7);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "person": person(ctx, p, t); break;
    case "crate": {
      const s = p.size, tones = ["#a87c4f", "#96703f", "#b98d5a"];
      box(ctx, p.x - s / 2, p.y - s / 2, s, s, tones[p.tone % 3], 3);
      ctx.strokeStyle = "rgba(60,40,20,0.6)"; ctx.lineWidth = 2.5;
      ctx.strokeRect(p.x - s / 2 + 3, p.y - s / 2 + 3, s - 6, s - 6);
      line(ctx, p.x - s / 2 + 3, p.y - s / 2 + 3, p.x + s / 2 - 3, p.y + s / 2 - 3, 2, "rgba(60,40,20,0.45)");
      break;
    }
    case "barrel": {
      const tones = ["#7a5a8a", "#8a6a48", "#5e7a6b"];
      box(ctx, p.x - 15, p.y - 21, 30, 42, tones[p.tone % 3], 9);
      line(ctx, p.x - 15, p.y - 9, p.x + 15, p.y - 9, 3, "rgba(20,32,47,0.55)");
      line(ctx, p.x - 15, p.y + 9, p.x + 15, p.y + 9, 3, "rgba(20,32,47,0.55)");
      break;
    }
    case "suitcase":
      box(ctx, p.x - 19, p.y - 13, 38, 26, p.colour, 5);
      line(ctx, p.x - 8, p.y - 13, p.x - 8, p.y - 20, 3); line(ctx, p.x + 8, p.y - 13, p.x + 8, p.y - 20, 3);
      line(ctx, p.x - 8, p.y - 20, p.x + 8, p.y - 20, 3);
      box(ctx, p.x - 19, p.y - 3, 38, 5, "rgba(20,32,47,0.35)", 2);
      break;
    case "lamp":
      line(ctx, p.x, p.y + 62, p.x, p.y - 26, 5, "#24344a");
      if (p.lit !== false) {
        const glow = ctx.createRadialGradient(p.x, p.y - 34, 2, p.x, p.y - 34, 46);
        glow.addColorStop(0, "rgba(255,217,138,0.85)"); glow.addColorStop(1, "rgba(255,217,138,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y - 34, 46, 0, Math.PI * 2); ctx.fill();
      }
      blob(ctx, p.x, p.y - 34, 10, 12, p.lit === false ? "#3a4a5e" : "#ffe9a8");
      box(ctx, p.x - 13, p.y - 50, 26, 7, "#24344a", 3);
      break;
    case "lifering":
      ctx.strokeStyle = "#e8e3d9"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#e4572e";
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, 16, a, a + 0.7); ctx.stroke();
      }
      break;
    case "cat": {
      const dir = p.flip ? -1 : 1;
      blob(ctx, p.x, p.y, 17, 11, "#2b2b33");                    // body
      blob(ctx, p.x + dir * 16, p.y - 9, 9, 8, "#2b2b33");       // head
      ctx.fillStyle = "#2b2b33";                                  // ears
      ctx.beginPath();
      ctx.moveTo(p.x + dir * 10, p.y - 15); ctx.lineTo(p.x + dir * 13, p.y - 24); ctx.lineTo(p.x + dir * 17, p.y - 15);
      ctx.moveTo(p.x + dir * 18, p.y - 15); ctx.lineTo(p.x + dir * 23, p.y - 23); ctx.lineTo(p.x + dir * 24, p.y - 13);
      ctx.fill();
      ctx.strokeStyle = "#2b2b33"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p.x - dir * 16, p.y - 2);
      ctx.quadraticCurveTo(p.x - dir * 30, p.y - 16, p.x - dir * 24, p.y - 28); ctx.stroke();
      blob(ctx, p.x + dir * 19, p.y - 10, 1.8, 1.8, "#ffd98a");   // one watching eye
      break;
    }
    case "umbrella":
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 34); ctx.lineTo(p.x - 17, p.y); ctx.lineTo(p.x, p.y); ctx.closePath(); ctx.fill();
      line(ctx, p.x, p.y, p.x, p.y + 38, 4, "#5a4632");
      break;
    case "rope":
      ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 5;
      for (const r of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(p.x, p.y, r + 4, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); }
      break;
    case "buoy": {
      const bob = Math.sin(t * 0.002 + p.x) * 2;
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.moveTo(p.x - 13, p.y + bob); ctx.lineTo(p.x + 13, p.y + bob); ctx.lineTo(p.x, p.y - 24 + bob);
      ctx.closePath(); ctx.fill();
      box(ctx, p.x - 13, p.y + bob - 4, 26, 6, "#e8e3d9", 2);
      break;
    }
    case "gull": {
      const dir = p.flip ? -1 : 1, flap = Math.sin(t * 0.005 + p.x) * 5;
      ctx.strokeStyle = "#e8eef4"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - dir * 16, p.y - flap); ctx.quadraticCurveTo(p.x - dir * 6, p.y + 4, p.x, p.y);
      ctx.quadraticCurveTo(p.x + dir * 8, p.y + 4, p.x + dir * 18, p.y - flap - 2);
      ctx.stroke();
      break;
    }
    case "moon": {
      blob(ctx, p.x, p.y, 24, 24, "#f6ead0");
      const bite = [0, 13, 22, 13][p.phase % 4];
      if (bite) blob(ctx, p.x + bite, p.y - 4, 20, 20, c.sky[0]);
      break;
    }
  }
}

// Paint a whole panel. `side` 0 is the true picture, 1 the altered copy.
export function paintPanel(ctx, crossing, side, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, crossing.sky[0]); sky.addColorStop(1, crossing.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(ctx, crossing.seed, t);
  backdrop(ctx, crossing);
  // Water with lantern-light shimmer.
  ctx.fillStyle = crossing.water; ctx.fillRect(0, 330, PANEL_W, 66);
  ctx.strokeStyle = "rgba(255,220,150,0.35)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = (i * 83 + crossing.seed) % 580 + 8, y = 340 + ((i * 31) % 46);
    const w = 12 + ((i * 17) % 22) + Math.sin(t * 0.002 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ferry(ctx, crossing, t);
  dock(ctx, crossing);
  // Lantern string first, so the wire sits behind the paper globes.
  ctx.strokeStyle = "rgba(16,26,40,0.8)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(24, 44);
  ctx.quadraticCurveTo(300, 128, 576, 44); ctx.stroke();

  const diffByProp = new Map(crossing.diffs.map((d) => [d.propId, d]));
  const order = ["moon", "gull", "lantern", "flag", "window", "lifering",
    "lamp", "umbrella", "crate", "barrel", "suitcase", "rope", "cat", "person", "buoy"];
  const props = [...crossing.props].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  for (const prop of props) {
    const shown = side === 1 ? mutatedProp(prop, diffByProp.get(prop.id)) : prop;
    if (shown) drawProp(ctx, shown, crossing, t);
  }
  // A soft vignette so the two pictures feel like pages in one ledger.
  const v = ctx.createRadialGradient(300, 235, 240, 300, 235, 430);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(4,10,20,0.34)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
