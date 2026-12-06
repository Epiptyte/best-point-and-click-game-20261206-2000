// The Lighthouse Keeper — every brushstroke of the painted scene, drawn on
// one canvas with plain 2D shapes and gradients. Nothing is loaded from a
// file: sky, sea, lighthouse, cottage, keeper and all are painted in code,
// so the game runs from static files with no network request at all.

import { HOTSPOTS, ITEMS, PACK, PALETTE, SCENE_H, UI_Y, VIEW_H, VIEW_W } from './config.js';

const SERIF = 'Georgia, "DejaVu Serif", serif';
const SANS = 'Verdana, "DejaVu Sans", sans-serif';

// A tiny seeded random generator, so the stars and texture dots land in the
// same places on every run and every screenshot.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(7);
const STARS = Array.from({ length: 80 }, () => ({
  x: rng() * VIEW_W,
  y: rng() * 270,
  r: 0.6 + rng() * 1.4,
  p: rng() * Math.PI * 2,
}));
const TUFTS = Array.from({ length: 26 }, () => ({
  x: rng() * VIEW_W,
  y: 356 + rng() * 30,
  h: 5 + rng() * 9,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- sky ---

function paintSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 292);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 292);

  // Stars, twinkling gently.
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t / 900 + s.p));
    ctx.fillStyle = '#f5ead0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon, low over the sea on the right.
  const mg = ctx.createRadialGradient(1075, 66, 8, 1075, 66, 70);
  mg.addColorStop(0, 'rgba(245, 234, 208, 0.55)');
  mg.addColorStop(1, 'rgba(245, 234, 208, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(1000, 0, 150, 140);
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.arc(1075, 66, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 190, 160, 0.5)';
  ctx.beginPath();
  ctx.arc(1067, 60, 5, 0, Math.PI * 2);
  ctx.arc(1084, 74, 4, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds, dark mauve against the dusk.
  ctx.fillStyle = 'rgba(58, 44, 84, 0.55)';
  const drift = (t / 90) % 1400;
  for (const [bx, by, s] of [[320, 90, 1], [720, 130, 0.7], [180, 180, 0.8]]) {
    const cx = ((bx + drift) % 1400) - 60;
    ellipse(ctx, cx, by, 90 * s, 16 * s);
    ellipse(ctx, cx + 55 * s, by + 6, 60 * s, 12 * s);
    ellipse(ctx, cx - 55 * s, by + 7, 55 * s, 11 * s);
  }

  // Painted title, top left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(20, 14, 10, 0.55)';
  ctx.font = `700 26px ${SERIF}`;
  ctx.fillText('T H E   L I G H T H O U S E   K E E P E R', 26, 34);
  ctx.fillStyle = '#f2e8d0';
  ctx.fillText('T H E   L I G H T H O U S E   K E E P E R', 24, 32);
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillStyle = 'rgba(242, 232, 208, 0.75)';
  ctx.fillText('Gull Rock', 25, 54);

  // Controls, top right, quiet so they never fight the scene.
  ctx.textAlign = 'right';
  ctx.font = `11px ${SANS}`;
  ctx.fillStyle = 'rgba(242, 232, 208, 0.55)';
  ctx.fillText('Click a hotspot · Tab cycles · Enter uses · 1 / 2 picks an item · H hint · M sound', 1256, 24);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- sea ---

function paintSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 292, 0, 356);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 292, VIEW_W, 64);

  // Moonlight path shimmering on the water.
  for (let row = 0; row < 5; row += 1) {
    const y = 300 + row * 11;
    const w = 26 + row * 22;
    const a = 0.28 - row * 0.04;
    ctx.fillStyle = `rgba(245, 220, 160, ${a})`;
    const wob = Math.sin(t / 500 + row * 1.7) * 8;
    ctx.fillRect(1040 - w / 2 + wob, y, w, 3);
  }

  // Wave strokes.
  ctx.strokeStyle = 'rgba(180, 220, 235, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = 308 + row * 16;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x / 55 + row * 2 + t / 700) * 2.5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Three distant ships at anchor, tiny lights aboard.
  for (const [sx, s] of [[330, 0.8], [470, 1], [610, 0.7]]) {
    ctx.fillStyle = '#0c1626';
    ctx.beginPath();
    ctx.moveTo(sx - 26 * s, 312);
    ctx.lineTo(sx + 26 * s, 312);
    ctx.lineTo(sx + 18 * s, 320);
    ctx.lineTo(sx - 18 * s, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 2 * s, 296, 3 * s, 16);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(sx + 8 * s, 308, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// -------------------------------------------------------------- cliff ---

function paintCliff(ctx) {
  const g = ctx.createLinearGradient(0, 350, 0, SCENE_H);
  g.addColorStop(0, PALETTE.cliffTop);
  g.addColorStop(1, PALETTE.cliff);
  ctx.fillStyle = g;
  ctx.fillRect(0, 350, VIEW_W, SCENE_H - 350);

  // Rocky edge along the top of the cliff.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(0, 356);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x + 20, 350 + ((x / 40) % 2 === 0 ? 2 : 5));
    ctx.lineTo(x + 40, 356);
  }
  ctx.lineTo(VIEW_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();

  // Grass tufts.
  ctx.strokeStyle = '#5d6b35';
  ctx.lineWidth = 1.5;
  for (const tuft of TUFTS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x, tuft.y - tuft.h - 2);
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x + 3, tuft.y - tuft.h);
    ctx.stroke();
  }

  // Stone path from the lighthouse door toward the keeper.
  ctx.fillStyle = 'rgba(190, 170, 140, 0.5)';
  for (let i = 0; i < 5; i += 1) {
    ellipse(ctx, 250 + i * 46, 384 - i * 1.5, 22, 4);
  }
}

