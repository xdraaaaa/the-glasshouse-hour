// rooms.js — the five rooms of The Glasshouse Hour, each painted from code.
//
// A room painter receives (ctx, twin, t): the same code draws the ORIGINAL
// (twin = false) and the TWIN (twin = true). Inside, `changed("id")` is true
// only on the twin, and each of the seven differences is one small branch on
// that test — a colour swapped, an object quietly gone, a clock nudged.
// Because texture comes from a reseeded generator, everything else lands in
// exactly the same place in both pictures, so the hunt is always fair.
//
// Each room also lists its seven differences with the centre and radius a
// click must land in, plus the label read out when one is found.

import {
  W, H, makeRng, wash, glow, disc, ellipse, rect, rrect, line, shadow,
  speckle, leaf, flower, pot, shade, lettering, clockFace, bulb,
  sittingCat, butterfly, songbird,
} from "./paintkit.js";

/* ============================ 1 · THE GLASSHOUSE ============================ */

function paintGlasshouse(ctx, twin, t) {
  const changed = (id) => twin && GLASSHOUSE_DIFFS.has(id);
  const rng = makeRng(1207);

  // Morning sky through the glass, sun climbing at the right.
  wash(ctx, 0, 0, W, H, [[0, "#bfe3d8"], [0.45, "#e8f3cf"], [0.75, "#f7e3ae"], [1, "#e9cf9a"]]);
  glow(ctx, 472, 66, 130, "rgba(255,214,120,.95)", 0.8);
  disc(ctx, 472, 66, 27, "#ffe9a8");
  disc(ctx, 472, 66, 21, "#fff3c4");
  // soft clouds drifting behind the panes
  for (const [cx, cy, s] of [[110, 62, 1], [300, 44, 0.8], [400, 108, 0.65], [60, 128, 0.7]]) {
    ctx.globalAlpha = 0.75;
    ellipse(ctx, cx, cy, 44 * s, 13 * s, "#ffffff");
    ellipse(ctx, cx - 26 * s, cy + 5 * s, 30 * s, 10 * s, "#ffffff");
    ellipse(ctx, cx + 28 * s, cy + 4 * s, 32 * s, 11 * s, "#ffffff");
    ctx.globalAlpha = 1;
  }
  // garden hills and tree crowns beyond the glass
  ctx.fillStyle = "#8fbf7f";
  ctx.beginPath(); ctx.moveTo(0, 268);
  ctx.quadraticCurveTo(120, 208, 260, 252);
  ctx.quadraticCurveTo(400, 292, 560, 238);
  ctx.lineTo(560, 340); ctx.lineTo(0, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6da35e";
  ctx.beginPath(); ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(160, 252, 330, 292);
  ctx.quadraticCurveTo(470, 322, 560, 288);
  ctx.lineTo(560, 345); ctx.lineTo(0, 345); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const tx = rng() * W, ty = 238 + rng() * 66, tr = 12 + rng() * 20;
    disc(ctx, tx, ty, tr, i % 3 ? "#5d9450" : "#7cb56a");
    disc(ctx, tx - tr * 0.3, ty - tr * 0.3, tr * 0.55, "#8fc47c");
  }
  // flower drifts in the far beds
  for (let i = 0; i < 90; i++) {
    const fx = rng() * W, fy = 292 + rng() * 44;
    disc(ctx, fx, fy, 1.8 + rng() * 1.8, ["#e88bb0", "#f4c542", "#ffffff", "#c96a9a"][(rng() * 4) | 0]);
  }

  // A clipped hedge row just outside the glass, behind the bench.
  for (let i = 0; i < 15; i++) {
    const hx = 18 + i * 38, hr = 24 + (i % 3) * 5;
    disc(ctx, hx, 326, hr, i % 2 ? "#4c7d44" : "#5d9450");
    disc(ctx, hx - 7, 314, hr * 0.55, "#6da35e");
  }
  for (let i = 0; i < 46; i++) {
    disc(ctx, rng() * W, 306 + rng() * 30, 1.9, ["#e88bb0", "#f4c542", "#ffffff"][(rng() * 3) | 0]);
  }

  // The glasshouse frame: arched roof ribs and upright mullions.
  ctx.strokeStyle = "#33523a"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(6, 336); ctx.lineTo(6, 150);
  ctx.quadraticCurveTo(6, 26, 280, 18);
  ctx.quadraticCurveTo(554, 26, 554, 150); ctx.lineTo(554, 336); ctx.stroke();
  ctx.lineWidth = 4;
  for (const mx of [86, 166, 246, 326, 406, 486]) {
    ctx.beginPath(); ctx.moveTo(mx, 336); ctx.lineTo(mx, 96 - Math.abs(mx - 280) * 0.16); ctx.stroke();
  }
  for (const my of [120, 196, 268]) line(ctx, 8, my, 552, my, "#33523a", 3.4);
  // glass sheen, two diagonal streaks
  ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(120, 0); ctx.lineTo(220, 0); ctx.lineTo(60, 336); ctx.lineTo(-20, 336); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(400, 0); ctx.lineTo(448, 0); ctx.lineTo(300, 336); ctx.lineTo(262, 336); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Terracotta tile floor with perspective grout.
  wash(ctx, 0, 336, W, H - 336, [[0, "#c97a4a"], [1, "#a85a32"]]);
  for (let i = 0; i <= 8; i++) line(ctx, i * 70 - 30, H, 70 + i * 60, 336, "rgba(90,45,25,.55)", 2.4);
  for (const [fy, a] of [[352, 0.4], [372, 0.5], [396, 0.6]]) line(ctx, 0, fy, W, fy, `rgba(90,45,25,${a})`, 2.4);
  speckle(ctx, rng, 0, 340, W, 76, 130, ["#8a4a2a", "#e09a68", "#7a3f22"], 2);

  // String of bulbs sagging under the arch. (Difference: the middle lantern.)
  ctx.strokeStyle = "rgba(51,82,58,.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(24, 84); ctx.quadraticCurveTo(280, 138, 536, 80); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const bx = 24 + u * 512;
    const by = 84 + (138 - 84) * 2 * u * (1 - u) + (80 - 84) * u * u + 8;
    if (i === 5) continue; // the lantern hangs here instead
    bulb(ctx, bx, by, true, 5);
  }
  line(ctx, 280, 108, 280, 122, "#33523a", 2.4);
  const lanternLit = !changed("lantern");
  if (lanternLit) glow(ctx, 280, 140, 62, "rgba(255,205,110,.95)", 0.75);
  rrect(ctx, 266, 122, 28, 36, 7, "#33523a");
  rrect(ctx, 270, 127, 20, 26, 5, lanternLit ? "#ffd97a" : "#7d8478");
  if (lanternLit) disc(ctx, 280, 140, 6, "#fff3c4");
  line(ctx, 266, 122, 280, 112, "#33523a", 3); line(ctx, 294, 122, 280, 112, "#33523a", 3);

  // Hanging ferns in baskets, trailing leaves.
  for (const [hx, hy, s] of [[128, 118, 1], [428, 104, 0.9], [330, 74, 0.7]]) {
    line(ctx, hx - 22 * s, hy - 34 * s, hx, hy - 6 * s, "#6b5a33", 1.8);
    line(ctx, hx + 22 * s, hy - 34 * s, hx, hy - 6 * s, "#6b5a33", 1.8);
    line(ctx, hx, hy - 52 * s, hx, hy - 6 * s, "#6b5a33", 1.8);
    ctx.fillStyle = "#8a5a34";
    ctx.beginPath(); ctx.moveTo(hx - 27 * s, hy); ctx.lineTo(hx + 27 * s, hy);
    ctx.lineTo(hx + 16 * s, hy + 20 * s); ctx.lineTo(hx - 16 * s, hy + 20 * s); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 15; i++) {
      const a = -Math.PI * (0.08 + rng() * 0.84);
      leaf(ctx, hx + (rng() - 0.5) * 34 * s, hy - 2, (30 + rng() * 34) * s, a + (rng() - 0.5) * 0.5,
           i % 3 ? "#3d7d44" : "#57a05e");
    }
    for (let i = 0; i < 6; i++) { // trailing strands
      const sx = hx + (rng() - 0.5) * 44 * s;
      ctx.strokeStyle = "#3d7d44"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, hy + 8 * s);
      ctx.quadraticCurveTo(sx + 6, hy + 34 * s, sx - 3, hy + (52 + rng() * 26) * s); ctx.stroke();
      leaf(ctx, sx - 3, hy + 56 * s, 15 * s, 1.2, "#57a05e");
    }
  }
  // A robin perched on the right fern basket. (Difference: it flies away.)
  if (!changed("robin")) songbird(ctx, 452, 96, 0.95, "#7a5a3a", "#d95f43", -1);

  // Left: a tall monstera in a big pot.
  pot(ctx, 72, 330, 74, 58, "#a8502c");
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 96 - Math.abs(i - 4) * 11;
    const ex = 72 + Math.cos(a) * len, ey = 332 + Math.sin(a) * len;
    ctx.strokeStyle = "#2f6b3a"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(72, 332); ctx.quadraticCurveTo(72 + Math.cos(a) * len * 0.5, 332 + Math.sin(a) * len * 0.7, ex, ey); ctx.stroke();
    leaf(ctx, ex, ey, 44 - Math.abs(i - 4) * 3, a + 0.5, i % 2 ? "#2f7d3e" : "#3f9a4c");
  }

  // Potting bench across the middle, crowded with pots and seedlings.
  shadow(ctx, 300, 396, 215, 10, 0.25);
  rect(ctx, 128, 316, 344, 12, "#7a5230");
  rect(ctx, 128, 316, 344, 4, "#96683c");
  for (const lx of [142, 446]) { rect(ctx, lx, 328, 12, 64, "#66432a"); rect(ctx, lx, 328, 4, 64, "#7a5230"); }
  rect(ctx, 142, 366, 316, 8, "#66432a"); // lower shelf
  // seed trays and spare pots underneath
  for (let i = 0; i < 5; i++) {
    const px = 176 + i * 52;
    pot(ctx, px, 342, 34, 24, i % 2 ? "#b55a30" : "#9a6a44");
    for (let j = 0; j < 4; j++) leaf(ctx, px + (j - 1.5) * 6, 340, 15, -Math.PI / 2 + (j - 1.5) * 0.4, "#57a05e");
  }
  // On the bench: herb pots, a trowel, a mug, seed packets.
  const benchPots = [[162, "#c2452d", "#e88bb0"], [212, "#b55a30", "#f4c542"], [398, "#b55a30", "#ffffff"], [444, "#7a8a4a", "#e88bb0"]];
  for (const [px, potColour, bloom] of benchPots) {
    pot(ctx, px, 288, 40, 28, potColour);
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (rng() - 0.5) * 1.7;
      leaf(ctx, px, 290, 24 + rng() * 16, a, i % 2 ? "#3d7d44" : "#57a05e");
    }
    for (let i = 0; i < 4; i++) flower(ctx, px + (rng() - 0.5) * 34, 262 + rng() * 18, 6.5, bloom);
  }
  // The showpiece pot at centre bench. (Difference: its blooms change colour.)
  pot(ctx, 268, 284, 48, 32, "#33523a");
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (rng() - 0.5) * 1.9;
    leaf(ctx, 268, 286, 30 + rng() * 18, a, i % 2 ? "#2f6b3a" : "#4c9455");
  }
  const showBloom = changed("blooms") ? "#f7f3e2" : "#d94f70";
  for (const [fx, fy] of [[244, 252], [268, 240], [292, 254], [256, 266], [282, 268]]) {
    flower(ctx, fx, fy, 9, showBloom, "#f4c542");
  }
  // trowel and mug resting on the bench
  ctx.save(); ctx.translate(322, 312); ctx.rotate(-0.25);
  rect(ctx, -4, -16, 8, 16, "#a8502c");
  ctx.fillStyle = "#b9c0c4";
  ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  rrect(ctx, 340, 296, 20, 18, 4, "#3a6ea5");
  ctx.strokeStyle = "#3a6ea5"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(363, 305, 6, -1.2, 1.2); ctx.stroke();
  ellipse(ctx, 350, 297, 9, 2.6, "#5a3a22");

  // The bench cat on its cushion. (Difference: cat gone, cushion stays.)
  ellipse(ctx, 356, 318, 34, 8, "#8a4a5a");
  ellipse(ctx, 356, 314, 32, 8, "#a85a6e");
  if (!changed("cat")) sittingCat(ctx, 356, 314, 0.92, "#d98a3a", "#a85f22");

  // Right: a little orange tree. (Difference: three oranges are picked.)
  pot(ctx, 502, 330, 62, 56, "#8a4a2c");
  ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(502, 334); ctx.quadraticCurveTo(498, 292, 502, 262); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(502, 286); ctx.quadraticCurveTo(472, 268, 462, 246); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(502, 278); ctx.quadraticCurveTo(532, 262, 540, 240); ctx.stroke();
  for (let i = 0; i < 34; i++) {
    const a = rng() * Math.PI * 2, rr = Math.sqrt(rng());
    const lx = 502 + Math.cos(a) * rr * 52, ly = 222 + Math.sin(a) * rr * 46;
    leaf(ctx, lx, ly, 20 + rng() * 14, rng() * Math.PI * 2, i % 3 ? "#2f6b3a" : "#57a05e");
  }
  const oranges = [[466, 206], [492, 188], [522, 198], [540, 228], [478, 240], [512, 246], [498, 218]];
  const shownOranges = changed("oranges") ? oranges.filter((_, i) => i % 2 === 0) : oranges;
  for (const [ox, oy] of shownOranges) {
    disc(ctx, ox, oy, 9, "#e8842c");
    disc(ctx, ox - 3, oy - 3, 3.4, "#f7b26a");
    leaf(ctx, ox + 2, oy - 9, 11, -0.7, "#3d7d44");
  }

  // Watering can on the tiles. (Difference: repainted teal.)
  const canColour = changed("can") ? "#2a7d7d" : "#c2452d";
  shadow(ctx, 196, 402, 42, 7, 0.28);
  ctx.strokeStyle = shade(canColour, -30); ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(218, 366); ctx.quadraticCurveTo(248, 348, 256, 374); ctx.stroke(); // handle
  ctx.beginPath(); ctx.moveTo(176, 382); ctx.lineTo(138, 362); ctx.stroke(); // spout
  ellipse(ctx, 134, 360, 9, 6, shade(canColour, -18), -0.6); // rose head
  rrect(ctx, 168, 358, 58, 42, 9, canColour);
  ellipse(ctx, 197, 359, 27, 6, shade(canColour, 26));
  ellipse(ctx, 197, 359, 19, 4, "#3a4a4a");
  rect(ctx, 168, 378, 58, 5, shade(canColour, -26));

  // A fallen terracotta shard and a snail near the bench leg, for texture.
  ctx.fillStyle = "#b55a30";
  ctx.beginPath(); ctx.moveTo(96, 404); ctx.lineTo(122, 398); ctx.lineTo(118, 410); ctx.lineTo(98, 412); ctx.closePath(); ctx.fill();
  ellipse(ctx, 452, 404, 13, 5, "#c9b896");
  disc(ctx, 444, 398, 8, "#a8763e");
  ctx.strokeStyle = "#7a5226"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(444, 398, 4.6, 0, Math.PI * 1.7); ctx.stroke();
  line(ctx, 462, 400, 468, 392, "#8a7a5a", 2); line(ctx, 458, 400, 461, 391, "#8a7a5a", 2);

  // Two butterflies working the flowers. (Difference: the left one changes colour.)
  const flap = 0.5 + Math.sin(t * 9) * 0.5;
  const bx = 176 + Math.sin(t * 0.9) * 10, by = 168 + Math.cos(t * 1.3) * 7;
  butterfly(ctx, bx, by, 1.05, changed("butterfly") ? "#e8842c" : "#7a4a9a",
            changed("butterfly") ? "#7a4a9a" : "#f4c542", flap);
  butterfly(ctx, 396 + Math.cos(t * 0.7) * 9, 156 + Math.sin(t * 1.1) * 8, 0.85, "#3a6ea5", "#ffffff", 1 - flap);
}
const GLASSHOUSE_DIFFS = new Set(["butterfly", "can", "cat", "oranges", "lantern", "blooms", "robin"]);

