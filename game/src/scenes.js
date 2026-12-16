// The eighteen crossings. Each one is a little port the night ferry calls at,
// described by a palette, a backdrop kind and a seed. The props and the eight
// differences are grown from that seed, so a crossing is identical every
// visit — the ledger never rewrites itself between sailings.

export const PANEL_W = 600;
export const PANEL_H = 470;
export const DIFFS_PER_SCENE = 8;

export const CROSSINGS = [
  { name: "Port Sable",        kind: "harbor",     sky: ["#16294d", "#3d5a80"], water: "#1b3a5c", accent: "#f0c75e", seed: 1103 },
  { name: "Lantern Quay",      kind: "market",     sky: ["#2b1d4e", "#7a4a7e"], water: "#33265e", accent: "#ffb35c", seed: 2207 },
  { name: "Gullwatch Light",   kind: "lighthouse", sky: ["#0f2e3d", "#2e6f79"], water: "#17475a", accent: "#ffe08a", seed: 3311 },
  { name: "The Reed Steps",    kind: "reeds",      sky: ["#1d3b2a", "#4a7a52"], water: "#21473a", accent: "#ffd166", seed: 4417 },
  { name: "Copperbridge",      kind: "bridge",     sky: ["#3a2340", "#8a5a6b"], water: "#402a4a", accent: "#ffc46b", seed: 5521 },
  { name: "Saltmarsh Halt",    kind: "reeds",      sky: ["#243b55", "#5b7fa6"], water: "#2a4a66", accent: "#f4d35e", seed: 6637 },
  { name: "Ember Market Pier", kind: "market",     sky: ["#401f2e", "#96504a"], water: "#4a2a3a", accent: "#ffcf87", seed: 7741 },
  { name: "The Glass Anchorage", kind: "harbor",   sky: ["#123043", "#3f7d8c"], water: "#1a4258", accent: "#a8e6cf", seed: 8849 },
  { name: "Widow's Cliff",     kind: "cliffs",     sky: ["#1c2340", "#4a5a8a"], water: "#232f52", accent: "#f0c75e", seed: 9953 },
  { name: "Nine Bells Dock",   kind: "harbor",     sky: ["#2e2a55", "#6b639e"], water: "#35305e", accent: "#ffd166", seed: 10657 },
  { name: "The Paper Sail Yard", kind: "market",   sky: ["#173a4a", "#4a8a7a"], water: "#1f4a52", accent: "#ffe3a3", seed: 11761 },
  { name: "Foghorn Point",     kind: "lighthouse", sky: ["#26303e", "#5a6b7a"], water: "#2e3d4a", accent: "#ffb35c", seed: 12863 },
  { name: "Aldermere Crossing", kind: "bridge",    sky: ["#1e4034", "#527a5e"], water: "#264a42", accent: "#f4d35e", seed: 13967 },
  { name: "The Velvet Moorings", kind: "harbor",   sky: ["#33183d", "#704a7a"], water: "#3d2452", accent: "#ffc4d6", seed: 14071 },
  { name: "Kestrel Rocks",     kind: "cliffs",     sky: ["#402a1d", "#96684a"], water: "#4a3428", accent: "#ffe08a", seed: 15173 },
  { name: "Moonmilk Wharf",    kind: "market",     sky: ["#1a2e5a", "#54749e"], water: "#223a66", accent: "#d6f0ff", seed: 16277 },
  { name: "The Last Ferry Inn", kind: "harbor",    sky: ["#2a1d3d", "#5e4a7a"], water: "#332452", accent: "#f0c75e", seed: 17381 },
  { name: "Dawnwatch Landing", kind: "lighthouse", sky: ["#4a2e3d", "#c47a5e"], water: "#52384a", accent: "#ffe9b0", seed: 18487 },
];

// Small deterministic rng — same seed, same port, forever.
function rngFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LANTERN_COLOURS = ["#f0c75e", "#ff8a5c", "#7fd1c0", "#ff6b8a", "#a8c6ff"];
const FLAG_COLOURS = ["#e4572e", "#2e9e8a", "#f2c14e", "#7a5ea8", "#e8e3d9"];
const SCARF_COLOURS = ["#e4572e", "#2e9e8a", "#f2c14e", "#c94f7c", "#5e8ac9"];