// --------------------------------------------------------- lighthouse ---

function paintLighthouse(ctx, state, t) {
  const lit = state.lampLit;
  const oiled = state.oilInLamp;

  // Warm glow spilling from the lamp room when the lamp burns.
  if (lit) {
    const glow = ctx.createRadialGradient(220, 80, 6, 220, 80, 190);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(20, 0, 400, 260);
  }

  // Tower: white with two red bands, slightly tapering.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(192, 377);
  ctx.lineTo(200, 112);
  ctx.lineTo(240, 112);
  ctx.lineTo(248, 377);
  ctx.closePath();
  ctx.fill();
  // Shading on the tower's right edge.
  ctx.fillStyle = 'rgba(120, 90, 60, 0.25)';
  ctx.beginPath();
  ctx.moveTo(232, 112);
  ctx.lineTo(240, 112);
  ctx.lineTo(248, 377);
  ctx.lineTo(236, 377);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.towerRed;
  ctx.fillRect(196, 168, 48, 34);
  ctx.fillRect(194, 268, 52, 34);
  // Small tower window.
  ctx.fillStyle = '#20242e';
  rr(ctx, 214, 222, 12, 20, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.85)';
  rr(ctx, 216, 224, 8, 16, 4);
  ctx.fill();

  // Door, warm light inside.
  ctx.fillStyle = '#2a1c10';
  rr(ctx, 206, 322, 28, 55, 8);
  ctx.fill();
  ctx.fillStyle = '#ffcf7a';
  rr(ctx, 210, 326, 20, 47, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 326);
  ctx.lineTo(220, 373);
  ctx.stroke();

  // Gallery railing under the lamp room.
  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(180, 106, 80, 8);
  ctx.fillStyle = '#1c1f26';
  for (let x = 184; x <= 252; x += 8) ctx.fillRect(x, 96, 3, 12);

  // Lamp room: glass panes in a dark frame, roof cone above.
  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(178, 48, 84, 50);
  const glass = lit ? '#ffe9ad' : oiled ? '#7a6a4a' : PALETTE.lampDark;
  ctx.fillStyle = glass;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(184 + i * 26, 54, 20, 38);
  ctx.strokeStyle = '#1c1f26';
  ctx.lineWidth = 3;
  ctx.strokeRect(178, 48, 84, 50);
  // Roof cone + finial.
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(172, 50);
  ctx.lineTo(220, 26);
  ctx.lineTo(268, 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(220, 24, 4, 0, Math.PI * 2);
  ctx.fill();

  // The lamp's beam, sweeping slowly once lit.
  if (lit) {
    const sweep = Math.sin(t / 1600) * 0.55;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(220, 78);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 222, 140, 0.62)');
    beam.addColorStop(1, 'rgba(255, 222, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(560, -62);
    ctx.lineTo(560, 62);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------------ cottage ---

function paintCottage(ctx, t) {
  // Stone walls.
  ctx.fillStyle = '#8a7a66';
  ctx.fillRect(985, 282, 190, 95);
  ctx.fillStyle = 'rgba(60, 45, 30, 0.35)';
  for (let i = 0; i < 24; i += 1) {
    const sx = 990 + ((i * 67) % 180);
    const sy = 288 + ((i * 41) % 82);
    ctx.fillRect(sx, sy, 14, 4);
  }
  // Roof.
  ctx.fillStyle = '#7a2e22';
  ctx.beginPath();
  ctx.moveTo(972, 284);
  ctx.lineTo(1080, 232);
  ctx.lineTo(1188, 284);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(972, 284);
  ctx.lineTo(1080, 232);
  ctx.lineTo(1092, 238);
  ctx.lineTo(990, 284);
  ctx.closePath();
  ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#6e5a48';
  ctx.fillRect(1132, 214, 18, 52);
  for (let i = 0; i < 3; i += 1) {
    const rise = ((t / 45 + i * 22) % 66);
    const sy = 208 - rise;
    const sx = 1141 + rise * 0.35;
    ctx.globalAlpha = Math.max(0, 0.5 - rise / 140);
    ctx.fillStyle = '#cfc4b4';
    ellipse(ctx, sx, sy, 9 + rise * 0.12, 6 + rise * 0.08);
  }
  ctx.globalAlpha = 1;
  // Warm window.
  ctx.fillStyle = '#2a1c10';
  rr(ctx, 1022, 306, 46, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#ffcf7a';
  rr(ctx, 1026, 310, 38, 32, 3);
  ctx.fill();
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1045, 310);
  ctx.lineTo(1045, 342);
  ctx.moveTo(1026, 326);
  ctx.lineTo(1064, 326);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#3c2716';
  rr(ctx, 1108, 322, 30, 55, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1132, 350, 3, 0, Math.PI * 2);
  ctx.fill();
}

// --------------------------------------------------------------- boat ---

function paintBoat(ctx) {
  // A wooden rowboat beached at the water's edge, oars shipped.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(640, 350);
  ctx.lineTo(768, 350);
  ctx.lineTo(748, 376);
  ctx.lineTo(662, 376);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5c30';
  ctx.fillRect(648, 348, 112, 6);
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(676, 354, 56, 5);
  ctx.fillRect(700, 354, 5, 18);
  // Oars crossed over the gunwale.
  ctx.strokeStyle = '#a07a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(660, 344);
  ctx.lineTo(740, 322);
  ctx.moveTo(748, 344);
  ctx.lineTo(676, 320);
  ctx.stroke();
}

// -------------------------------------------------------------- chest ---

function paintChest(ctx, state) {
  const { x, y } = { x: 512, y: 334 };
  // Body.
  ctx.fillStyle = '#5a3d24';
  rr(ctx, x, y + 16, 96, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#6e4c2c';
  rr(ctx, x, y + 16, 96, 10, 4);
  ctx.fill();
  // Brass bands.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 10, y + 16, 6, 32);
  ctx.fillRect(x + 80, y + 16, 6, 32);
  if (state.chestOpen) {
    // Lid thrown open, leaning back.
    ctx.fillStyle = '#4a3018';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 16);
    ctx.lineTo(x - 14, y - 6);
    ctx.lineTo(x + 10, y - 12);
    ctx.lineTo(x + 22, y + 16);
    ctx.closePath();
    ctx.fill();
    // The matches glow faintly inside the open chest.
    ctx.fillStyle = 'rgba(255, 217, 138, 0.5)';
    ellipse(ctx, x + 48, y + 18, 22, 5);
  } else {
    // Closed lid with the anchor keyhole.
    ctx.fillStyle = '#6e4c2c';
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.quadraticCurveTo(x + 48, y - 12, x + 96, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 48, y + 20, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 46, y + 20, 4, 9);
  }
}

// ---------------------------------------------------------- telescope ---

function paintTelescope(ctx) {
  // Tripod legs.
  ctx.strokeStyle = '#3c2716';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(860, 318);
  ctx.lineTo(832, 380);
  ctx.moveTo(860, 318);
  ctx.lineTo(888, 380);
  ctx.moveTo(860, 318);
  ctx.lineTo(860, 380);
  ctx.stroke();
  // Brass tube, tilted up toward the sea.
  ctx.save();
  ctx.translate(860, 312);
  ctx.rotate(-0.42);
  const g = ctx.createLinearGradient(0, -9, 0, 9);
  g.addColorStop(0, '#e8c268');
  g.addColorStop(0.5, PALETTE.brass);
  g.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = g;
  rr(ctx, -52, -9, 104, 18, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-56, -11, 8, 22);
  ctx.fillRect(44, -11, 8, 22);
  // Glass glint at the wide end.
  ctx.fillStyle = 'rgba(200, 230, 255, 0.75)';
  ellipse(ctx, -54, 0, 3, 6);
  ctx.restore();
}

// ------------------------------------------------------------- keeper ---

function paintKeeper(ctx, t) {
  const sway = Math.sin(t / 1200) * 1.5;
  const cx = 448 + sway;
  // Boots.
  ctx.fillStyle = '#1c1a18';
  rr(ctx, cx - 16, 368, 13, 9, 3);
  ctx.fill();
  rr(ctx, cx + 4, 368, 13, 9, 3);
  ctx.fill();
  // Navy coat.
  ctx.fillStyle = '#22344f';
  ctx.beginPath();
  ctx.moveTo(cx - 20, 308);
  ctx.lineTo(cx + 20, 308);
  ctx.lineTo(cx + 26, 370);
  ctx.lineTo(cx - 26, 370);
  ctx.closePath();
  ctx.fill();
  // Coat collar and brass buttons.
  ctx.fillStyle = '#16233a';
  ctx.beginPath();
  ctx.moveTo(cx - 12, 308);
  ctx.lineTo(cx, 322);
  ctx.lineTo(cx + 12, 308);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (const by of [330, 344, 358]) {
    ctx.beginPath();
    ctx.arc(cx, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Left arm resting, right arm holding the lantern out.
  ctx.strokeStyle = '#22344f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 18, 316);
  ctx.lineTo(cx - 24, 348);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 18, 316);
  ctx.lineTo(cx + 38, 330);
  ctx.stroke();
  // Head: face, white beard, cap.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(cx, 288, 15, 0, Math.PI * 2);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#f0ead8';
  ctx.beginPath();
  ctx.moveTo(cx - 13, 290);
  ctx.quadraticCurveTo(cx - 12, 312, cx, 314);
  ctx.quadraticCurveTo(cx + 12, 312, cx + 13, 290);
  ctx.quadraticCurveTo(cx, 298, cx - 13, 290);
  ctx.closePath();
  ctx.fill();
  // Eyes and nose.
  ctx.fillStyle = '#1a1410';
  ctx.beginPath();
  ctx.arc(cx - 5, 286, 1.8, 0, Math.PI * 2);
  ctx.arc(cx + 5, 286, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f5f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, 288);
  ctx.lineTo(cx + 2, 293);
  ctx.stroke();
  // Keeper's cap.
  ctx.fillStyle = '#16233a';
  ctx.beginPath();
  ctx.arc(cx, 278, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 15, 276, 30, 4);
  ctx.fillStyle = '#16233a';
  ctx.beginPath();
  ctx.moveTo(cx - 15, 280);
  ctx.lineTo(cx + 15, 280);
  ctx.lineTo(cx + 19, 284);
  ctx.lineTo(cx - 19, 284);
  ctx.closePath();
  ctx.fill();

  // The hand lantern, glowing warm.
  const flick = 0.75 + Math.sin(t / 300) * 0.1 + Math.sin(t / 97) * 0.05;
  const lg = ctx.createRadialGradient(cx + 46, 340, 2, cx + 46, 340, 26);
  lg.addColorStop(0, `rgba(255, 205, 110, ${0.5 * flick})`);
  lg.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(cx + 18, 312, 56, 56);
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 38, 330);
  ctx.lineTo(cx + 46, 332);
  ctx.stroke();
  ctx.fillStyle = '#2a1c10';
  rr(ctx, cx + 40, 332, 12, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, cx + 42, 336, 8, 10, 2);
  ctx.fill();
}

// ------------------------------------------------------------ hotspots ---

function paintHotspots(ctx, state, t) {
  for (const spot of HOTSPOTS) {
    const active = state.hovered === spot.id || HOTSPOTS[state.focused].id === spot.id;
    const pulse = 0.45 + 0.35 * Math.sin(t / 350);
    ctx.save();
    ctx.strokeStyle = active ? `rgba(232, 180, 92, ${0.65 + pulse * 0.35})` : 'rgba(232, 180, 92, 0.4)';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -t / 40;
    rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
    ctx.stroke();
    ctx.restore();

    // Label chip: above the hotspot by default, or to its right where the
    // sky is empty (the lamp, whose label would cover the painted title).
    ctx.font = `700 12px ${SANS}`;
    const labelW = ctx.measureText(spot.label).width + 18;
    let lx;
    let ly;
    if (spot.labelSide === 'right') {
      lx = spot.x + spot.w + 10;
      ly = spot.y + spot.h / 2 - 10;
    } else {
      lx = Math.max(8, Math.min(VIEW_W - labelW - 8, spot.x + spot.w / 2 - labelW / 2));
      ly = Math.max(30, spot.y - 26);
    }
    ctx.fillStyle = 'rgba(20, 14, 10, 0.82)';
    rr(ctx, lx, ly, labelW, 20, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 180, 92, 0.7)';
    ctx.lineWidth = 1;
    rr(ctx, lx, ly, labelW, 20, 10);
    ctx.stroke();
    ctx.fillStyle = '#f2e8d0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, lx + labelW / 2, ly + 11);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

// ---------------------------------------------------------- item icons ---

function paintItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'brass-key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.16, 0, Math.PI * 2);
    ctx.moveTo(-s * 0.02, 0);
    ctx.lineTo(s * 0.34, 0);
    ctx.moveTo(s * 0.24, 0);
    ctx.lineTo(s * 0.24, s * 0.12);
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.34, s * 0.12);
    ctx.stroke();
  } else if (id === 'lamp-oil' || id === 'empty-flask') {
    ctx.fillStyle = id === 'lamp-oil' ? '#c98f2e' : 'rgba(200, 190, 170, 0.25)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.28);
    ctx.lineTo(s * 0.08, -s * 0.28);
    ctx.lineTo(s * 0.14, -s * 0.1);
    ctx.lineTo(s * 0.2, s * 0.22);
    ctx.quadraticCurveTo(0, s * 0.34, -s * 0.2, s * 0.22);
    ctx.lineTo(-s * 0.14, -s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c2716';
    ctx.fillRect(-s * 0.1, -s * 0.38, s * 0.2, s * 0.12);
    if (id === 'lamp-oil') {
      ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
      ellipse(ctx, -s * 0.06, s * 0.08, s * 0.05, s * 0.09);
    }
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a2f24';
    rr(ctx, -s * 0.26, -s * 0.16, s * 0.52, s * 0.34, 3);
    ctx.fill();
    ctx.fillStyle = '#f2e8d0';
    ctx.font = `700 ${Math.round(s * 0.16)}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MATCHES', 0, s * 0.01);
    ctx.strokeStyle = '#e8c268';
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.26);
    ctx.lineTo(s * 0.2, -s * 0.26);
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ UI ---

function paintUI(ctx, state) {
  // Panel.
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.fillRect(0, UI_Y, VIEW_W, VIEW_H - UI_Y);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, UI_Y, VIEW_W, 2);

  // Dialogue: speaker name, then the line, wrapped to two lines.
  ctx.fillStyle = PALETTE.dialogueName;
  ctx.font = `700 13px ${SANS}`;
  ctx.fillText('B R A M', 28, UI_Y + 22);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 19px ${SERIF}`;
  const lines = wrapText(ctx, `\u201C${state.dialogue.text}\u201D`, 810);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 28, UI_Y + 48 + i * 24);
  });

  // Pack strip: two slots, then the selected object's blurb.
  ctx.fillStyle = PALETTE.dialogueName;
  ctx.font = `700 12px ${SANS}`;
  ctx.fillText('P A C K', PACK.x, UI_Y + 16);
  let shown = null;
  for (let i = 0; i < 2; i += 1) {
    const sx = PACK.x + i * (PACK.w + PACK.gap);
    const sy = PACK.y;
    const item = ITEMS[state.pack[i]];
    const selected = state.selected === i;
    const hovered = state.hovered === `pack-${i}`;
    ctx.fillStyle = selected ? '#3a2c17' : '#171008';
    rr(ctx, sx, sy, PACK.w, PACK.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8b45c' : hovered ? '#c9a24a' : '#6b4f2a';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, sx, sy, PACK.w, PACK.h, 8);
    ctx.stroke();
    if (item) {
      paintItemIcon(ctx, state.pack[i], sx + PACK.w / 2, sy + 26, 34);
      ctx.fillStyle = '#f2e8d0';
      ctx.font = `10px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.name, sx + PACK.w / 2, sy + PACK.h - 6);
      ctx.textAlign = 'left';
    }
    if (selected) shown = item;
  }
  if (!shown && state.hovered && state.hovered.startsWith('pack-')) {
    shown = ITEMS[state.pack[Number(state.hovered.slice(5))]];
  }
  ctx.fillStyle = 'rgba(242, 232, 208, 0.8)';
  ctx.font = `italic 13px ${SERIF}`;
  const blurb = shown
    ? shown.blurb
    : 'Click an object to pick it up, then click a hotspot to use it.';
  wrapText(ctx, blurb, 220).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, PACK.x + 2 * PACK.w + 2 * PACK.gap + 6, UI_Y + 44 + i * 18);
  });
}

// ------------------------------------------------------------ spyglass ---

function paintSpyglass(ctx, state) {
  ctx.fillStyle = 'rgba(8, 8, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  const cx = 640;
  const cy = 190;
  const r = 150;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  g.addColorStop(0, '#3a2c5e');
  g.addColorStop(0.6, '#c97a4e');
  g.addColorStop(1, '#1d4d63');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.arc(cx + 90, cy - 95, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12303f';
  ctx.fillRect(cx - r, cy + 40, r * 2, r - 40);
  for (const [sx, s] of [[cx - 90, 1.1], [cx, 1.4], [cx + 95, 0.9]]) {
    ctx.fillStyle = '#0c1626';
    ctx.beginPath();
    ctx.moveTo(sx - 30 * s, cy + 42);
    ctx.lineTo(sx + 30 * s, cy + 42);
    ctx.lineTo(sx + 20 * s, cy + 54);
    ctx.lineTo(sx - 20 * s, cy + 54);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 2 * s, cy + 18, 3 * s, 24);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(sx + 10 * s, cy + 36, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Brass ring around the lens.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(242, 232, 208, 0.85)';
  ctx.font = `italic 15px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Click anywhere to lower the telescope.', cx, cy + r + 30);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------- win banner ---

function paintWinBanner(ctx, state) {
  ctx.fillStyle = 'rgba(12, 8, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = 'rgba(24, 16, 8, 0.94)';
  rr(ctx, 330, 118, 620, 128, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8b45c';
  ctx.lineWidth = 2.5;
  rr(ctx, 330, 118, 620, 128, 14);
  ctx.stroke();
  // Three gold stars.
  ctx.fillStyle = '#e8b45c';
  for (const sx of [600, 640, 680]) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 13 : 5.5;
      const px = sx + Math.cos(ang) * rad;
      const py = 152 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillText('THE LIGHT IS BACK!', 640, 200);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 17px ${SERIF}`;
  ctx.fillText(`Solved in ${state.clicks} clicks — press R to play again.`, 640, 228);
  ctx.textAlign = 'left';
}

// -------------------------------------------------------------- scene ---

export function paintScene(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintSky(ctx, t);
  paintSea(ctx, t);
  paintCliff(ctx);
  paintLighthouse(ctx, state, t);
  paintCottage(ctx, t);
  paintBoat(ctx);
  paintChest(ctx, state);
  paintTelescope(ctx);
  paintKeeper(ctx, t);
  paintHotspots(ctx, state, t);
  paintUI(ctx, state);
  if (state.spyglass) paintSpyglass(ctx, state);
  if (state.won) paintWinBanner(ctx, state);
}