/* ============================== 2 · THE BAKERY ============================== */

function paintBakery(ctx, twin, t) {
  const changed = (id) => twin && BAKERY_DIFFS.has(id);
  const rng = makeRng(2049);

  // Warm plaster wall, wainscot, floorboards.
  wash(ctx, 0, 0, W, H, [[0, "#f3dfba"], [0.62, "#ecd3a4"], [1, "#e2c48e"]]);
  speckle(ctx, rng, 0, 0, W, 300, 160, ["#e8cf9e", "#f7ead0", "#dcc08a"], 2.4);
  rect(ctx, 0, 300, W, 8, "#8a5a34");
  wash(ctx, 0, 308, W, 46, [[0, "#a8763e"], [1, "#96683c"]]);
  for (let x = 24; x < W; x += 48) rect(ctx, x, 312, 3, 38, "rgba(90,55,25,.5)");
  wash(ctx, 0, 354, W, H - 354, [[0, "#b98a52"], [1, "#96683c"]]);
  for (let i = 0; i <= 7; i++) line(ctx, i * 86 - 40, H, 40 + i * 72, 354, "rgba(90,55,25,.45)", 2.2);
  line(ctx, 0, 382, W, 382, "rgba(90,55,25,.4)", 2);

  // Arched window at left with dawn outside and a geranium on the sill.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(34, 252); ctx.lineTo(34, 96); ctx.quadraticCurveTo(34, 36, 92, 34);
  ctx.quadraticCurveTo(150, 36, 150, 96); ctx.lineTo(150, 252); ctx.closePath(); ctx.clip();
  wash(ctx, 30, 30, 124, 226, [[0, "#f7c98a"], [0.55, "#f2a56a"], [1, "#d97d54"]]);
  glow(ctx, 92, 196, 70, "rgba(255,220,150,.95)", 0.85);
  disc(ctx, 92, 198, 24, "#ffe9a8");
  ctx.fillStyle = "#8a5a6e";
  ctx.beginPath(); ctx.moveTo(30, 252); ctx.lineTo(30, 214); ctx.lineTo(66, 196); ctx.lineTo(96, 216);
  ctx.lineTo(124, 200); ctx.lineTo(154, 220); ctx.lineTo(154, 252); ctx.closePath(); ctx.fill();
  for (const [wx, wy] of [[52, 226], [112, 232], [82, 238]]) rect(ctx, wx, wy, 7, 9, "#ffd97a");
  ctx.restore();
  ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(34, 252); ctx.lineTo(34, 96);
  ctx.quadraticCurveTo(34, 36, 92, 34); ctx.quadraticCurveTo(150, 36, 150, 96); ctx.lineTo(150, 252); ctx.stroke();
  line(ctx, 92, 36, 92, 252, "#7a5230", 5);
  line(ctx, 36, 150, 148, 150, "#7a5230", 5);
  rect(ctx, 24, 252, 136, 10, "#8a5a34");
  pot(ctx, 62, 226, 36, 26, "#b55a30");
  for (let i = 0; i < 8; i++) leaf(ctx, 62, 228, 22 + rng() * 10, -Math.PI / 2 + (rng() - 0.5) * 1.8, "#3d7d44");
  for (const [fx, fy] of [[46, 206], [64, 198], [80, 208]]) flower(ctx, fx, fy, 7.5, "#d94f43");
  // checked curtain swags
  for (const dir of [-1, 1]) {
    ctx.fillStyle = "#c2452d";
    ctx.beginPath();
    const cx0 = dir < 0 ? 36 : 148;
    ctx.moveTo(cx0, 44); ctx.lineTo(cx0 - dir * 30, 44);
    ctx.quadraticCurveTo(cx0 - dir * 8, 104, cx0, 138);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) rect(ctx, Math.min(cx0, cx0 - dir * 30) + i * 10, 44, 4, 66 - i * 12, "#ffffff");
    ctx.globalAlpha = 1;
  }

  // Bunting across the top. (Difference: one flag changes colour.)
  ctx.strokeStyle = "rgba(122,82,48,.85)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(160, 26); ctx.quadraticCurveTo(360, 62, 552, 22); ctx.stroke();
  const flagColours = ["#c2452d", "#f4c542", "#3d7d44", "#3a6ea5", "#e88bb0"];
  for (let i = 0; i < 11; i++) {
    const u = 0.04 + i * 0.092;
    const fx = 160 + u * 392;
    const fy = 26 + 72 * u * (1 - u) + (22 - 26) * u;
    let colour = flagColours[i % flagColours.length];
    if (i === 3 && changed("bunting")) colour = "#7a4a9a";
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy + 2); ctx.lineTo(fx, fy + 27); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.25; ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.moveTo(fx, fy + 1); ctx.lineTo(fx + 13, fy + 2); ctx.lineTo(fx, fy + 27); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Chalk menu board. (Difference: the rye line is rubbed out.)
  rrect(ctx, 186, 66, 148, 116, 8, "#5a4326");
  rrect(ctx, 194, 74, 132, 100, 5, "#2e3a34");
  lettering(ctx, "— TODAY —", 260, 90, 15, "#f7ead0");
  line(ctx, 216, 102, 304, 102, "rgba(247,234,208,.6)", 1.6);
  const menu = [["sourdough", "6"], ["rye loaf", "5"], ["croissant", "3"], ["plum tart", "4"]];
  menu.forEach(([item, price], i) => {
    const my = 118 + i * 15;
    if (i === 1 && changed("menu")) {
      ctx.globalAlpha = 0.35;
      ellipse(ctx, 260, my, 52, 7, "#9db3a4");
      ctx.globalAlpha = 1;
      return;
    }
    lettering(ctx, item, 206, my, 13.5, "#eef3e2", "left", "normal");
    lettering(ctx, price, 316, my, 13.5, "#ffd97a", "right");
  });
  // chalk wheat doodle tucked under the list
  ctx.strokeStyle = "rgba(247,234,208,.75)"; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(212, 172); ctx.quadraticCurveTo(216, 158, 212, 148); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 207, 152 + i * 6, 4.2, 2.2, "rgba(247,234,208,.75)", -0.7);
    ellipse(ctx, 217, 152 + i * 6, 4.2, 2.2, "rgba(247,234,208,.75)", 0.7);
  }
  lettering(ctx, "baked at dawn", 272, 166, 11.5, "rgba(247,234,208,.75)", "center", "normal");

  // Wall clock. (Difference: half an hour later.)
  clockFace(ctx, 372, 96, 34, changed("clock") ? 455 : 425, "#7a5230");

  // Bread shelves at right: loaves, baguettes, jam jars.
  for (const sy of [168, 222]) {
    rect(ctx, 404, sy, 148, 8, "#8a5a34");
    rect(ctx, 404, sy, 148, 3, "#a8763e");
    for (const bx of [414, 534]) { ctx.fillStyle = "#66432a"; ctx.beginPath(); ctx.moveTo(bx, sy + 8); ctx.lineTo(bx + 10, sy + 8); ctx.lineTo(bx, sy + 24); ctx.closePath(); ctx.fill(); }
  }
  // top shelf loaves
  const loaf = (x, y, s, colour) => {
    ellipse(ctx, x, y, 24 * s, 14 * s, colour);
    ellipse(ctx, x, y - 4 * s, 20 * s, 10 * s, shade(colour, 22));
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = "rgba(255,240,210,.85)"; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.moveTo(x + i * 11 * s - 4 * s, y - 9 * s); ctx.lineTo(x + i * 11 * s + 4 * s, y - 3 * s); ctx.stroke();
    }
  };
  loaf(434, 152, 1, "#c98a3e"); loaf(486, 150, 1.08, "#b5762e"); loaf(532, 154, 0.86, "#d9a04e");
  // baguettes in a tall basket beside the shelves
  ctx.fillStyle = "#96683c";
  ctx.beginPath(); ctx.moveTo(376, 262); ctx.lineTo(416, 262); ctx.lineTo(408, 306); ctx.lineTo(384, 306); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) rect(ctx, 380 + i * 9, 266, 3, 36, "rgba(90,55,25,.45)");
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.translate(386 + i * 8, 262); ctx.rotate(-0.16 + i * 0.11);
    rrect(ctx, -5, -66, 10, 68, 5, "#d9a04e");
    for (let j = 0; j < 3; j++) line(ctx, -3, -52 + j * 16, 3, -46 + j * 16, "rgba(255,240,210,.9)", 2);
    ctx.restore();
  }
  // jam jars on the lower shelf. (Difference: one jar is sold.)
  const jars = [[422, "#c2452d"], [450, "#7a4a9a"], [478, "#e8842c"], [506, "#c2452d"], [532, "#3d7d44"]];
  jars.forEach(([jx, jam], i) => {
    if (i === 2 && changed("jar")) return;
    rrect(ctx, jx - 11, 190, 22, 32, 5, "rgba(255,252,240,.85)");
    rrect(ctx, jx - 9, 198, 18, 22, 4, jam);
    rect(ctx, jx - 12, 184, 24, 8, "#b07d2b");
    rect(ctx, jx - 7, 204, 14, 10, "#fdf6e0");
    disc(ctx, jx, 209, 3, jam);
  });

  // The counter with its glass case of pastries.
  shadow(ctx, 212, 412, 205, 9, 0.3);
  rect(ctx, 36, 330, 352, 78, "#7a5230");
  for (let i = 0; i < 4; i++) {
    rrect(ctx, 52 + i * 86, 344, 70, 52, 6, "#66432a");
    rrect(ctx, 58 + i * 86, 350, 58, 40, 5, "#7a5230");
  }
  rect(ctx, 28, 320, 368, 12, "#96683c");
  rect(ctx, 28, 320, 368, 4, "#b98a52");
  // glass case
  rrect(ctx, 52, 258, 216, 62, 8, "rgba(214,236,240,.38)");
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(52, 320); ctx.lineTo(52, 272); ctx.quadraticCurveTo(52, 258, 70, 258);
  ctx.lineTo(250, 258); ctx.quadraticCurveTo(268, 258, 268, 272); ctx.lineTo(268, 320); ctx.stroke();
  rect(ctx, 56, 292, 208, 4, "#a8763e"); // case shelf
  const croissant = (x, y, s) => {
    for (let i = -2; i <= 2; i++) {
      const cxp = x + i * 9 * s, cyp = y + Math.abs(i) * 3.4 * s;
      ellipse(ctx, cxp, cyp, (7.5 - Math.abs(i) * 1.5) * s, (6 - Math.abs(i)) * s, i % 2 ? "#d9a04e" : "#c98a3e", i * 0.3);
    }
  };
  croissant(92, 282, 1); croissant(150, 282, 1); croissant(208, 282, 1);
  // plum tarts on the lower row. (Difference: one tart is gone.)
  const tarts = [84, 128, 172, 216];
  tarts.forEach((tx, i) => {
    if (i === 2 && changed("tart")) {
      ellipse(ctx, tx, 312, 17, 4.5, "#e8e2d2"); // empty plate
      return;
    }
    ellipse(ctx, tx, 313, 18, 5, "#e8e2d2");
    ellipse(ctx, tx, 308, 15, 6.5, "#c98a3e");
    for (let j = 0; j < 5; j++) disc(ctx, tx - 9 + j * 4.6, 305 + (j % 2) * 3, 3.4, j % 2 ? "#7a4a6e" : "#9a5a7d");
  });
  ctx.save(); ctx.globalAlpha = 0.20; ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(84, 258); ctx.lineTo(128, 258); ctx.lineTo(88, 320); ctx.lineTo(58, 320); ctx.closePath(); ctx.fill();
  ctx.restore();

  // little price tags along the counter front
  for (let i = 0; i < 4; i++) {
    const tx = 74 + i * 86;
    line(ctx, tx, 332, tx, 340, "#5a4326", 1.6);
    rrect(ctx, tx - 15, 340, 30, 17, 3, "#fdf6e0");
    lettering(ctx, ["3", "4", "5", "6"][i], tx, 349, 12, "#8a5f1d");
  }

  // Brass balance scale on the counter. (Difference: an apple joins the pan.)
  const sx = 316;
  rect(ctx, sx - 26, 314, 52, 7, "#8a5f1d");
  rect(ctx, sx - 3, 262, 6, 54, "#b07d2b");
  disc(ctx, sx, 258, 6, "#b07d2b");
  const tilt = changed("scale") ? 0.10 : -0.03;
  ctx.save(); ctx.translate(sx, 262); ctx.rotate(tilt);
  rect(ctx, -44, -3, 88, 5, "#b07d2b");
  for (const dir of [-1, 1]) {
    line(ctx, dir * 42, 0, dir * 54, 26, "#8a5f1d", 1.8);
    line(ctx, dir * 42, 0, dir * 30, 26, "#8a5f1d", 1.8);
    ctx.fillStyle = "#c9962e";
    ctx.beginPath(); ctx.arc(dir * 42, 24, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fill();
  }
  // weights on the left pan, apples on the right
  rect(ctx, -50, 8, 12, 14, "#5a5a5a"); rect(ctx, -42, 14, 9, 9, "#6e6e6e");
  disc(ctx, 36, 16, 8.5, "#c2452d"); disc(ctx, 49, 16, 8.5, "#d94f43");
  disc(ctx, 33, 13, 2.6, "#f0a08a"); disc(ctx, 46, 13, 2.6, "#f0a08a");
  if (changed("scale")) disc(ctx, 42, 5, 8.5, "#c2452d");
  leaf(ctx, 38, 7, 9, -0.8, "#3d7d44");
  ctx.restore();

  // Brick oven at right with a living fire. (Difference: the fire dies down.)
  rect(ctx, 408, 252, 144, 156, "#a85a40");
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 4; col++) {
      const bx = 412 + col * 36 + (row % 2) * 18 - 9, by = 258 + row * 17;
      if (bx > 540) continue;
      rrect(ctx, bx, by, 32, 13, 3, ["#b5664a", "#9c4f36", "#c06a48"][(row + col) % 3]);
    }
  }
  rect(ctx, 400, 242, 160, 14, "#8a5a34");
  ctx.fillStyle = "#3a2418";
  ctx.beginPath(); ctx.moveTo(438, 386); ctx.lineTo(438, 322);
  ctx.quadraticCurveTo(438, 286, 480, 284); ctx.quadraticCurveTo(522, 286, 522, 322);
  ctx.lineTo(522, 386); ctx.closePath(); ctx.fill();
  const fire = changed("oven") ? 0.35 : 1;
  glow(ctx, 480, 356, 66 * fire + 16, "rgba(255,150,60,.95)", 0.8);
  for (let i = 0; i < 5; i++) {
    const fx = 456 + i * 12, fh = (30 + Math.sin(t * 7 + i * 2.1) * 7) * fire + 8;
    ctx.fillStyle = i % 2 ? "#f27d2c" : "#f4a03c";
    ctx.beginPath();
    ctx.moveTo(fx - 8, 384); ctx.quadraticCurveTo(fx - 3, 384 - fh * 0.6, fx, 384 - fh);
    ctx.quadraticCurveTo(fx + 4, 384 - fh * 0.55, fx + 8, 384); ctx.closePath(); ctx.fill();
  }
  ellipse(ctx, 480, 382, 34, 8, "#f4c542");
  for (const [lx, a] of [[458, 0.3], [480, -0.15], [502, 0.2]]) {
    ctx.save(); ctx.translate(lx, 388); ctx.rotate(a);
    rrect(ctx, -17, -4, 34, 8, 4, "#5a3a22"); ctx.restore();
  }
  // a checked oven mitt and a warning sign on the oven shelf edge
  rrect(ctx, 428, 252, 17, 30, 7, "#c2452d");
  ellipse(ctx, 448, 270, 6, 9, "#c2452d", 0.5);
  ctx.globalAlpha = 0.4; ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 3; i++) rect(ctx, 430 + i * 6, 254, 2.6, 26, "#ffffff");
  ctx.globalAlpha = 1;
  rrect(ctx, 492, 252, 44, 20, 4, "#2e3a34");
  lettering(ctx, "HOT!", 514, 263, 13, "#ffd97a");
  ctx.save(); ctx.translate(404, 398); ctx.rotate(0.32);
  rect(ctx, -3, -96, 6, 96, "#a8763e");
  ellipse(ctx, 0, -104, 17, 13, "#c9a86a");
  ctx.restore();

  // Flour sacks and a broom at the left foot of the counter.
  for (const [fx, fy, s] of [[44, 398, 1], [92, 404, 0.85]]) {
    shadow(ctx, fx, fy + 8, 30 * s, 6, 0.25);
    ctx.fillStyle = "#e2d2ac";
    ctx.beginPath();
    ctx.moveTo(fx - 26 * s, fy + 8); ctx.quadraticCurveTo(fx - 30 * s, fy - 26 * s, fx - 12 * s, fy - 34 * s);
    ctx.lineTo(fx + 12 * s, fy - 34 * s); ctx.quadraticCurveTo(fx + 30 * s, fy - 26 * s, fx + 26 * s, fy + 8);
    ctx.closePath(); ctx.fill();
    rect(ctx, fx - 13 * s, fy - 40 * s, 26 * s, 9 * s, "#c9b586");
    lettering(ctx, "FLOUR", fx, fy - 12 * s, 12 * s, "#8a6a3a");
    speckle(ctx, rng, fx - 22 * s, fy - 30 * s, 44 * s, 34 * s, 26, ["#ffffff", "#d8c69a"], 1.6);
  }
  ctx.save(); ctx.translate(150, 410); ctx.rotate(-0.22);
  rect(ctx, -2.5, -92, 5, 92, "#a8763e");
  ctx.fillStyle = "#d9b96a";
  ctx.beginPath(); ctx.moveTo(-4, -92); ctx.lineTo(4, -92); ctx.lineTo(13, -122); ctx.lineTo(-13, -122); ctx.closePath(); ctx.fill();
  for (let i = -2; i <= 2; i++) line(ctx, i * 2, -94, i * 5.5, -120, "rgba(150,110,50,.7)", 1.6);
  ctx.restore();

  // Hanging lamp over the counter, warm pool of light.
  line(ctx, 212, 0, 212, 26, "#5a4326", 2.6);
  glow(ctx, 212, 52, 78, "rgba(255,205,110,.9)", 0.5);
  ctx.fillStyle = "#33523a";
  ctx.beginPath(); ctx.moveTo(188, 48); ctx.quadraticCurveTo(212, 20, 236, 48); ctx.closePath(); ctx.fill();
  disc(ctx, 212, 50, 8, "#ffd97a");
}
const BAKERY_DIFFS = new Set(["bunting", "menu", "clock", "jar", "tart", "scale", "oven"]);

