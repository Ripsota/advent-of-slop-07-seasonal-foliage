import type { ChapterId } from '../types';
import { clamp, drawCapsuleLimb, lerp } from './color';

export interface BoyRenderResult {
  focusX: number;
  focusY: number;
  excitement: number;
}

export interface BoyContext {
  chapter: ChapterId;
  chapterProgress: number; // 0..1 within chapter
  time: number;
  windowRect: { x: number; y: number; w: number; h: number };
  backpackPos: { x: number; y: number };
}

export function drawBoyForChapter(ctx: CanvasRenderingContext2D, info: BoyContext): BoyRenderResult {
  const { chapter, chapterProgress, time, windowRect, backpackPos } = info;
  const wx = windowRect.x;
  const wy = windowRect.y;
  const ww = windowRect.w;
  const wh = windowRect.h;

  if (chapter === 'last-day') {
    // Inside the bedroom! Bursts in cheering, drops backpack, waves & dashes out toward the yard!
    const runOut = clamp((chapterProgress - 0.35) / 0.65, 0, 1);
    const bx = lerp(backpackPos.x + 285, wx + ww + 120, runOut);
    const by = backpackPos.y + 82 - Math.abs(Math.sin(time * 8)) * 18;
    const facing = runOut > 0.15 ? 1 : -1;

    drawBoyFigure(ctx, bx, by, 2.25, {
      time,
      facing,
      expression: 'cheering',
      armLeftAngle: -2.4 + Math.sin(time * 9) * 0.25,
      armRightAngle: -0.7 + Math.cos(time * 9) * 0.25,
      legPhase: time * 9,
      wearingCap: false,
      prop: 'none',
    });

    return { focusX: bx, focusY: by - 115, excitement: 0.95 };
  }

  if (chapter === 'discovery') {
    // BACK IN THE BEDROOM! Walks up to backpack, peers in, and GASPS in hilarious Pixar shock!
    const walkIn = clamp(chapterProgress / 0.32, 0, 1);
    const shockPhase = clamp((chapterProgress - 0.35) / 0.25, 0, 1);
    const bx = lerp(wx + ww * 0.65, backpackPos.x + 305, walkIn);
    const by = backpackPos.y + 88 - shockPhase * 12;

    drawBoyFigure(ctx, bx, by, 2.35, {
      time,
      facing: -1,
      expression: shockPhase > 0.35 ? 'shocked' : 'curious',
      armLeftAngle: shockPhase > 0.35 ? -2.35 : -0.8,
      armRightAngle: shockPhase > 0.35 ? -2.15 : -1.2,
      legPhase: walkIn < 1 ? time * 7 : 0,
      wearingCap: false,
      prop: shockPhase > 0.35 ? 'shock-burst' : 'notebook',
    });

    return { focusX: bx - 18, focusY: by - 125, excitement: 1.0 };
  }

  // Outdoor chapters clipped cleanly inside the big sunlit bedroom window!
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx + 6, wy + 6, ww - 12, wh - 12);
  ctx.clip();

  let focusX = wx + ww * 0.55;
  let focusY = wy + wh * 0.65;
  let excitement = 0.65;

  if (chapter === 'bmx-popsicle') {
    const rideX = wx + ww * (0.25 + 0.52 * (0.5 + 0.5 * Math.sin(time * 0.85)));
    const wheelie = Math.max(0, Math.sin(time * 2.4)) * 0.34;
    const rideY = wy + wh * 0.78;
    drawBmxAndBoy(ctx, rideX, rideY, time, wheelie);
    focusX = rideX;
    focusY = rideY - 58;
    excitement = 0.6 + wheelie * 1.1;
  } else if (chapter === 'sprinkler-soccer') {
    const sx = wx + ww * 0.3;
    const sy = wy + wh * 0.84;
    drawSprinkler(ctx, sx, sy, time);

    const bx = wx + ww * (0.58 + Math.sin(time * 1.3) * 0.14);
    const jump = Math.abs(Math.sin(time * 4.2)) * 18;
    const by = wy + wh * 0.79 - jump;
    drawBoyFigure(ctx, bx, by, 0.76, {
      time,
      facing: Math.cos(time * 1.3) >= 0 ? 1 : -1,
      expression: 'laughing',
      armLeftAngle: -1.8 + Math.sin(time * 6) * 0.5,
      armRightAngle: -0.4 - Math.sin(time * 6) * 0.5,
      legPhase: time * 8,
      wearingCap: false,
      prop: 'none',
    });

    // Bouncing soccer ball!
    const ballX = bx + 42 + Math.sin(time * 3.1) * 26;
    const ballY = wy + wh * 0.82 - Math.abs(Math.sin(time * 4.8)) * 42;
    drawSoccerBall(ctx, ballX, ballY, time);
    focusX = bx;
    focusY = by - 45;
    excitement = 0.78;
  } else if (chapter === 'treehouse-kite') {
    const bx = wx + ww * (0.46 + Math.sin(time * 1.1) * 0.12);
    const by = wy + wh * 0.8 - Math.abs(Math.sin(time * 5)) * 8;
    const kiteX = wx + ww * 0.76 + Math.sin(time * 1.8) * 22;
    const kiteY = wy + wh * 0.25 + Math.cos(time * 2.1) * 14;

    // Kite string
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx + 14, by - 36);
    ctx.quadraticCurveTo((bx + kiteX) * 0.5, (by + kiteY) * 0.5 + 24, kiteX, kiteY);
    ctx.stroke();

    drawKite(ctx, kiteX, kiteY, time);
    drawBoyFigure(ctx, bx, by, 0.74, {
      time,
      facing: 1,
      expression: 'laughing',
      armLeftAngle: -0.8,
      armRightAngle: -2.2 + Math.sin(time * 3) * 0.2,
      legPhase: time * 6.5,
      wearingCap: true,
      prop: 'none',
    });
    focusX = bx;
    focusY = by - 46;
    excitement = 0.72;
  } else if (chapter === 'firefly-dusk') {
    const bx = wx + ww * (0.48 + Math.sin(time * 0.95) * 0.16);
    const hop = Math.abs(Math.sin(time * 3.6)) * 16;
    const by = wy + wh * 0.8 - hop;

    drawBoyFigure(ctx, bx, by, 0.76, {
      time,
      facing: Math.cos(time * 0.95) >= 0 ? 1 : -1,
      expression: 'amazed',
      armLeftAngle: -1.1,
      armRightAngle: -2.1 + Math.sin(time * 4) * 0.25,
      legPhase: time * 5.5,
      wearingCap: false,
      prop: 'firefly-jar',
    });

    // Swirling golden fireflies!
    for (let i = 0; i < 12; i++) {
      const fx = wx + ww * 0.18 + ((i * 53 + Math.sin(time * 1.4 + i) * 32) % (ww * 0.68));
      const fy = wy + wh * 0.28 + ((i * 37 + Math.cos(time * 1.7 + i * 2) * 26) % (wh * 0.52));
      const glow = 0.4 + 0.6 * Math.abs(Math.sin(time * 3.2 + i * 1.3));
      const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, 11);
      grad.addColorStop(0, `rgba(255, 248, 150, ${glow})`);
      grad.addColorStop(1, 'rgba(255, 220, 80, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    focusX = bx;
    focusY = by - 48;
    excitement = 0.65;
  } else if (chapter === 'beach-sandcastle') {
    const bx = wx + ww * 0.38;
    const jump = Math.abs(Math.sin(time * 3.8)) * 14;
    const by = wy + wh * 0.79 - jump;

    drawSandcastle(ctx, wx + ww * 0.74, wy + wh * 0.84, time);

    // Striped beach ball bouncing in air
    const ballX = wx + ww * 0.52 + Math.sin(time * 2.2) * 18;
    const ballY = wy + wh * 0.44 + Math.abs(Math.sin(time * 3.8)) * 34;
    drawBeachBall(ctx, ballX, ballY, time);

    drawBoyFigure(ctx, bx, by, 0.75, {
      time,
      facing: 1,
      expression: 'cheering',
      armLeftAngle: -2.2 + Math.sin(time * 5) * 0.25,
      armRightAngle: -2.4 - Math.sin(time * 5) * 0.25,
      legPhase: time * 4,
      wearingCap: true,
      prop: 'none',
    });
    focusX = bx;
    focusY = by - 45;
    excitement = 0.85;
  } else if (chapter === 'campout-stars') {
    const tentX = wx + ww * 0.29;
    const tentY = wy + wh * 0.82;
    drawCampTent(ctx, tentX, tentY, time);

    const fireX = wx + ww * 0.72;
    const fireY = wy + wh * 0.83;
    drawCampfire(ctx, fireX, fireY, time);

    const bx = wx + ww * 0.54;
    const by = wy + wh * 0.81;
    drawBoyFigure(ctx, bx, by, 0.75, {
      time,
      facing: 1,
      expression: 'laughing',
      armLeftAngle: -0.6,
      armRightAngle: -1.35 + Math.sin(time * 2.5) * 0.08,
      legPhase: 0,
      wearingCap: false,
      prop: 'marshmallow',
    });
    focusX = bx;
    focusY = by - 48;
    excitement = 0.7;
  }

  ctx.restore();
  return { focusX, focusY, excitement };
}