// Lay out every prop in a port. Positions jitter a little per seed so the
// eighteen crossings feel hand-placed rather than stamped from one mould.
function layOutProps(crossing) {
  const rnd = rngFrom(crossing.seed);
  const j = (n) => (rnd() - 0.5) * n;
  const props = [];
  let id = 0;
  const add = (type, x, y, extra = {}) =>
    props.push({ id: id++, type, x: Math.round(x), y: Math.round(y), ...extra });

  // A string of paper lanterns sagging over the quay.
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    add("lantern", 60 + t * 480 + j(10), 58 + Math.sin(t * Math.PI) * 34 + j(6),
      { colour: LANTERN_COLOURS[i % LANTERN_COLOURS.length], size: 13 + rnd() * 4 });
  }
  // Ferry cabin windows, two rows.
  for (let i = 0; i < 6; i++)
    add("window", 205 + i * 38 + j(4), 252 + j(3), { lit: rnd() > 0.25 });
  for (let i = 0; i < 4; i++)
    add("window", 245 + i * 42 + j(4), 218 + j(3), { lit: rnd() > 0.3 });
  // Signal flags up the mast.
  for (let i = 0; i < 4; i++)
    add("flag", 322 + j(4), 96 + i * 30, { colour: FLAG_COLOURS[(i + crossing.seed) % 5], flip: i % 2 === 0 });
  // Passengers waiting / waving / hauling — poses live in paint.js.
  const poses = ["wave", "haul", "read", "point", "carry", "watch"];
  for (let i = 0; i < 6; i++) {
    const onDeck = i < 3;
    add("person", onDeck ? 190 + i * 95 + j(16) : 80 + (i - 3) * 150 + j(24),
      onDeck ? 292 : 392, { pose: poses[(i + crossing.seed) % poses.length],
        scarf: SCARF_COLOURS[i % SCARF_COLOURS.length], hat: rnd() > 0.45 });
  }
  // Cargo on the dock: crates, barrels, suitcases.
  for (let i = 0; i < 5; i++)
    add("crate", 52 + i * 34 + j(8), 408 - (i % 2) * 30 + j(4), { size: 26 + rnd() * 8, tone: i % 3 });
  for (let i = 0; i < 4; i++)
    add("barrel", 430 + i * 40 + j(8), 410 + j(4), { tone: (i + 1) % 3 });
  for (let i = 0; i < 4; i++)
    add("suitcase", 250 + i * 52 + j(10), 424 + j(4), { colour: FLAG_COLOURS[(i * 2 + 1) % 5] });
  // Harbour furniture.
  add("lamp", 96 + j(10), 330, { lit: true });
  add("lamp", 508 + j(10), 330, { lit: true });
  add("lifering", 452 + j(8), 268, {});
  add("cat", 128 + j(14), 372, { flip: rnd() > 0.5 });
  add("umbrella", 368 + j(16), 356, { colour: LANTERN_COLOURS[crossing.seed % 5] });
  add("rope", 316 + j(12), 428, {});
  // Waterline: buoys and the odd gull overhead.
  for (let i = 0; i < 4; i++)
    add("buoy", 70 + i * 150 + j(26), 448 + j(5), { colour: i % 2 ? "#e4572e" : "#f2c14e" });
  for (let i = 0; i < 5; i++)
    add("gull", 70 + i * 115 + j(30), 96 + (i % 3) * 34 + j(12), { flip: rnd() > 0.5 });
  add("moon", 516 + j(18), 66 + j(10), { phase: crossing.seed % 4 });
  return props;
}