/* =========================== 3 · THE CLOCKMAKER =========================== */

function gear(ctx, x, y, r, teeth, colour, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.34);
    ctx.restore();
  }
  disc(ctx, 0, 0, r, colour);
  disc(ctx, 0, 0, r * 0.62, shade(colour, -34));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    disc(ctx, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.17, shade(colour, 26));
  }
  disc(ctx, 0, 0, r * 0.2, "#2c2418");
  ctx.restore();
}

function paintClockmaker(ctx, twin, t) {
  const changed = (id) => twin && CLOCK_DIFFS.has(id);
  const rng = makeRng(3311);

  // Deep teal wall with panelling, worn floorboards.
  wash(ctx, 0, 0, W, H, [[0, "#274b4a"], [0.7, "#1f3f3e"], [1, "#183331"]]);
  speckle(ctx, rng, 0, 0, W, 330, 200, ["#2e5a58", "#1a3837", "#356663"], 2.2);
  for (const px of [18, 150, 282, 414]) {
    ctx.strokeStyle = "rgba(214,190,140,.28)"; ctx.lineWidth = 2.4;
    ctx.strokeRect(px, 18, 118, 300);
  }
  wash(ctx, 0, 352, W, H - 352, [[0, "#6e4f30"], [1, "#54391f"]]);
  for (let i = 0; i <= 7; i++) line(ctx, i * 86 - 40, H, 40 + i * 72, 352, "rgba(40,25,12,.5)", 2.2);
  rect(ctx, 0, 344, W, 9, "#3d2c18");

  // Tall pendulum clock at left. (Difference: pendulum caught the other way.)
  shadow(ctx, 74, 404, 46, 8, 0.35);
  rrect(ctx, 38, 40, 74, 362, 8, "#5a3d22");
  rrect(ctx, 44, 46, 62, 350, 6, "#6e4a2a");
  ctx.fillStyle = "#4c3319";
  ctx.beginPath(); ctx.moveTo(34, 48); ctx.quadraticCurveTo(75, 8, 116, 48); ctx.closePath(); ctx.fill();
  disc(ctx, 75, 26, 7, "#c9962e");
  clockFace(ctx, 75, 92, 29, 555, "#8a5f1d"); // 9:15, stopped long ago
  rrect(ctx, 54, 140, 42, 196, 6, "rgba(190,220,215,.20)");
  ctx.strokeStyle = "#4c3319"; ctx.lineWidth = 4; ctx.strokeRect(54, 140, 42, 196);
  const swing = changed("pendulum") ? -0.30 : 0.30;
  const bobX = 75 + Math.sin(swing) * 150, bobY = 146 + Math.cos(swing) * 150;
  line(ctx, 75, 146, bobX, bobY, "#c9962e", 3.4);
  disc(ctx, bobX, bobY + 8, 15, "#c9962e");
  disc(ctx, bobX - 4, bobY + 3, 5, "#e8c97a");
  for (const wx of [62, 88]) { line(ctx, wx, 146, wx, 210, "rgba(220,200,160,.6)", 1.6); rrect(ctx, wx - 5, 210, 10, 30, 4, "#8a6a3a"); }
  rrect(ctx, 50, 352, 50, 36, 5, "#4c3319");
  lettering(ctx, "1897", 75, 370, 13, "#d8c690");

  // A wall of clocks, every one telling a different hour.
  const wallClocks = [
    [176, 84, 30, 185], [252, 72, 24, 640], [322, 88, 33, 95], [404, 70, 22, 470],
    [188, 168, 23, 305], [262, 158, 28, 720], [340, 172, 24, 240], [416, 156, 27, 545],
  ];
  wallClocks.forEach(([cx, cy, r, mins], i) => {
    shadow(ctx, cx + 3, cy + r + 4, r * 0.8, 5, 0.3);
    // Difference: the big clock at top centre jumps an hour.
    const m = i === 2 && changed("wallclock") ? mins + 65 : mins;
    clockFace(ctx, cx, cy, r, m, ["#7a5230", "#33523a", "#8a3a2c", "#5a4326"][i % 4],
              i % 3 === 0 ? "#fdf6e0" : "#f3e6c8");
  });
  // Square station clock and a cuckoo clock between them.
  rrect(ctx, 446, 96, 58, 58, 7, "#7a5230");
  clockFace(ctx, 475, 125, 24, 390, "#5a4326");
  // cuckoo house (Difference: the bird pops out — or stays in)
  ctx.fillStyle = "#6e4a2a";
  ctx.beginPath(); ctx.moveTo(140, 238); ctx.lineTo(172, 206); ctx.lineTo(204, 238); ctx.closePath(); ctx.fill();
  rrect(ctx, 148, 236, 48, 56, 4, "#7a5230");
  rrect(ctx, 162, 244, 20, 22, 8, "#2c1e10");
  if (!changed("cuckoo")) {
    songbird(ctx, 172, 250, 0.78, "#d98a3a", "#fdf0d0", 1);
    rect(ctx, 160, 264, 24, 4, "#5a3d22");
  }
  clockFace(ctx, 172, 282, 11, 360, "#5a4326");
  for (const wx of [158, 186]) {
    line(ctx, wx, 292, wx, 322, "rgba(220,200,160,.7)", 1.6);
    ellipse(ctx, wx, 330, 6, 9, "#8a6a3a");
    for (let i = 0; i < 3; i++) line(ctx, wx - 4, 324 + i * 5, wx + 4, 324 + i * 5, "rgba(60,40,18,.6)", 1.4);
  }

  // Framed gear diagram on the wall.
  rrect(ctx, 454, 168, 84, 92, 5, "#5a4326");
  rrect(ctx, 460, 174, 72, 80, 3, "#e8dcbc");
  gear(ctx, 486, 202, 17, 10, "#8a6a3a", 0.3);
  gear(ctx, 514, 226, 12, 8, "#a8843e", 0.9);
  gear(ctx, 476, 234, 9, 8, "#7a5a2c", 0.1);
  lettering(ctx, "No. 4 ESCAPEMENT", 496, 249, 8, "#5a4326");

  // Shelf of alarm clocks and parts jars. (Difference: one alarm clock gone.)
  rect(ctx, 214, 238, 196, 8, "#5a3d22");
  rect(ctx, 214, 238, 196, 3, "#7a5230");
  const alarms = [238, 282, 326, 370];
  alarms.forEach((ax, i) => {
    if (i === 1 && changed("alarm")) return;
    const colour = ["#c2452d", "#3a6ea5", "#3d7d44", "#e8a51c"][i];
    for (const dir of [-1, 1]) {
      line(ctx, ax + dir * 8, 208, ax + dir * 15, 196, "#8a8f96", 2.6);
      ellipse(ctx, ax + dir * 17, 194, 8, 5.5, colour, dir * 0.6);
      line(ctx, ax + dir * 9, 232, ax + dir * 14, 240, "#5a5a5a", 2.6);
    }
    clockFace(ctx, ax, 218, 17, 420 + i * 47, colour);
  });
  for (let i = 0; i < 3; i++) {
    const jx = 388 + i * 0; // single jar of screws at the shelf end
    if (i > 0) break;
    rrect(ctx, jx - 10, 210, 20, 28, 4, "rgba(220,235,230,.4)");
    speckle(ctx, rng, jx - 8, 222, 16, 14, 22, ["#c9962e", "#8a8f96", "#5a5a5a"], 1.4);
    rect(ctx, jx - 11, 204, 22, 7, "#8a5f1d");
  }

  // The workbench: vice, gears, tools, an opened movement.
  shadow(ctx, 330, 408, 235, 9, 0.35);
  rect(ctx, 150, 318, 392, 14, "#7a5230");
  rect(ctx, 150, 318, 392, 5, "#96683c");
  for (const lx of [166, 506]) rect(ctx, lx, 332, 14, 72, "#5a3d22");
  rect(ctx, 166, 372, 354, 9, "#5a3d22");
  for (let i = 0; i < 3; i++) { // drawers with brass pulls
    rrect(ctx, 196 + i * 108, 338, 92, 28, 4, "#66432a");
    ellipse(ctx, 242 + i * 108, 352, 11, 4, "#c9962e");
  }
  // green baize mat with the movement being repaired
  rrect(ctx, 238, 288, 150, 32, 6, "#2f5a3e");
  gear(ctx, 272, 304, 17, 12, "#c9962e", t * 0.15);
  gear(ctx, 306, 300, 12, 10, "#a8843e", -t * 0.22);
  // Difference: the small steel gear beside them is taken away.
  if (!changed("gear")) gear(ctx, 340, 308, 10, 9, "#9aa4ac", 0.6);
  disc(ctx, 366, 296, 4, "#c2452d"); // ruby jewel bearing
  for (let i = 0; i < 7; i++) disc(ctx, 250 + rng() * 126, 292 + rng() * 24, 1.8, "#d8c690");
  // tweezers and a loupe
  line(ctx, 252, 316, 286, 310, "#b9c0c4", 2.6);
  line(ctx, 252, 319, 286, 313, "#9aa4ac", 2.6);
  ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(404, 302, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(200,228,235,.35)";
  ctx.beginPath(); ctx.arc(404, 302, 12, 0, Math.PI * 2); ctx.fill();
  line(ctx, 413, 312, 428, 320, "#5a4326", 4.4);
  // screwdrivers in a block. (Difference: one handle changes colour.)
  rrect(ctx, 168, 298, 52, 22, 4, "#5a3d22");
  [178, 194, 210].forEach((tx, i) => {
    const handle = i === 1 && changed("screwdriver") ? "#3a6ea5" : ["#c2452d", "#e8a51c", "#3d7d44"][i];
    rect(ctx, tx - 2, 262, 4, 22, "#b9c0c4");
    rrect(ctx, tx - 5, 282, 10, 20, 4, handle);
  });
  // oil can and a mug gone cold
  ctx.fillStyle = "#8a5f1d";
  ctx.beginPath(); ctx.moveTo(446, 320); ctx.lineTo(452, 296); ctx.lineTo(466, 296); ctx.lineTo(472, 320); ctx.closePath(); ctx.fill();
  line(ctx, 459, 296, 470, 278, "#8a5f1d", 3);
  disc(ctx, 459, 294, 4, "#c9962e");
  rrect(ctx, 482, 300, 19, 18, 4, "#7a4a6e");
  ellipse(ctx, 491, 301, 8.5, 2.4, "#3a2a1a");

  // Anglepoise lamp at the bench end. (Difference: switched off.)
  const lampLit = !changed("lamp");
  rect(ctx, 516, 314, 30, 7, "#2c3a34");
  line(ctx, 531, 314, 516, 274, "#2c3a34", 5);
  line(ctx, 516, 274, 486, 256, "#2c3a34", 5);
  disc(ctx, 516, 274, 6, "#c9962e");
  if (lampLit) {
    glow(ctx, 474, 268, 92, "rgba(255,205,110,.95)", 0.75);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = "#ffd97a";
    ctx.beginPath(); ctx.moveTo(464, 258); ctx.lineTo(494, 248); ctx.lineTo(530, 320); ctx.lineTo(420, 320); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.save(); ctx.translate(478, 260); ctx.rotate(0.65);
  ctx.fillStyle = "#2f6b3a";
  ctx.beginPath(); ctx.moveTo(-19, 10); ctx.quadraticCurveTo(0, -22, 19, 10); ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 10, 19, 5, lampLit ? "#ffd97a" : "#6e7a6a");
  ctx.restore();

  // a worn rug under the bench
  ellipse(ctx, 330, 406, 190, 13, "#5a3a44");
  ellipse(ctx, 330, 404, 168, 10.5, "#6e4652");
  ellipse(ctx, 330, 402, 140, 8, "#7d5260");

  // Pocket watches hanging from hooks under the shelf.
  for (const [wx, drop] of [[238, 30], [282, 44], [326, 26]]) {
    line(ctx, wx, 246, wx, 246 + drop, "rgba(216,190,140,.75)", 1.6);
    disc(ctx, wx, 258 + drop, 12, "#c9962e");
    clockFace(ctx, wx, 258 + drop, 9.5, 660 - drop * 3, "#8a5f1d");
    disc(ctx, wx, 244 + drop, 3.4, "#c9962e");
  }
  // a cat asleep on the warm bench end — no, the clockmaker keeps a plant
  pot(ctx, 140, 356, 40, 34, "#33523a");
  for (let i = 0; i < 7; i++) leaf(ctx, 140, 358, 26 + rng() * 14, -Math.PI / 2 + (rng() - 0.5) * 1.6, "#3d7d44");
}
const CLOCK_DIFFS = new Set(["pendulum", "wallclock", "cuckoo", "alarm", "gear", "screwdriver", "lamp"]);

/* ============================= 4 · THE PLATFORM ============================= */

function paintPlatform(ctx, twin, t) {
  const changed = (id) => twin && PLATFORM_DIFFS.has(id);
  const rng = makeRng(4711);

  // Dusk sky, low sun, far hills.
  wash(ctx, 0, 0, W, H, [[0, "#4a5a8a"], [0.42, "#b5766e"], [0.66, "#e8a56a"], [1, "#8a6a52"]]);
  glow(ctx, 96, 196, 120, "rgba(255,190,110,.95)", 0.8);
  disc(ctx, 96, 198, 26, "#ffd9a0");
  for (let i = 0; i < 40; i++) { // first stars up top
    ctx.globalAlpha = 0.35 + rng() * 0.6;
    disc(ctx, rng() * W, rng() * 110, 1.1 + rng() * 1.1, "#ffffff");
  }
  ctx.globalAlpha = 1;
  for (const [cx, cy, s, col] of [[210, 66, 1, "rgba(90,70,110,.55)"], [430, 48, 1.25, "rgba(80,62,104,.5)"], [330, 112, 0.8, "rgba(200,130,110,.5)"]]) {
    ellipse(ctx, cx, cy, 58 * s, 13 * s, col);
    ellipse(ctx, cx - 34 * s, cy + 6 * s, 38 * s, 10 * s, col);
    ellipse(ctx, cx + 36 * s, cy + 5 * s, 40 * s, 11 * s, col);
  }
  ctx.fillStyle = "#5a5a72";
  ctx.beginPath(); ctx.moveTo(0, 238);
  ctx.quadraticCurveTo(140, 188, 300, 228);
  ctx.quadraticCurveTo(450, 262, 560, 222);
  ctx.lineTo(560, 300); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
  // pine silhouettes on the ridge
  for (let i = 0; i < 16; i++) {
    const px = 12 + rng() * 536, py = 226 + rng() * 26, ps = 0.7 + rng() * 0.8;
    ctx.fillStyle = "#3d4458";
    ctx.beginPath(); ctx.moveTo(px, py - 30 * ps); ctx.lineTo(px - 9 * ps, py); ctx.lineTo(px + 9 * ps, py); ctx.closePath(); ctx.fill();
    rect(ctx, px - 1.6, py, 3.2, 6, "#3d4458");
  }

  // Station building at left with canopy, clock and lit windows.
  rect(ctx, 18, 150, 168, 168, "#8a5a4a");
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 5; col++) {
      const bx = 22 + col * 34 + (row % 2) * 17 - 8, by = 156 + row * 16;
      if (bx > 176) continue;
      rrect(ctx, bx, by, 30, 12, 2, ["#96624e", "#7d4f3e", "#a06a52"][(row + col) % 3]);
    }
  }
  ctx.fillStyle = "#4c3a34";
  ctx.beginPath(); ctx.moveTo(6, 156); ctx.lineTo(102, 104); ctx.lineTo(198, 156); ctx.closePath(); ctx.fill();
  rect(ctx, 150, 112, 20, 34, "#7d4f3e"); // chimney
  rect(ctx, 146, 106, 28, 8, "#5a4238");
  for (let i = 0; i < 4; i++) { // chimney smoke curls
    ctx.globalAlpha = 0.5 - i * 0.09;
    disc(ctx, 162 + i * 9 + Math.sin(t * 0.8 + i) * 3, 96 - i * 15, 7 + i * 3.4, "#e8e2da");
  }
  ctx.globalAlpha = 1;
  // name board and clock. (Difference: the clock gains ten minutes.)
  rrect(ctx, 34, 162, 136, 26, 5, "#2e3a34");
  lettering(ctx, "ELMWOOD", 102, 176, 19, "#f7ead0");
  clockFace(ctx, 102, 218, 24, changed("stationclock") ? 655 : 645, "#2e3a34");
  for (const wx of [44, 140]) {
    rrect(ctx, wx, 206, 34, 52, 4, "#ffd97a");
    glow(ctx, wx + 17, 232, 40, "rgba(255,205,110,.9)", 0.5);
    line(ctx, wx + 17, 206, wx + 17, 258, "#5a4238", 3.4);
    line(ctx, wx, 232, wx + 34, 232, "#5a4238", 3.4);
    ctx.strokeStyle = "#5a4238"; ctx.lineWidth = 4; ctx.strokeRect(wx, 206, 34, 52);
  }
  rrect(ctx, 86, 262, 34, 56, 4, "#33523a"); // door
  disc(ctx, 112, 292, 3, "#c9962e");
  rect(ctx, 92, 270, 22, 20, "#ffd97a");
  // canopy over the platform
  ctx.fillStyle = "#33523a";
  ctx.beginPath(); ctx.moveTo(186, 196); ctx.lineTo(330, 214); ctx.lineTo(330, 226); ctx.lineTo(186, 210); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 8; i++) { // scalloped valance
    const vx = 196 + i * 18;
    ctx.beginPath(); ctx.arc(vx, 222 + i * 1.6, 9, 0, Math.PI); ctx.fill();
  }
  line(ctx, 322, 226, 322, 318, "#2c4630", 5);

  // Hanging sign under the canopy. (Difference: platform 2 becomes 3.)
  line(ctx, 238, 216, 238, 232, "#2c2418", 2.4);
  line(ctx, 288, 220, 288, 234, "#2c2418", 2.4);
  rrect(ctx, 210, 232, 106, 30, 6, "#fdf6e0");
  ctx.strokeStyle = "#2e3a34"; ctx.lineWidth = 2.6; ctx.strokeRect(210, 232, 106, 30);
  lettering(ctx, changed("sign") ? "PLATFORM 3" : "PLATFORM 2", 263, 248, 13.5, "#2e3a34");

  // The train: locomotive and one carriage, warm windows.
  // carriage
  shadow(ctx, 452, 344, 118, 9, 0.35);
  rrect(ctx, 356, 184, 196, 118, 12, "#6e3a34");
  rrect(ctx, 356, 184, 196, 26, 12, "#7d443c");
  rect(ctx, 348, 170, 212, 18, "#3d2c28");
  rect(ctx, 356, 276, 196, 10, "#c9962e");
  for (let i = 0; i < 4; i++) {
    const wx = 372 + i * 46;
    rrect(ctx, wx, 220, 34, 44, 6, "#ffd97a");
    glow(ctx, wx + 17, 242, 34, "rgba(255,205,110,.9)", 0.45);
    ctx.strokeStyle = "#4c2c26"; ctx.lineWidth = 3.4; ctx.strokeRect(wx, 220, 34, 44);
  }
  // a passenger reading in the third window. (Difference: seat empty.)
  if (!changed("passenger")) {
    disc(ctx, 481, 238, 9, "#4c3428");
    ellipse(ctx, 481, 258, 12, 9, "#33523a");
    ctx.fillStyle = "#fdf6e0";
    ctx.beginPath(); ctx.moveTo(470, 250); ctx.lineTo(481, 246); ctx.lineTo(481, 260); ctx.lineTo(470, 262); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(492, 250); ctx.lineTo(481, 246); ctx.lineTo(481, 260); ctx.lineTo(492, 262); ctx.closePath(); ctx.fill();
  }
  for (const wx of [392, 452, 516]) {
    disc(ctx, wx, 318, 20, "#2c2422");
    disc(ctx, wx, 318, 12.5, "#4c423c");
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, wx, 318, wx + Math.cos(a) * 17, 318 + Math.sin(a) * 17, "#6e625a", 3);
    }
    disc(ctx, wx, 318, 4.5, "#c9962e");
  }
  // locomotive front peeking at the right edge
  rrect(ctx, 520, 214, 52, 88, 10, "#2e3a34");
  disc(ctx, 546, 240, 13, "#ffd97a");
  glow(ctx, 546, 240, 44, "rgba(255,220,140,.95)", 0.7);
  rect(ctx, 528, 184, 16, 34, "#2c2422"); // funnel
  // steam drifting from the funnel. (Difference: an extra great puff.)
  const puffs = changed("steam") ? 7 : 4;
  for (let i = 0; i < puffs; i++) {
    const u = i / puffs;
    ctx.globalAlpha = 0.62 - u * 0.38;
    disc(ctx, 536 - u * 44 + Math.sin(t * 0.7 + i * 1.7) * 3, 172 - u * 52, 9 + u * 15, "#f2ece2");
    disc(ctx, 530 - u * 44, 176 - u * 52, 6 + u * 10, "#e6ded2");
  }
  ctx.globalAlpha = 1;

  // Platform surface, edge line, tracks in the foreground.
  wash(ctx, 0, 318, W, 44, [[0, "#9a8a76"], [1, "#7d6e5a"]]);
  speckle(ctx, rng, 0, 320, W, 40, 150, ["#8a7a64", "#b0a088", "#6e5f4c"], 2);
  rect(ctx, 0, 350, W, 7, "#e8e2d2");
  for (let x = 6; x < W; x += 36) rect(ctx, x, 350, 18, 7, "#c2452d");
  wash(ctx, 0, 362, W, H - 362, [[0, "#5a4a3a"], [1, "#42342a"]]);
  for (let i = 0; i < 12; i++) { // sleepers
    const sxp = i * 50 - 14;
    ctx.fillStyle = "#4c3826";
    ctx.beginPath(); ctx.moveTo(sxp, 420); ctx.lineTo(sxp + 26, 420); ctx.lineTo(sxp + 20, 368); ctx.lineTo(sxp + 2, 368); ctx.closePath(); ctx.fill();
  }
  line(ctx, 0, 374, W, 374, "#b9c0c4", 4);
  line(ctx, 0, 404, W, 404, "#9aa4ac", 5);
  speckle(ctx, rng, 0, 364, W, 52, 170, ["#6e5a44", "#8a7a64", "#33281e"], 2.4);

  // Bench with a forgotten newspaper, suitcases waiting beside it.
  shadow(ctx, 128, 340, 78, 7, 0.3);
  for (const bx of [66, 182]) { rect(ctx, bx, 308, 8, 30, "#2c3a34"); }
  for (let i = 0; i < 3; i++) rect(ctx, 56, 282 + i * 11, 140, 7, "#7a5230");
  rect(ctx, 56, 306, 140, 8, "#96683c");
  ctx.save(); ctx.translate(150, 303); ctx.rotate(-0.08);
  rect(ctx, -20, -4, 40, 7, "#f2ece2");
  for (let i = 0; i < 3; i++) rect(ctx, -17, -2 + i * 2.4, 34, 1.2, "#9a948a");
  ctx.restore();
  // suitcases (Difference: the big one is repainted green)
  const caseColour = changed("suitcase") ? "#3d7d44" : "#c2452d";
  shadow(ctx, 248, 344, 46, 6, 0.3);
  rrect(ctx, 216, 300, 64, 42, 8, caseColour);
  rect(ctx, 216, 316, 64, 6, shade(caseColour, -34));
  rect(ctx, 232, 300, 7, 42, shade(caseColour, -22));
  rect(ctx, 258, 300, 7, 42, shade(caseColour, -22));
  ctx.strokeStyle = "#4c3428"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(248, 300, 11, Math.PI, 0); ctx.stroke();
  rrect(ctx, 226, 268, 46, 32, 7, "#b5762e");
  rect(ctx, 226, 281, 46, 5, "#8a5a22");
  disc(ctx, 240, 276, 5, "#f7ead0"); disc(ctx, 258, 290, 5, "#e88bb0");

  // Lamp post at the platform end. (Difference: unlit tonight.)
  const lampLit = !changed("platformlamp");
  rect(ctx, 330, 240, 6, 102, "#2c3a34");
  ellipse(ctx, 333, 344, 13, 5, "#2c3a34");
  ctx.strokeStyle = "#2c3a34"; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(333, 242); ctx.quadraticCurveTo(333, 222, 352, 220); ctx.stroke();
  if (lampLit) glow(ctx, 356, 234, 58, "rgba(255,205,110,.95)", 0.8);
  ctx.fillStyle = "#2c3a34";
  ctx.beginPath(); ctx.moveTo(342, 224); ctx.lineTo(370, 224); ctx.lineTo(356, 210); ctx.closePath(); ctx.fill();
  rrect(ctx, 346, 224, 20, 22, 4, lampLit ? "#ffd97a" : "#7d8478");
  if (lampLit) disc(ctx, 356, 235, 5.5, "#fff3c4");

  // Milk churns and crates near the building.
  for (const [cx, s] of [[206, 1], [228, 0.85]]) {
    shadow(ctx, cx, 342, 15 * s, 4, 0.3);
    ctx.fillStyle = "#b9c0c4";
    ctx.beginPath(); ctx.moveTo(cx - 12 * s, 342); ctx.lineTo(cx - 9 * s, 308 * s + 342 - 342 + 34 * (1 - s) + 0);
    ctx.lineTo(cx + 9 * s, 342 - 34 * s); ctx.lineTo(cx + 12 * s, 342); ctx.closePath(); ctx.fill();
    ellipse(ctx, cx, 342 - 34 * s, 10 * s, 3.6 * s, "#9aa4ac");
    rect(ctx, cx - 11 * s, 330, 22 * s, 4, "#8a949c");
  }
  rrect(ctx, 24, 306, 40, 36, 3, "#a8763e");
  line(ctx, 24, 306, 64, 342, "#7a5230", 3.4); line(ctx, 64, 306, 24, 342, "#7a5230", 3.4);

  // Pigeons pecking along the platform edge. (Difference: one fewer.)
  const pigeon = (x, y, s, peck) => {
    shadow(ctx, x, y + 3, 15 * s, 4, 0.28);
    ellipse(ctx, x, y - 8 * s, 15 * s, 10 * s, "#8a93a4", -0.2);
    ellipse(ctx, x + 3 * s, y - 9 * s, 10 * s, 7 * s, "#a4adbc", -0.2);
    ctx.fillStyle = "#6e7a8c";
    ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 10 * s); ctx.lineTo(x - 26 * s, y - 3 * s); ctx.lineTo(x - 12 * s, y - 2 * s); ctx.closePath(); ctx.fill();
    const hx = x + 14 * s, hy = y - (peck ? 8 : 17) * s;
    disc(ctx, hx, hy, 6 * s, "#5a7a8a");
    disc(ctx, hx + 2 * s, hy - 1.6 * s, 1.4 * s, "#1d1d1d");
    ctx.fillStyle = "#e09a2b";
    ctx.beginPath(); ctx.moveTo(hx + 5 * s, hy); ctx.lineTo(hx + 11 * s, hy + 2 * s); ctx.lineTo(hx + 5 * s, hy + 3 * s); ctx.closePath(); ctx.fill();
    line(ctx, x - 2 * s, y, x - 2 * s, y + 4 * s, "#c96a6a", 1.8);
    line(ctx, x + 4 * s, y, x + 4 * s, y + 4 * s, "#c96a6a", 1.8);
  };
  const flock = [[96, 344, 1, true], [138, 350, 0.9, false], [176, 342, 1.05, false], [118, 356, 0.85, true]];
  flock.forEach(([px, py, s, peck], i) => {
    if (i === 2 && changed("pigeon")) return;
    pigeon(px, py, s, peck);
  });
  for (let i = 0; i < 14; i++) disc(ctx, 78 + rng() * 130, 344 + rng() * 12, 1.6, "#e8d9a8"); // scattered crumbs
}
const PLATFORM_DIFFS = new Set(["stationclock", "sign", "passenger", "steam", "suitcase", "platformlamp", "pigeon"]);