interface FigurePose {
  time: number;
  facing: 1 | -1;
  expression: 'laughing' | 'cheering' | 'amazed' | 'curious' | 'shocked';
  armLeftAngle: number;
  armRightAngle: number;
  legPhase: number;
  wearingCap: boolean;
  prop: 'none' | 'firefly-jar' | 'marshmallow' | 'notebook' | 'shock-burst';
}

function drawBoyFigure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pose: FigurePose,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * pose.facing, scale);

  // Soft drop shadow
  ctx.fillStyle = 'rgba(20, 15, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 22, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(pose.legPhase) * 11;

  // Back leg
  drawCapsuleLimb(ctx, -6, 2, -6 - stride, 21, 9, '#d9a47b');
  drawSneaker(ctx, -6 - stride, 23);

  // Shorts
  ctx.fillStyle = '#2c5282';
  ctx.beginPath();
  ctx.roundRect(-15, -10, 30, 16, 6);
  ctx.fill();

  // Front leg
  drawCapsuleLimb(ctx, 6, 2, 6 + stride, 21, 9, '#f3c19d', '#ffe0c7');
  drawSneaker(ctx, 6 + stride, 23);

  // Back arm
  const lax = -12 + Math.cos(pose.armLeftAngle) * 22;
  const lay = -27 + Math.sin(pose.armLeftAngle) * 22;
  drawCapsuleLimb(ctx, -12, -27, lax, lay, 7.5, '#dfab84');

  // Torso (Bright sunny red ringer t-shirt with yellow chest stripe!)
  const shirtGrad = ctx.createLinearGradient(-16, -34, 16, -6);
  shirtGrad.addColorStop(0, '#ff595e');
  shirtGrad.addColorStop(1, '#c92a35');
  ctx.fillStyle = shirtGrad;
  ctx.beginPath();
  ctx.roundRect(-15, -34, 30, 27, 9);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-14, -22, 28, 5);

  // Head (Pixar warm 3D gradient + bouncy hair + big eyes!)
  const headY = -54;
  const headGrad = ctx.createRadialGradient(-5, headY - 6, 3, 0, headY, 22);
  headGrad.addColorStop(0, '#ffe4cc');
  headGrad.addColorStop(0.65, '#f4bc94');
  headGrad.addColorStop(1, '#cf8f65');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, headY, 19, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 110, 110, 0.35)';
  ctx.beginPath();
  ctx.ellipse(8, headY + 5, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(-7, headY + 5, 3.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tousled chestnut hair
  ctx.fillStyle = '#5c3317';
  ctx.beginPath();
  ctx.arc(-1, headY - 4, 19.5, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(14, headY - 12, 4, headY - 14);
  ctx.quadraticCurveTo(-5, headY - 10, -14, headY - 13);
  ctx.closePath();
  ctx.fill();

  // Bouncy front hair curl
  ctx.beginPath();
  ctx.ellipse(9, headY - 17, 7, 4.2, -0.3, 0, Math.PI * 2);
  ctx.fill();

  if (pose.wearingCap) {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(0, headY - 7, 19, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(15, headY - 8, 12, 3.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes & Expression
  const eyeScale = pose.expression === 'shocked' ? 1.45 : 1.0;
  for (const ex of [-2, 10]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, headY - 1, 4.3 * eyeScale, 4.8 * eyeScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(ex + 1, headY - 1, pose.expression === 'shocked' ? 1.8 : 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 0.3, headY - 2.3, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = '#6b2c1a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (pose.expression === 'shocked') {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(6, headY + 10, 5.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose.expression === 'curious') {
    ctx.beginPath();
    ctx.arc(6, headY + 9, 3.2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.arc(5, headY + 7, 6.2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  // Front arm + Props
  const rax = 12 + Math.cos(pose.armRightAngle) * 22;
  const ray = -26 + Math.sin(pose.armRightAngle) * 22;
  drawCapsuleLimb(ctx, 12, -26, rax, ray, 8, '#f5c49f', '#ffe3cd');

  if (pose.prop === 'firefly-jar') {
    ctx.save();
    ctx.translate(rax + 4, ray + 4);
    ctx.fillStyle = 'rgba(255, 244, 140, 0.85)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-6, -2, 12, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pose.prop === 'marshmallow') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rax, ray);
    ctx.lineTo(rax + 26, ray - 8);
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.roundRect(rax + 24, ray - 12, 8, 7, 2);
    ctx.fill();
  } else if (pose.prop === 'notebook') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(lax - 6, lay - 8, 13, 16, 2);
    ctx.fill();
  } else if (pose.prop === 'shock-burst') {
    // Comic "WHOA!" exclamation sparks above his head
    const pulse = 1 + Math.sin(pose.time * 10) * 0.12;
    ctx.save();
    ctx.translate(-8, headY - 34);
    ctx.scale(pulse * pose.facing, pulse);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.font = '900 17px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('WHOA!!', 0, 0);
    ctx.fillText('WHOA!!', 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

function drawSneaker(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(x + 3, y, 8.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 4, y + 2, 14, 2.5);
}

function drawBmxAndBoy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  wheelie: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-wheelie);

  // Wheels
  for (const wx of [-24, 24]) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(wx, 6, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 4; s++) {
      const a = time * 8 + (s * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(a) * 13, 6 + Math.sin(a) * 13);
      ctx.lineTo(wx - Math.cos(a) * 13, 6 - Math.sin(a) * 13);
      ctx.stroke();
    }
  }

  // Red BMX Frame
  ctx.strokeStyle = '#e11d48';
  ctx.lineWidth = 3.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, 6);
  ctx.lineTo(-4, -12);
  ctx.lineTo(14, -12);
  ctx.lineTo(24, 6);
  ctx.moveTo(-4, -12);
  ctx.lineTo(2, 6);
  ctx.lineTo(-24, 6);
  ctx.moveTo(14, -12);
  ctx.lineTo(12, -26);
  ctx.stroke();

  // Boy seated & holding a bright cherry popsicle!
  drawBoyFigure(ctx, -4, -16, 0.72, {
    time,
    facing: 1,
    expression: 'cheering',
    armLeftAngle: -0.4,
    armRightAngle: -2.0,
    legPhase: time * 7,
    wearingCap: true,
    prop: 'none',
  });

  // Cherry popsicle in raised hand!
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-10, -56, 3, 11);
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.roundRect(-14, -71, 11, 17, 5);
  ctx.fill();

  ctx.restore();
}

function drawSprinkler(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-10, -3, 20, 5);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(-3, -10, 6, 8);

  // Sparkling water arcs!
  for (let i = 0; i < 14; i++) {
    const t = ((time * 1.6 + i * 0.08) % 1);
    const side = i % 2 === 0 ? 1 : -1;
    const dx = side * t * 75;
    const dy = -10 - Math.sin(t * Math.PI) * 62;
    ctx.fillStyle = `rgba(186, 230, 253, ${1 - t * 0.7})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSoccerBall(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 5);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.arc(6, -4, 2.4, 0, Math.PI * 2);
  ctx.arc(-6, 4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.25 + Math.sin(time * 2.5) * 0.12);

  // Fluttering ribbon tail
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  for (let t = 1; t <= 5; t++) {
    ctx.lineTo(Math.sin(time * 7 + t) * 7, 20 + t * 8);
  }
  ctx.stroke();

  // Diamond kite body
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(17, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(-17, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(17, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSandcastle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  const sandGrad = ctx.createLinearGradient(-30, -45, 30, 0);
  sandGrad.addColorStop(0, '#fde68a');
  sandGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(-32, -26, 64, 26);
  ctx.fillRect(-28, -42, 16, 18);
  ctx.fillRect(12, -42, 16, 18);
  ctx.fillRect(-10, -52, 20, 28);

  // Little red flag
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, -68);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(14 + Math.sin(time * 6) * 2, -63);
  ctx.lineTo(0, -58);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBeachBall(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 2.8);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  const colors = ['#ef4444', '#3b82f6', '#facc15'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = colors[i]!;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 14, (i * Math.PI * 2) / 3, (i * Math.PI * 2) / 3 + 0.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCampTent(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  const glow = 0.85 + Math.sin(time * 6) * 0.1;
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(0, -56);
  ctx.lineTo(48, 0);
  ctx.closePath();
  ctx.fill();

  // Warm lantern glow inside tent
  ctx.fillStyle = `rgba(254, 240, 138, ${glow})`;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(0, -34);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-14, -4, 28, 6);

  const flicker = Math.sin(time * 14) * 3;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.quadraticCurveTo(0, -32 - flicker, 11, -3);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-6, -3);
  ctx.quadraticCurveTo(0, -21 + flicker * 0.6, 6, -3);
  ctx.fill();
  ctx.restore();
}
