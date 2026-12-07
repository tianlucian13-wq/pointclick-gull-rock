// The painting: every background, the keeper, the hotspots and the light itself,
// drawn on one canvas with gradients and shapes — no image files are shipped.
// Hotspots always show a glowing ring and a readable label, so a screenshot
// alone shows what can be used.

import { MIRA_Y, SCENES, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT * 0.62);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT * 0.62);
}

function stars(ctx, time) {
  ctx.save();
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173 + 41) % STAGE_WIDTH;
    const y = (i * 97 + 23) % 220;
    const tw = 0.35 + 0.3 * Math.sin(time * 1.3 + i);
    ctx.globalAlpha = Math.max(0.1, tw);
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function sea(ctx, y, dark, light) {
  const g = ctx.createLinearGradient(0, y, 0, STAGE_HEIGHT);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, y, STAGE_WIDTH, STAGE_HEIGHT - y);
  ctx.strokeStyle = 'rgba(255, 230, 180, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const wy = y + 18 + i * 22;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 32) {
      const yy = wy + Math.sin(x / 90 + i * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(255, 240, 200, 0.55)');
  g.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 190, 140, 0.7)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8, 8, 20, 0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

/** Mira, the keeper: a teal cloak, a hood, and a lantern that never goes out. */
export function drawMira(ctx, state, time) {
  const x = state.miraX;
  const bob = state.walking ? Math.abs(Math.sin(state.walkPhase)) * 5 : Math.sin(time * 1.6) * 1.5;
  const y = MIRA_Y - bob;
  const dir = state.miraDir;
  ctx.save();
  ctx.translate(x, y);
  // Lantern glow
  const glow = ctx.createRadialGradient(26 * dir, -58, 4, 26 * dir, -58, 74);
  glow.addColorStop(0, 'rgba(255, 196, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 196, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(26 * dir, -58, 74, 0, Math.PI * 2);
  ctx.fill();
  // Cloak
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(20, -96, 22, -58);
  ctx.quadraticCurveTo(30, -18, 26, 0);
  ctx.lineTo(-26, 0);
  ctx.quadraticCurveTo(-30, -18, -22, -58);
  ctx.quadraticCurveTo(-20, -96, 0, -96);
  ctx.fill();
  ctx.fillStyle = '#175a57';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(10, -40);
  ctx.lineTo(-10, -40);
  ctx.closePath();
  ctx.fill();
  // Hood and face
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.arc(0, -100, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3 * dir, -99, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.arc(3 * dir, -104, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(6 * dir, -99, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Arm + lantern
  ctx.strokeStyle = '#175a57';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8 * dir, -72);
  ctx.lineTo(24 * dir, -58);
  ctx.stroke();
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(20 * dir - 6, -66, 12, 16);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(20 * dir - 4, -63, 8, 10);
  // Walking feet
  const step = state.walking ? Math.sin(state.walkPhase) * 9 : 0;
  ctx.fillStyle = '#3a2c20';
  ctx.beginPath();
  ctx.ellipse(-10 + step, -2, 9, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(10 - step, -2, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspot(ctx, hotspot, time, hovered) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 2.4 + hotspot.x);
  const r = hotspot.r * (hovered ? 1.08 : 0.92 + 0.08 * pulse);
  ctx.save();
  ctx.globalAlpha = hovered ? 0.95 : 0.55 + 0.25 * pulse;
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y - r - 12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Readable label chip, always on so screenshots show what is usable.
  // It sits below the ring, unless that would run into the inventory strip
  // or the dialogue bar — then it sits above it instead.
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(hotspot.label).width + 22;
  const lx = Math.max(8, Math.min(STAGE_WIDTH - w - 8, hotspot.x - w / 2));
  const ly = hotspot.y + hotspot.r + 40 > 540 ? hotspot.y - hotspot.r - 40 : hotspot.y + hotspot.r + 14;
  ctx.fillStyle = hovered ? 'rgba(20, 16, 8, 0.92)' : 'rgba(20, 16, 8, 0.72)';
  ctx.strokeStyle = hovered ? '#ffd27a' : 'rgba(255, 210, 122, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hovered ? '#ffe9b0' : '#f5e6c4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hotspot.label, lx + w / 2, ly + 14);
  ctx.restore();
}

// --- Scenes -------------------------------------------------------------------

function drawCottage(ctx, state, time) {
  // Walls, floor, and the window on the sea.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#5a3d28');
  wall.addColorStop(1, '#3c2718');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 560; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_WIDTH, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(0, 560, STAGE_WIDTH, 160);
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.ellipse(640, 640, 420, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 640, 420, 42, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Window: dusk sea and the dark lighthouse.
  ctx.fillStyle = '#0e2233';
  ctx.fillRect(470, 110, 340, 230);
  sky(ctx, '#1b2f4d', '#c97e3f', '#e8a85c');
  ctx.save();
  ctx.beginPath();
  ctx.rect(470, 110, 340, 230);
  ctx.clip();
  sea(ctx, 300, '#0d2733', '#274b5e');
  // The lighthouse on Gull Rock, dark against the dusk, standing in the sea.
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.moveTo(750, 340);
  ctx.lineTo(756, 212);
  ctx.lineTo(768, 212);
  ctx.lineTo(774, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(746, 184, 32, 28);
  ctx.fillRect(742, 178, 40, 7);
  ctx.restore();
  ctx.strokeStyle = '#2c1d12';
  ctx.lineWidth = 12;
  ctx.strokeRect(470, 110, 340, 230);
  ctx.beginPath();
  ctx.moveTo(640, 110);
  ctx.lineTo(640, 340);
  ctx.moveTo(470, 225);
  ctx.lineTo(810, 225);
  ctx.stroke();
  // Fireplace with a living fire.
  const flick = 0.75 + 0.25 * Math.sin(time * 7) * Math.sin(time * 3.1);
  const fire = ctx.createRadialGradient(200, 470, 10, 200, 470, 170 * flick);
  fire.addColorStop(0, 'rgba(255, 170, 60, 0.55)');
  fire.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(200, 470, 170 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(120, 380, 170, 150);
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(150, 430, 110, 100);
  ctx.fillStyle = '#ff9a2a';
  ctx.beginPath();
  ctx.moveTo(180, 530);
  ctx.quadraticCurveTo(170, 480 + 8 * flick, 195, 460);
  ctx.quadraticCurveTo(205, 490, 220, 500);
  ctx.quadraticCurveTo(235, 480, 230, 530);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.moveTo(195, 530);
  ctx.quadraticCurveTo(195, 500, 205, 490);
  ctx.quadraticCurveTo(215, 505, 215, 530);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(105, 365, 200, 18);
  // Brass key on its hook, if not yet taken.
  if (!state.inventory.includes('key')) {
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(255, 440, 12, 0, Math.PI * 2);
    ctx.moveTo(255, 452);
    ctx.lineTo(255, 486);
    ctx.moveTo(255, 472);
    ctx.lineTo(267, 472);
    ctx.moveTo(255, 482);
    ctx.lineTo(267, 482);
    ctx.stroke();
  }
  // Oil can on the shelf.
  if (!state.inventory.includes('oil')) {
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath();
    ctx.roundRect(495, 470, 52, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(540, 462, 14, 10);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(495, 480);
    ctx.quadraticCurveTo(478, 470, 482, 452);
    ctx.stroke();
  }
  // Sea chest, open or shut.
  ctx.fillStyle = '#5e3a1e';
  ctx.beginPath();
  ctx.roundRect(840, 470, 130, 80, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(840, 470, 130, 14);
  if (state.flags.chestOpen) {
    ctx.fillStyle = '#3c2718';
    ctx.beginPath();
    ctx.moveTo(840, 470);
    ctx.lineTo(840, 420);
    ctx.lineTo(970, 420);
    ctx.lineTo(970, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(905, 445, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(905, 484, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brine the cat, asleep by the rug unless petted.
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.ellipse(700, 600, 42, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(664, 588, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(652, 576);
  ctx.lineTo(648, 560);
  ctx.lineTo(660, 572);
  ctx.closePath();
  ctx.moveTo(672, 574);
  ctx.lineTo(676, 558);
  ctx.lineTo(682, 572);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d98a3d';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(738, 600);
  ctx.quadraticCurveTo(766, 590, 758, 566 + (state.flags.petted ? 6 * Math.sin(time * 2) : 0));
  ctx.stroke();
  ctx.fillStyle = '#20242e';
  if (!state.flags.petted) {
    ctx.beginPath();
    ctx.arc(658, 588, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(656, 586, 2.5, 0, Math.PI * 2);
    ctx.arc(664, 586, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door to the cliff, with a sliver of dusk.
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(1140, 330, 90, 230);
  ctx.fillStyle = '#e8a85c';
  ctx.fillRect(1150, 345, 70, 200);
  ctx.fillStyle = '#1b2f4d';
  ctx.fillRect(1150, 345, 70, 90);
  vignette(ctx);
}

function drawCliff(ctx, state, time) {
  sky(ctx, '#131c33', '#7a4a5e', '#e08a4e');
  stars(ctx, time);
  moon(ctx, 190, 100, 30);
  sea(ctx, 330, '#0d2733', '#2c5468');
  // The Gullwing, a small ship beating toward the rocks.
  ctx.fillStyle = '#0c121c';
  ctx.beginPath();
  ctx.moveTo(180, 360);
  ctx.lineTo(330, 360);
  ctx.lineTo(300, 380);
  ctx.lineTo(210, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(248, 300, 6, 62);
  ctx.beginPath();
  ctx.moveTo(254, 305);
  ctx.lineTo(254, 350);
  ctx.lineTo(292, 350);
  ctx.closePath();
  ctx.fill();
  // Distant lighthouse, dark, its tower banded so it reads as a tower.
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.moveTo(1052, 330);
  ctx.lineTo(1058, 182);
  ctx.lineTo(1074, 182);
  ctx.lineTo(1080, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1052, 152, 28, 30);
  ctx.fillRect(1048, 146, 36, 7);
  ctx.fillStyle = '#e8a85c';
  ctx.fillRect(1058, 210, 16, 26);
  ctx.fillRect(1060, 260, 12, 22);
  // Cliff rock and path.
  ctx.fillStyle = '#3a2f2b';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(300, 400, 640, 460);
  ctx.quadraticCurveTo(980, 510, 1280, 440);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4d3d33';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(400, 500, 640, 540);
  ctx.quadraticCurveTo(1000, 580, 1280, 520);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(90 + i * 130, 640 + (i % 3) * 18);
    ctx.lineTo(160 + i * 130, 630 + (i % 3) * 18);
    ctx.stroke();
  }
  // Fish bucket.
  ctx.fillStyle = '#6b4a26';
  ctx.beginPath();
  ctx.moveTo(160, 520);
  ctx.lineTo(210, 520);
  ctx.lineTo(204, 570);
  ctx.lineTo(166, 570);
  ctx.closePath();
  ctx.fill();
  if (!state.inventory.includes('fish') && !state.flags.pipFed) {
    ctx.fillStyle = '#c8c8c8';
    ctx.beginPath();
    ctx.ellipse(185, 522, 16, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rusted gate, open or shut.
  ctx.save();
  ctx.translate(430, 470);
  if (state.flags.gateOpen) ctx.rotate(-0.5);
  ctx.strokeStyle = state.flags.gateOpen ? '#a8873c' : '#7a4a26';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-52, -70);
  ctx.lineTo(52, -70);
  ctx.moveTo(-52, -20);
  ctx.lineTo(52, -20);
  ctx.moveTo(-52, -70);
  ctx.lineTo(-52, 30);
  ctx.moveTo(52, -70);
  ctx.lineTo(52, 30);
  ctx.moveTo(-20, -70);
  ctx.lineTo(-20, 30);
  ctx.moveTo(20, -70);
  ctx.lineTo(20, 30);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#3a2f2b';
  ctx.fillRect(372, 500, 14, 70);
  ctx.fillRect(474, 500, 14, 70);
  // Pip the gull on his post, or a feather where he sat.
  if (!state.flags.pipFed) {
    const bobY = Math.sin(time * 2.2) * 3;
    ctx.fillStyle = '#f2f2ee';
    ctx.beginPath();
    ctx.ellipse(800, 392 + bobY, 26, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(822, 380 + bobY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(830, 378 + bobY);
    ctx.lineTo(842, 382 + bobY);
    ctx.lineTo(830, 386 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(824, 378 + bobY, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(792, 405, 8, 34);
    ctx.fillRect(792, 405, 30, 6);
  } else {
    ctx.strokeStyle = '#f2f2ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(800, 420);
    ctx.quadraticCurveTo(810, 400, 820, 420);
    ctx.stroke();
    // Pip circles far above, keeping his promise.
    const px = 640 + 320 * Math.cos(time * 0.4);
    const py = 150 + 40 * Math.sin(time * 0.8);
    ctx.fillStyle = '#f2f2ee';
    ctx.beginPath();
    ctx.ellipse(px, py, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lighthouse door, warm lamplight above it.
  ctx.fillStyle = '#8a7a5e';
  ctx.fillRect(1040, 330, 120, 200);
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(1062, 380, 76, 150);
  if (state.flags.doorOpen) {
    ctx.fillStyle = '#e8a85c';
    ctx.fillRect(1066, 384, 68, 142);
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(1128, 458, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(1100, 350, 10, 0, Math.PI * 2);
  ctx.fill();
  vignette(ctx);
}

function drawTop(ctx, state, time) {
  // Lamp-room walls, glass, and the sea beyond.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#232c3d');
  wall.addColorStop(1, '#141a26');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, 560);
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(0, 560, STAGE_WIDTH, 160);
  // Arched windows on the storm.
  for (const wx of [90, 1120]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, 420);
    ctx.lineTo(wx, 260);
    ctx.quadraticCurveTo(wx + 60, 180, wx + 120, 260);
    ctx.lineTo(wx + 120, 420);
    ctx.closePath();
    ctx.clip();
    sky(ctx, '#131c33', '#7a4a5e', '#e08a4e');
    sea(ctx, 350, '#0d2733', '#2c5468');
    ctx.restore();
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(wx, 420);
    ctx.lineTo(wx, 260);
    ctx.quadraticCurveTo(wx + 60, 180, wx + 120, 260);
    ctx.lineTo(wx + 120, 420);
    ctx.stroke();
  }
  // The great lens: brass rings and glass.
  const lensX = 640;
  const lensY = 360;
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 10;
  for (const r of [150, 118, 86, 54]) {
    ctx.beginPath();
    ctx.arc(lensX, lensY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const glass = ctx.createRadialGradient(lensX - 40, lensY - 50, 10, lensX, lensY, 150);
  if (state.flags.lensClean) {
    glass.addColorStop(0, 'rgba(200, 230, 255, 0.5)');
    glass.addColorStop(1, 'rgba(120, 170, 210, 0.25)');
  } else {
    glass.addColorStop(0, 'rgba(150, 150, 140, 0.55)');
    glass.addColorStop(1, 'rgba(110, 110, 100, 0.5)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 120, Math.PI * 1.15, Math.PI * 1.45);
  ctx.stroke();
  if (!state.flags.lensClean) {
    ctx.fillStyle = 'rgba(90, 90, 80, 0.5)';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.arc(lensX - 90 + i * 26, lensY - 60 + (i % 3) * 55, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The beam, once the lamp is lit and the lens is clean.
  if (state.flags.lampLit && state.flags.lensClean) {
    const sweep = Math.sin(time * 0.5) * 0.25;
    const beam = ctx.createLinearGradient(lensX, lensY, lensX + 560, lensY - 160 + sweep * 300);
    beam.addColorStop(0, 'rgba(255, 224, 140, 0.95)');
    beam.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = beam;
    ctx.save();
    ctx.translate(lensX, lensY);
    ctx.rotate(-0.28 + sweep);
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(620, -190);
    ctx.lineTo(620, 110);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (state.flags.lampLit) {
    const haze = ctx.createRadialGradient(lensX, lensY, 20, lensX, lensY, 190);
    haze.addColorStop(0, 'rgba(255, 210, 120, 0.4)');
    haze.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.arc(lensX, lensY, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crank wheel.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(330, 480, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 428);
  ctx.lineTo(330, 532);
  ctx.moveTo(278, 480);
  ctx.lineTo(382, 480);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(330, 480, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(322, 532, 16, 60);
  // Lamp housing with its flame.
  ctx.fillStyle = '#3a2f2b';
  ctx.beginPath();
  ctx.roundRect(890, 440, 120, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(890, 440, 120, 14);
  ctx.fillRect(890, 536, 120, 14);
  if (state.flags.lampLit) {
    const flick = 0.8 + 0.2 * Math.sin(time * 9);
    const fl = ctx.createRadialGradient(950, 500, 4, 950, 500, 70 * flick);
    fl.addColorStop(0, 'rgba(255, 200, 90, 0.8)');
    fl.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.arc(950, 500, 70 * flick, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.moveTo(950, 518);
    ctx.quadraticCurveTo(934, 496, 950, 474);
    ctx.quadraticCurveTo(966, 496, 950, 518);
    ctx.closePath();
    ctx.fill();
  } else if (state.flags.lampFilled) {
    ctx.fillStyle = '#2c4a5e';
    ctx.beginPath();
    ctx.ellipse(950, 510, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stairs down, a dark arch.
  ctx.fillStyle = '#0c0f16';
  ctx.beginPath();
  ctx.moveTo(1140, 560);
  ctx.lineTo(1140, 420);
  ctx.quadraticCurveTo(1180, 370, 1220, 420);
  ctx.lineTo(1220, 560);
  ctx.closePath();
  ctx.fill();
  vignette(ctx);
}

/** Paint the whole stage for the current state. */
export function drawScene(ctx, state, time, hoverId) {
  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  if (state.scene === 'cottage') drawCottage(ctx, state, time);
  else if (state.scene === 'cliff') drawCliff(ctx, state, time);
  else drawTop(ctx, state, time);
  drawMira(ctx, state, time);
  const scene = SCENES[state.scene];
  for (const hotspot of scene.hotspots) {
    drawHotspot(ctx, hotspot, time, hoverId === hotspot.id);
  }
}