/* =========================== 5 · THE OBSERVATORY =========================== */

function paintObservatory(ctx, twin, t) {
  const changed = (id) => twin && OBSERVATORY_DIFFS.has(id);
  const rng = makeRng(6022);

  // Night sky deepening upward, a wash of milky way.
  wash(ctx, 0, 0, W, H, [[0, "#141c3a"], [0.5, "#24305c"], [0.78, "#3d4470"], [1, "#2c2c48"]]);
  ctx.save(); ctx.translate(300, 120); ctx.rotate(-0.5);
  for (let i = 0; i < 130; i++) {
    const mx = (rng() - 0.5) * 620, my = (rng() - 0.5) * 74;
    ctx.globalAlpha = 0.10 + rng() * 0.4;
    disc(ctx, mx, my, 0.7 + rng() * 1.7, "#dfe8ff");
  }
  ctx.restore(); ctx.globalAlpha = 1;
  for (let i = 0; i < 150; i++) {
    const sxp = rng() * W, syp = rng() * 300;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.37));
    ctx.globalAlpha = (0.35 + rng() * 0.65) * tw;
    disc(ctx, sxp, syp, 0.8 + rng() * 1.5, rng() > 0.82 ? "#ffd9a0" : "#ffffff");
    if (rng() > 0.93) { // four-point sparkle on the brightest
      line(ctx, sxp - 6, syp, sxp + 6, syp, "rgba(255,255,255,.7)", 1.2);
      line(ctx, sxp, syp - 6, sxp, syp + 6, "rgba(255,255,255,.7)", 1.2);
    }
  }
  ctx.globalAlpha = 1;

  // The moon. (Difference: crescent tonight, nearly full in the twin.)
  glow(ctx, 484, 72, 84, "rgba(240,238,210,.9)", 0.65);
  disc(ctx, 484, 72, 30, "#f2ecd4");
  for (const [mx, my, mr] of [[472, 60, 6], [494, 84, 7.5], [486, 54, 4], [466, 82, 4.6]]) {
    disc(ctx, mx, my, mr, "#ddd2b2");
  }
  if (!changed("moon")) {
    disc(ctx, 500, 62, 26, "#1c2650"); // shadow bite leaves a crescent
  }

  // Saturn low in the west. (Difference: its ring vanishes.)
  glow(ctx, 104, 92, 46, "rgba(240,205,150,.8)", 0.55);
  disc(ctx, 104, 92, 17, "#e8cf9e");
  ellipse(ctx, 104, 88, 16, 5, "#d9b87e");
  ellipse(ctx, 104, 98, 15, 4.4, "#c9a86a");
  if (!changed("saturn")) {
    ctx.strokeStyle = "#d8c690"; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.ellipse(104, 94, 32, 9, -0.22, 0.15 * Math.PI, 0.92 * Math.PI); ctx.stroke();
    ctx.strokeStyle = "rgba(216,198,144,.55)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(104, 94, 38, 11, -0.22, 0.2 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    // the near arc of the ring crosses the planet's face
    ctx.strokeStyle = "#e2d09c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(104, 94, 32, 9, -0.22, 1.05 * Math.PI, 1.95 * Math.PI); ctx.stroke();
  }

  // A little constellation picked out with guide lines.
  // (Difference: one of its stars goes out.)
  const stars = [[252, 58], [292, 84], [330, 66], [362, 102], [398, 88]];
  ctx.strokeStyle = "rgba(180,205,255,.5)"; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
  ctx.beginPath();
  stars.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
  ctx.stroke(); ctx.setLineDash([]);
  stars.forEach(([sx, sy], i) => {
    if (i === 2 && changed("constellation")) return;
    glow(ctx, sx, sy, 15, "rgba(200,220,255,.95)", 0.8);
    disc(ctx, sx, sy, 3.6, "#ffffff");
    line(ctx, sx - 8, sy, sx + 8, sy, "rgba(255,255,255,.75)", 1.3);
    line(ctx, sx, sy - 8, sx, sy + 8, "rgba(255,255,255,.75)", 1.3);
  });
  lettering(ctx, "the Kite", 330, 128, 12.5, "rgba(200,218,255,.8)", "center", "normal");

  // City skyline far below, windows lit.
  ctx.fillStyle = "#1c2140";
  let bx = -6;
  while (bx < W + 10) {
    const bw = 30 + rng() * 44, bh = 52 + rng() * 92;
    rect(ctx, bx, 336 - bh, bw, bh + 30, "#1c2140");
    if (rng() > 0.6) rect(ctx, bx + bw * 0.3, 336 - bh - 12, bw * 0.4, 12, "#1c2140");
    for (let wy = 336 - bh + 10; wy < 330; wy += 13) {
      for (let wx = bx + 6; wx < bx + bw - 6; wx += 11) {
        if (rng() > 0.52) rect(ctx, wx, wy, 5.5, 7.5, rng() > 0.25 ? "#ffd97a" : "#bcd4ff");
      }
    }
    bx += bw + 4;
  }
  // a lit church spire among the blocks
  ctx.fillStyle = "#232a4e";
  ctx.beginPath(); ctx.moveTo(150, 336); ctx.lineTo(150, 262); ctx.lineTo(168, 218); ctx.lineTo(186, 262); ctx.lineTo(186, 336); ctx.closePath(); ctx.fill();
  disc(ctx, 168, 252, 8, "#ffd97a");
  line(ctx, 168, 206, 168, 220, "#ffd97a", 2.6);
  line(ctx, 162, 212, 174, 212, "#ffd97a", 2.6);

  // Rooftop floor: tar paper, gravel, a rug under the telescope.
  wash(ctx, 0, 336, W, H - 336, [[0, "#3d3a4e"], [1, "#2c2a3c"]]);
  speckle(ctx, rng, 0, 340, W, 76, 240, ["#4c4862", "#332f44", "#5a5470"], 2);
  ellipse(ctx, 352, 392, 118, 17, "#5a3a4e");
  ellipse(ctx, 352, 390, 104, 14, "#6e465e");
  ellipse(ctx, 352, 388, 84, 11, "#7d5268");

  // Railing along the roof edge with string lights. (Difference: one bulb
  // burns rose instead of amber.)
  rect(ctx, 0, 330, W, 5, "#232138");
  for (let x = 14; x < W; x += 34) rect(ctx, x, 302, 4.4, 32, "#2c2a44");
  rect(ctx, 0, 300, W, 5, "#232138");
  ctx.strokeStyle = "rgba(20,18,36,.9)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 306);
  for (let x = 0; x <= W; x += 70) ctx.quadraticCurveTo(x + 35, 326, x + 70, 306);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const lx = 12 + u * 536;
    const ly = 312 + Math.sin(u * Math.PI * 8) * 4 + 6;
    if (i === 11 && changed("bulb")) {
      glow(ctx, lx, ly, 30, "rgba(255,130,170,.95)", 0.8);
      disc(ctx, lx, ly, 6, "#ff8fb0");
      disc(ctx, lx - 2, ly - 2, 2, "#ffd9e4");
    } else {
      bulb(ctx, lx, ly, true, 5.4);
    }
  }

  // The dome at left, slit open to the sky.
  shadow(ctx, 104, 402, 92, 10, 0.4);
  rect(ctx, 22, 300, 164, 104, "#4c4662");
  for (let i = 0; i < 5; i++) rect(ctx, 22, 318 + i * 19, 164, 3, "rgba(20,18,36,.45)");
  rrect(ctx, 84, 336, 40, 68, 6, "#332f4a");
  disc(ctx, 116, 372, 3.4, "#c9962e");
  rrect(ctx, 38, 322, 30, 38, 5, "#ffd97a");
  glow(ctx, 53, 341, 36, "rgba(255,205,110,.9)", 0.5);
  line(ctx, 53, 322, 53, 360, "#332f4a", 3);
  line(ctx, 38, 341, 68, 341, "#332f4a", 3);
  ctx.fillStyle = "#6e688c";
  ctx.beginPath(); ctx.arc(104, 302, 84, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7d76a0";
  ctx.beginPath(); ctx.arc(104, 302, 84, Math.PI, Math.PI * 1.45); ctx.lineTo(104, 302); ctx.closePath(); ctx.fill();
  for (let i = 1; i < 6; i++) { // dome ribs
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.strokeStyle = "rgba(35,33,56,.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(104, 302);
    ctx.lineTo(104 + Math.cos(a) * 84, 302 + Math.sin(a) * 84); ctx.stroke();
  }
  // the open slit, dark inside with a hint of the great telescope
  ctx.fillStyle = "#141830";
  ctx.beginPath();
  ctx.moveTo(126, 302); ctx.lineTo(140, 224); ctx.quadraticCurveTo(152, 214, 162, 226);
  ctx.lineTo(172, 302); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(150, 292); ctx.rotate(-0.62);
  rrect(ctx, -9, -74, 18, 78, 7, "#8a93a4");
  rrect(ctx, -11, -80, 22, 12, 5, "#c9962e");
  ctx.restore();
  rect(ctx, 14, 296, 180, 10, "#332f4a");

  // The brass telescope on its tripod. (Difference: swung to a new target.)
  const aim = changed("telescope") ? -0.30 : -0.78;
  shadow(ctx, 352, 402, 74, 8, 0.4);
  for (const [fx, fy] of [[306, 400], [352, 404], [400, 400]]) {
    line(ctx, 352, 330, fx, fy, "#5a4326", 6);
    disc(ctx, fx, fy, 5, "#3d2c18");
  }
  disc(ctx, 352, 328, 11, "#8a5f1d");
  ctx.save(); ctx.translate(352, 322); ctx.rotate(aim);
  const tube = ctx.createLinearGradient(0, -13, 0, 13);
  tube.addColorStop(0, "#e8c97a"); tube.addColorStop(0.5, "#c9962e"); tube.addColorStop(1, "#8a5f1d");
  ctx.fillStyle = tube;
  rrect(ctx, -58, -12, 128, 24, 10, tube);
  rrect(ctx, 52, -15, 22, 30, 7, "#8a5f1d");
  ellipse(ctx, 74, 0, 5, 13, "#bcd4ff");
  ellipse(ctx, 74, 0, 2.6, 8, "#5a7ab0");
  rrect(ctx, -74, -7, 18, 14, 5, "#5a4326");
  disc(ctx, -80, 0, 5.5, "#2c2418");
  for (const rx of [-38, 4, 40]) rect(ctx, rx, -13, 6, 26, "#7a5226");
  // finder scope riding on top
  rrect(ctx, -6, -24, 52, 9, 4, "#8a5f1d");
  rect(ctx, 8, -16, 5, 6, "#5a4326"); rect(ctx, 34, -16, 5, 6, "#5a4326");
  ctx.restore();

  // Chart table with a lantern, star atlas and a thermos.
  shadow(ctx, 232, 404, 66, 7, 0.4);
  rect(ctx, 178, 348, 108, 9, "#5a4326");
  for (const lx of [188, 266]) rect(ctx, lx, 357, 8, 46, "#4c3826");
  // open atlas with a charted constellation
  ctx.fillStyle = "#f2ecd4";
  ctx.beginPath(); ctx.moveTo(196, 348); ctx.lineTo(230, 342); ctx.lineTo(230, 322); ctx.lineTo(196, 328); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(264, 348); ctx.lineTo(230, 342); ctx.lineTo(230, 322); ctx.lineTo(264, 328); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,106,160,.8)"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(204, 338); ctx.lineTo(216, 330); ctx.lineTo(228, 336); ctx.lineTo(242, 328); ctx.lineTo(254, 334); ctx.stroke();
  for (const [cx, cy] of [[204, 338], [216, 330], [228, 336], [242, 328], [254, 334]]) disc(ctx, cx, cy, 2.2, "#3d4470");
  disc(ctx, 242, 328, 6, "rgba(194,69,45,.0)");
  ctx.strokeStyle = "#c2452d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(242, 328, 6.5, 0, Math.PI * 2); ctx.stroke();
  // lantern (Difference: blown out)
  const lanternLit = !changed("lantern");
  if (lanternLit) glow(ctx, 272, 326, 54, "rgba(255,205,110,.95)", 0.8);
  rrect(ctx, 262, 312, 20, 30, 5, "#2c3a34");
  rrect(ctx, 265, 317, 14, 20, 4, lanternLit ? "#ffd97a" : "#6e7a72");
  if (lanternLit) disc(ctx, 272, 327, 4.4, "#fff3c4");
  ctx.strokeStyle = "#2c3a34"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(272, 312, 8, Math.PI, 0); ctx.stroke();
  // thermos with steam
  rrect(ctx, 186, 318, 15, 30, 5, "#c2452d");
  rect(ctx, 188, 312, 11, 8, "#8a8f96");
  ctx.strokeStyle = "rgba(240,240,245,.65)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(193, 306);
  ctx.quadraticCurveTo(188, 296, 194, 288); ctx.quadraticCurveTo(199, 281, 195, 274); ctx.stroke();

  // A potted pine and stacked crates at the right.
  pot(ctx, 462, 366, 46, 38, "#4c4662");
  for (let i = 0; i < 4; i++) {
    const py = 362 - i * 24, pw = 34 - i * 6;
    ctx.fillStyle = i % 2 ? "#2f5a3e" : "#38684a";
    ctx.beginPath(); ctx.moveTo(462, py - 30); ctx.lineTo(462 - pw, py); ctx.lineTo(462 + pw, py); ctx.closePath(); ctx.fill();
  }
  rrect(ctx, 500, 362, 48, 42, 3, "#6e5638");
  line(ctx, 500, 362, 548, 404, "#4c3826", 3.4); line(ctx, 548, 362, 500, 404, "#4c3826", 3.4);
  rrect(ctx, 508, 328, 38, 34, 3, "#7d6440");
  line(ctx, 508, 328, 546, 362, "#4c3826", 3); line(ctx, 546, 328, 508, 362, "#4c3826", 3);

  // The resident owl on the railing. (Difference: flown off hunting.)
  if (!changed("owl")) {
    const ox = 524, oy = 300;
    shadow(ctx, ox, oy + 4, 17, 4, 0.35);
    ellipse(ctx, ox, oy - 22, 16, 21, "#7a5a3a");
    ellipse(ctx, ox, oy - 16, 11, 15, "#c9a86a");
    for (let i = 0; i < 8; i++) {
      const a = rng() * Math.PI * 2;
      disc(ctx, ox + Math.cos(a) * 7, oy - 16 + Math.sin(a) * 10, 2, "#8a6a3a");
    }
    for (const dir of [-1, 1]) {
      ellipse(ctx, ox + dir * 14, oy - 24, 6, 15, "#66482c", dir * 0.18);
      ctx.fillStyle = "#66482c";
      ctx.beginPath();
      ctx.moveTo(ox + dir * 12, oy - 40); ctx.lineTo(ox + dir * 15, oy - 54); ctx.lineTo(ox + dir * 4, oy - 46);
      ctx.closePath(); ctx.fill();
    }
    disc(ctx, ox, oy - 40, 13.5, "#8a6a3a");
    disc(ctx, ox - 6, oy - 41, 6.4, "#f2e4c4");
    disc(ctx, ox + 6, oy - 41, 6.4, "#f2e4c4");
    disc(ctx, ox - 6, oy - 41, 3.4, "#e8a51c");
    disc(ctx, ox + 6, oy - 41, 3.4, "#e8a51c");
    disc(ctx, ox - 6, oy - 41, 1.8, "#1d1d1d");
    disc(ctx, ox + 6, oy - 41, 1.8, "#1d1d1d");
    ctx.fillStyle = "#c96a2c";
    ctx.beginPath(); ctx.moveTo(ox - 3, oy - 35); ctx.lineTo(ox + 3, oy - 35); ctx.lineTo(ox, oy - 30); ctx.closePath(); ctx.fill();
    for (const dir of [-1, 1]) line(ctx, ox + dir * 6, oy - 2, ox + dir * 6, oy + 3, "#c9962e", 2.6);
  }
}
const OBSERVATORY_DIFFS = new Set(["moon", "saturn", "constellation", "bulb", "telescope", "lantern", "owl"]);