// What can go wrong with a prop in the right-hand picture, and how the hint
// describes it without giving the spot away.
const MUTATIONS = {
  lantern:  [["recolour", "a lantern changed colour"], ["hide", "a lantern went out"]],
  window:   [["toggle", "a cabin window lit or darkened"]],
  flag:     [["recolour", "a signal flag changed colour"], ["flip", "a signal flag turned"]],
  person:   [["scarf", "a passenger's scarf changed colour"], ["hat", "a passenger gained or lost a hat"]],
  crate:    [["hide", "a crate vanished"], ["grow", "a crate grew"]],
  barrel:   [["hide", "a barrel vanished"], ["shift", "a barrel rolled aside"]],
  suitcase: [["recolour", "a suitcase changed colour"], ["hide", "a suitcase was taken"]],
  lamp:     [["toggle", "a quay lamp lit or darkened"]],
  lifering: [["hide", "the life ring is gone"]],
  cat:      [["flip", "the cat turned around"], ["hide", "the cat slipped away"]],
  umbrella: [["recolour", "an umbrella changed colour"], ["hide", "an umbrella closed"]],
  rope:     [["hide", "a rope coil is missing"]],
  buoy:     [["recolour", "a buoy changed colour"], ["shift", "a buoy drifted"]],
  gull:     [["hide", "a gull flew off"], ["flip", "a gull turned"]],
  moon:     [["phase", "the moon changed phase"]],
};

const ALT_COLOUR = {
  "#f0c75e": "#ff6b8a", "#ff8a5c": "#7fd1c0", "#7fd1c0": "#f0c75e",
  "#ff6b8a": "#a8c6ff", "#a8c6ff": "#ff8a5c",
  "#e4572e": "#2e9e8a", "#2e9e8a": "#f2c14e", "#f2c14e": "#7a5ea8",
  "#7a5ea8": "#e4572e", "#e8e3d9": "#e4572e", "#c94f7c": "#5e8ac9",
  "#5e8ac9": "#c94f7c",
};

// Build one crossing: its props plus exactly eight differences, spread out
// so no two hide in the same corner.
export function buildCrossing(index) {
  const crossing = CROSSINGS[index % CROSSINGS.length];
  const props = layOutProps(crossing);
  const rnd = rngFrom(crossing.seed * 7 + 13);
  const pool = props.filter((p) => MUTATIONS[p.type]);
  // Shuffle, then greedily keep props far enough from ones already chosen.
  for (let i = pool.length - 1; i > 0; i--) {
    const k = Math.floor(rnd() * (i + 1));
    [pool[i], pool[k]] = [pool[k], pool[i]];
  }
  const chosen = [];
  for (const p of pool) {
    if (chosen.length >= DIFFS_PER_SCENE) break;
    // At most two of any one kind, so a hunt never turns into "spot the
    // third lantern" — variety is what keeps the eighth find interesting.
    if (chosen.filter((q) => q.type === p.type).length >= 2) continue;
    if (chosen.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 78)) chosen.push(p);
  }
  // Relax the spacing if a port was too cramped to fit eight.
  for (const p of pool) {
    if (chosen.length >= DIFFS_PER_SCENE) break;
    if (!chosen.includes(p)) chosen.push(p);
  }
  const diffs = chosen.map((p, i) => {
    const options = MUTATIONS[p.type];
    const [kind, label] = options[Math.floor(rnd() * options.length)];
    // Later crossings ask for a steadier hand: the click ring tightens
    // from 38px at Port Sable to 30px at Dawnwatch Landing.
    const r = 38 - Math.round((index % CROSSINGS.length) * 0.45);
    return { id: i, propId: p.id, x: p.x, y: p.y, r, kind, label, type: p.type };
  });
  return { ...crossing, index, props, diffs };
}

// The right-hand picture's version of a prop, after its difference (if any)
// has had its way with it. Returns null when the prop is simply gone.
export function mutatedProp(prop, diff) {
  if (!diff) return prop;
  const p = { ...prop };
  switch (diff.kind) {
    case "hide": return null;
    case "recolour": p.colour = ALT_COLOUR[p.colour] || "#ff6b8a"; break;
    case "scarf": p.scarf = ALT_COLOUR[p.scarf] || "#f2c14e"; break;
    case "toggle": p.lit = !p.lit; break;
    case "flip": p.flip = !p.flip; break;
    case "hat": p.hat = !p.hat; break;
    case "grow": p.size = (p.size || 26) * 1.45; break;
    case "shift": p.x += 34; break;
    case "phase": p.phase = ((p.phase || 0) + 2) % 4; break;
  }
  return p;
}

export const TOTAL_DIFFS = CROSSINGS.length * DIFFS_PER_SCENE; // 144
