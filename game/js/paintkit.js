// paintkit.js — the shared brush box for The Glasshouse Hour.
//
// Every room is painted twice from the same code: once as the ORIGINAL and
// once as the TWIN, where seven small details quietly change. For the two
// pictures to be identical apart from those changes, all "random" texture
// comes from a seeded generator that each painter reseeds before it starts,
// so speckle, stars and leaves land in exactly the same places both times.
//
// Coordinates everywhere are in the panel's own space: 560 wide, 420 tall.

export const W = 560;
export const H = 420;

// A tiny deterministic generator (mulberry32). Same seed, same stream,
// in every browser, forever — that is what keeps the twins honest.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Vertical gradient wash over a rectangle.
export function wash(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// Radial glow centred on a point (lamps, suns, oven mouths).
export function glow(ctx, x, y, r, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

export function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

// Rounded rectangle path (filled when colour is given).
export function rrect(ctx, x, y, w, h, r, colour) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (colour) { ctx.fillStyle = colour; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, colour, width = 2, cap = "round") {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// A soft contact shadow under furniture and pots.
export function shadow(ctx, x, y, rx, ry = 7, alpha = 0.22) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, rx, ry, "#1c2416");
  ctx.restore();
}

// Seeded speckle: stone, soil, flour dust, old plaster.
export function speckle(ctx, rng, x, y, w, h, n, colours, maxR = 2.2) {
  for (let i = 0; i < n; i++) {
    const px = x + rng() * w, py = y + rng() * h;
    ctx.globalAlpha = 0.25 + rng() * 0.5;
    disc(ctx, px, py, 0.6 + rng() * maxR, colours[(rng() * colours.length) | 0]);
  }
  ctx.globalAlpha = 1;
}

// A leaf: pointed oval rotated to `angle`, with a pale midrib.
export function leaf(ctx, x, y, len, angle, colour, rib = "rgba(255,255,240,.35)") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.30, len, 0);
  ctx.quadraticCurveTo(len * 0.45, len * 0.30, 0, 0);
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(len - 3, 0); ctx.stroke();
  ctx.globalAlpha = 0.55;
  for (const u of [0.32, 0.55, 0.76]) {
    ctx.beginPath();
    ctx.moveTo(len * u, 0); ctx.lineTo(len * (u + 0.14), -len * 0.16);
    ctx.moveTo(len * u, 0); ctx.lineTo(len * (u + 0.14), len * 0.16);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A simple five-petal flower head.
export function flower(ctx, x, y, r, petal, centre = "#f4c542") {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, petal, a);
  }
  disc(ctx, x, y, r * 0.42, centre);
}

// A terracotta pot with a rim and a darker foot.
export function pot(ctx, x, y, w, h, colour = "#b55a30") {
  shadow(ctx, x, y + h + 3, w * 0.55);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h);
  ctx.lineTo(x - w * 0.36, y + h);
  ctx.closePath(); ctx.fill();
  rrect(ctx, x - w / 2 - 3, y - 8, w + 6, 11, 4, shade(colour, 18));
  rect(ctx, x - w * 0.36, y + h - 6, w * 0.72, 6, shade(colour, -26));
  ellipse(ctx, x, y - 3, w * 0.44, 4.5, "#4a3220");
}

// Lighten (positive) or darken (negative) a #rrggbb colour by an amount.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

// Painted lettering: small caps in the game's serif, centred by default.
export function lettering(ctx, text, x, y, size, colour, align = "center", weight = "bold") {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// A clock face with rim, ticks, numerals at the quarters and two hands.
// `minutes` is minutes past twelve, so 425 paints 7:05.
export function clockFace(ctx, x, y, r, minutes, rim = "#5a4326", face = "#fdf6e0") {
  disc(ctx, x, y, r, rim);
  disc(ctx, x, y, r - Math.max(3, r * 0.12), face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = r * (i % 3 === 0 ? 0.68 : 0.78);
    line(ctx, x + Math.sin(a) * inner, y - Math.cos(a) * inner,
              x + Math.sin(a) * r * 0.86, y - Math.cos(a) * r * 0.86, "#5a4326", i % 3 === 0 ? 2.4 : 1.2);
  }
  const hourA = ((minutes / 60) % 12) / 12 * Math.PI * 2;
  const minA = (minutes % 60) / 60 * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(hourA) * r * 0.48, y - Math.cos(hourA) * r * 0.48, "#2c2418", Math.max(2.4, r * 0.09));
  line(ctx, x, y, x + Math.sin(minA) * r * 0.72, y - Math.cos(minA) * r * 0.72, "#2c2418", Math.max(1.8, r * 0.06));
  disc(ctx, x, y, Math.max(2.2, r * 0.09), "#b07d2b");
}

// A hanging bulb on a sagging wire segment, lit or dark.
export function bulb(ctx, x, y, lit, r = 6) {
  if (lit) glow(ctx, x, y, r * 4.6, "rgba(255,205,110,.9)", 0.65);
  disc(ctx, x, y, r, lit ? "#ffd97a" : "#8b8f84");
  disc(ctx, x - r * 0.3, y - r * 0.35, r * 0.32, lit ? "#fff6d8" : "#a9ada2");
  rect(ctx, x - 2.5, y - r - 4, 5, 5, "#4c4232");
}