/* ================================ THE ROOMS ================================ */
// Order is the order of the evening: morning glasshouse to midnight roof.
// `par` is the time a careful hunter needs; it shapes the star award.

export const ROOMS = [
  {
    id: "glasshouse", name: "The Glasshouse", sub: "morning, after watering", par: 150,
    paint: paintGlasshouse,
    diffs: [
      { id: "butterfly", x: 176, y: 168, r: 36, label: "The butterfly changed its colours" },
      { id: "can", x: 196, y: 378, r: 42, label: "The watering can was repainted teal" },
      { id: "cat", x: 356, y: 282, r: 44, label: "The bench cat slipped away" },
      { id: "oranges", x: 502, y: 222, r: 54, label: "Three oranges were picked" },
      { id: "lantern", x: 280, y: 140, r: 36, label: "The hanging lantern went out" },
      { id: "blooms", x: 268, y: 255, r: 42, label: "The showpiece blooms turned white" },
      { id: "robin", x: 452, y: 94, r: 36, label: "The robin flew off" },
    ],
  },
  {
    id: "bakery", name: "The Bakery", sub: "dawn, first loaves out", par: 165,
    paint: paintBakery,
    diffs: [
      { id: "bunting", x: 284, y: 54, r: 32, label: "A bunting flag turned violet" },
      { id: "menu", x: 260, y: 133, r: 44, label: "The rye loaf was rubbed off the menu" },
      { id: "clock", x: 372, y: 96, r: 42, label: "The clock jumped half an hour" },
      { id: "jar", x: 478, y: 202, r: 32, label: "A jar of marmalade was sold" },
      { id: "tart", x: 172, y: 308, r: 34, label: "A plum tart left its plate empty" },
      { id: "scale", x: 358, y: 276, r: 36, label: "An extra apple tips the scale" },
      { id: "oven", x: 480, y: 348, r: 50, label: "The oven fire died down" },
    ],
  },
  {
    id: "clockmaker", name: "The Clockmaker", sub: "every clock a different hour", par: 180,
    paint: paintClockmaker,
    diffs: [
      { id: "pendulum", x: 75, y: 297, r: 54, label: "The pendulum swings the other way" },
      { id: "wallclock", x: 322, y: 88, r: 42, label: "The big wall clock gained an hour" },
      { id: "cuckoo", x: 172, y: 252, r: 34, label: "The cuckoo stayed indoors" },
      { id: "alarm", x: 282, y: 212, r: 36, label: "An alarm clock was taken away" },
      { id: "gear", x: 340, y: 308, r: 30, label: "The little steel gear is missing" },
      { id: "screwdriver", x: 194, y: 286, r: 32, label: "A screwdriver handle turned blue" },
      { id: "lamp", x: 478, y: 262, r: 42, label: "The bench lamp was switched off" },
    ],
  },
  {
    id: "platform", name: "The Platform", sub: "dusk, the last train home", par: 175,
    paint: paintPlatform,
    diffs: [
      { id: "stationclock", x: 102, y: 218, r: 34, label: "The station clock gained ten minutes" },
      { id: "sign", x: 263, y: 247, r: 42, label: "Platform 2 became Platform 3" },
      { id: "passenger", x: 481, y: 242, r: 36, label: "The reading passenger got off" },
      { id: "steam", x: 512, y: 140, r: 48, label: "An extra puff of steam rose" },
      { id: "suitcase", x: 248, y: 320, r: 44, label: "The big suitcase turned green" },
      { id: "platformlamp", x: 356, y: 232, r: 36, label: "The platform lamp is unlit" },
      { id: "pigeon", x: 176, y: 336, r: 34, label: "One pigeon wandered off" },
    ],
  },
  {
    id: "observatory", name: "The Observatory", sub: "midnight on the roof", par: 190,
    paint: paintObservatory,
    diffs: [
      { id: "moon", x: 484, y: 72, r: 42, label: "The moon filled out" },
      { id: "saturn", x: 104, y: 92, r: 44, label: "Saturn lost its ring" },
      { id: "constellation", x: 330, y: 66, r: 34, label: "A star of the Kite went out" },
      { id: "bulb", x: 405, y: 316, r: 32, label: "A string bulb burns rose" },
      { id: "telescope", x: 378, y: 292, r: 52, label: "The telescope swung to a new target" },
      { id: "lantern", x: 272, y: 326, r: 34, label: "The chart lantern was blown out" },
      { id: "owl", x: 524, y: 268, r: 42, label: "The owl flew off hunting" },
    ],
  },
];