// A cat sitting upright, tail curled round its feet. Drawn at (x, y) = ground.
export function sittingCat(ctx, x, y, s, coat, stripe) {
  shadow(ctx, x, y + 2, 26 * s);
  // tail sweeping round the side
  ctx.strokeStyle = coat; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y - 8 * s);
  ctx.quadraticCurveTo(x + 34 * s, y - 4 * s, x + 26 * s, y + 1 * s);
  ctx.stroke();
  ctx.strokeStyle = stripe; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x + 30 * s, y - 3 * s); ctx.lineTo(x + 27 * s, y + 1 * s); ctx.stroke();
  // haunches and chest
  ellipse(ctx, x, y - 16 * s, 19 * s, 17 * s, coat);
  ellipse(ctx, x, y - 34 * s, 13.5 * s, 17 * s, coat);
  ellipse(ctx, x, y - 30 * s, 8 * s, 12 * s, shade(coat, 34));
  // front legs and paws
  rect(ctx, x - 10 * s, y - 26 * s, 6.5 * s, 24 * s, coat);
  rect(ctx, x + 3.5 * s, y - 26 * s, 6.5 * s, 24 * s, coat);
  ellipse(ctx, x - 7 * s, y - 1.5 * s, 6 * s, 3.4 * s, shade(coat, 20));
  ellipse(ctx, x + 7 * s, y - 1.5 * s, 6 * s, 3.4 * s, shade(coat, 20));
  // head, ears, face
  for (const dir of [-1, 1]) {
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x + dir * 12 * s, y - 58 * s);
    ctx.lineTo(x + dir * 13.5 * s, y - 74 * s);
    ctx.lineTo(x + dir * 3 * s, y - 65 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8a0a0";
    ctx.beginPath();
    ctx.moveTo(x + dir * 10 * s, y - 60 * s);
    ctx.lineTo(x + dir * 11.5 * s, y - 70 * s);
    ctx.lineTo(x + dir * 5 * s, y - 63.5 * s);
    ctx.closePath(); ctx.fill();
  }
  disc(ctx, x, y - 56 * s, 14.5 * s, coat);
  for (let i = -1; i <= 1; i++) line(ctx, x + i * 6 * s, y - 69 * s, x + i * 6 * s, y - 63 * s, stripe, 2.4 * s);
  for (const dir of [-1, 1]) {
    ellipse(ctx, x + dir * 6 * s, y - 57 * s, 2.6 * s, 3.4 * s, "#2c3a24");
    disc(ctx, x + dir * 6 * s + 0.8 * s, y - 58.4 * s, 0.9 * s, "#ffffff");
    for (let wI = 0; wI < 3; wI++) {
      line(ctx, x + dir * 8 * s, y - (51 - wI * 2.2) * s,
                x + dir * 19 * s, y - (53 - wI * 3.4) * s, "rgba(255,255,255,.75)", 1);
    }
  }
  ctx.fillStyle = "#c96a6a";
  ctx.beginPath();
  ctx.moveTo(x - 2.4 * s, y - 50.5 * s); ctx.lineTo(x + 2.4 * s, y - 50.5 * s); ctx.lineTo(x, y - 47.8 * s);
  ctx.closePath(); ctx.fill();
}

// A butterfly with two-tone wings; `flap` 0..1 folds the wings.
export function butterfly(ctx, x, y, s, wing, spot, flap = 0.4) {
  const spread = 1 - flap * 0.45;
  for (const dir of [-1, 1]) {
    ellipse(ctx, x + dir * 11 * s * spread, y - 7 * s, 11 * s * spread, 8 * s, wing, dir * -0.5);
    ellipse(ctx, x + dir * 9 * s * spread, y + 6 * s, 8.5 * s * spread, 6.5 * s, shade(wing, -22), dir * 0.55);
    disc(ctx, x + dir * 12 * s * spread, y - 8 * s, 3 * s, spot);
    disc(ctx, x + dir * 8 * s * spread, y + 6 * s, 2.2 * s, spot);
  }
  ellipse(ctx, x, y, 3 * s, 11 * s, "#33291d");
  disc(ctx, x, y - 12 * s, 3.4 * s, "#33291d");
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = "#33291d"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y - 14 * s);
    ctx.quadraticCurveTo(x + dir * 8 * s, y - 22 * s, x + dir * 11 * s, y - 20 * s);
    ctx.stroke();
    disc(ctx, x + dir * 11 * s, y - 20 * s, 1.8 * s, "#33291d");
  }
}

// A small round songbird perched, facing left or right.
export function songbird(ctx, x, y, s, body, breast, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  // tail
  ctx.fillStyle = shade(body, -30);
  ctx.beginPath();
  ctx.moveTo(-8, 2); ctx.lineTo(-24, 12); ctx.lineTo(-20, 16); ctx.lineTo(-6, 8);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 0, 14, 10.5, body, -0.25);
  ellipse(ctx, 5, 3.5, 8.5, 7, breast, -0.25);
  ellipse(ctx, -3, -2, 9.5, 5.5, shade(body, -26), -0.45); // wing
  disc(ctx, 11, -8, 7.5, body);
  disc(ctx, 13.5, -9.5, 1.7, "#1d1d1d");
  disc(ctx, 14.1, -10.2, 0.6, "#fff");
  ctx.fillStyle = "#e09a2b";
  ctx.beginPath(); ctx.moveTo(17.5, -9); ctx.lineTo(25, -6.8); ctx.lineTo(17.5, -5); ctx.closePath(); ctx.fill();
  line(ctx, 2, 9, 2, 16, "#8a6a3a", 1.8);
  line(ctx, 7, 8.5, 7, 16, "#8a6a3a", 1.8);
  ctx.restore();
}
