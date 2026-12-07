import { getChapterForDay } from '../simulation';
import type { DecayState, SandwichRecipe, SkyMood } from '../types';
import { drawBoyForChapter } from './boy';
import { clamp, drawRoundedRect, lerpColor, mulberry32 } from './color';
import { drawSandwich } from './sandwich';

export interface SceneRenderParams {
  recipe: SandwichRecipe;
  decay: DecayState;
  time: number;
  mode: 'builder' | 'story';
  bounceBoost: number;
}

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

const DUST_MOTES = (() => {
  const rng = mulberry32(7711);
  return Array.from({ length: 28 }, () => ({
    x: rng() * LOGICAL_WIDTH,
    y: rng() * LOGICAL_HEIGHT,
    r: 1.4 + rng() * 2.4,
    speed: 10 + rng() * 18,
    phase: rng() * Math.PI * 2,
  }));
})();

export function renderScene(ctx: CanvasRenderingContext2D, params: SceneRenderParams): void {
  const { recipe, decay, time, mode, bounceBoost } = params;
  const chapter = getChapterForDay(decay.day);
  const chapterSpan = Math.max(0.01, chapter.endDay - chapter.startDay);
  const chapterProgress = clamp((decay.day - chapter.startDay) / chapterSpan, 0, 1);

  ctx.save();

  if (mode === 'builder') {
    // Cozy warm zoom onto the open backpack on the Last Day of School!
    drawOutsideWorld(ctx, { x: 0, y: 0, w: LOGICAL_WIDTH, h: LOGICAL_HEIGHT }, 'morning', time);

    // Subtle warm sunlit room vignette behind the zoomed backpack
    ctx.fillStyle = 'rgba(24, 34, 58, 0.28)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Wooden desk surface
    drawDeskSurface(ctx, 495, 'morning');

    // Zoomed-in open backpack framing the sandwich on the left half so the builder drawer never overlaps!
    const bpX = 390;
    const bpY = 468;
    drawBackpackBack(ctx, bpX, bpY, 1.38, false);
    drawSandwich(ctx, bpX + 6, bpY - 46, 1.42, recipe, decay, {
      time,
      lookTargetX: bpX + 260,
      lookTargetY: bpY - 120,
      excitement: 0.45,
      bounceBoost,
      isDiscovery: false,
    });
    drawBackpackFrontFlap(ctx, bpX, bpY, 1.38);

    drawSunbeams(ctx, time, 'morning');
    ctx.restore();
    return;
  }

  // STORY MODE: Full Pixar bedroom + big sunlit window + outdoor world + foreground backpack!
  const windowRect = { x: 472, y: 54, w: 744, h: 452 };
  const backpackPos = { x: 256, y: 492 };

  // 1. Bedroom Wall & Posters
  drawBedroomWall(ctx, chapter.skyMood);

  // 2. Outside Summer World inside the big window
  ctx.save();
  ctx.beginPath();
  ctx.rect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
  ctx.clip();
  drawOutsideWorld(ctx, windowRect, chapter.skyMood, time);
  ctx.restore();

  // Window frame, mullions, and sill
  drawWindowFrame(ctx, windowRect, chapter.skyMood);

  // 3. Wooden Bedroom Desk along lower foreground
  drawDeskSurface(ctx, 506, chapter.skyMood);

  // 4. Backpack Back & Interior
  const isDiscovery = chapter.id === 'discovery';
  drawBackpackBack(ctx, backpackPos.x, backpackPos.y, 1.08, isDiscovery);

  // 5. Animated 10-Year-Old Boy (outside during summer, inside on Day 1 & Sept 1!)
  const boyFocus = drawBoyForChapter(ctx, {
    chapter: chapter.id,
    chapterProgress,
    time,
    windowRect,
    backpackPos,
  });

  // 6. Sentient Sandwich inside the open backpack watching the boy with pure pleasure!
  drawSandwich(ctx, backpackPos.x + 12, backpackPos.y - 34, 1.08, recipe, decay, {
    time,
    lookTargetX: boyFocus.focusX,
    lookTargetY: boyFocus.focusY,
    excitement: boyFocus.excitement,
    bounceBoost,
    isDiscovery,
  });

  // 7. Backpack Front Flap Lip (wraps slightly around bottom of foil so sandwich sits INSIDE!)
  drawBackpackFrontFlap(ctx, backpackPos.x, backpackPos.y, 1.08);

  // 8. Volumetric Sunbeams & Floating Dust Motes
  drawSunbeams(ctx, time, chapter.skyMood);

  ctx.restore();
}

function getRoomDarkness(mood: SkyMood): number {
  if (mood === 'night') return 0.56;
  if (mood === 'twilight') return 0.36;
  return 0;
}

function drawBedroomWall(ctx: CanvasRenderingContext2D, mood: SkyMood): void {
  const dark = getRoomDarkness(mood);
  const wallTop = lerpColor('#8cb5de', '#233252', dark);
  const wallBot = lerpColor('#5a85b8', '#152038', dark);

  const grad = ctx.createLinearGradient(0, 0, 0, 520);
  grad.addColorStop(0, wallTop);
  grad.addColorStop(1, wallBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, 530);

  // Subtle vertical striped kids-room wallpaper texture
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let x = 24; x < LOGICAL_WIDTH; x += 56) {
    ctx.fillRect(x, 0, 18, 530);
  }

  // Framed Space Rocket Poster on left wall!
  ctx.save();
  ctx.translate(92, 92);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  drawRoundedRect(ctx, 6, 8, 134, 174, 8);
  ctx.fill();

  ctx.fillStyle = '#fdf8ec';
  drawRoundedRect(ctx, 0, 0, 134, 174, 8);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, 10, 10, 114, 154, 4);
  ctx.fill();

  // Stars & cartoon rocket inside poster
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(32, 34, 2, 0, Math.PI * 2);
  ctx.arc(98, 28, 2.2, 0, Math.PI * 2);
  ctx.arc(105, 96, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(67, 84);
  ctx.rotate(0.28);
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.quadraticCurveTo(16, -8, 12, 24);
  ctx.lineTo(-12, 24);
  ctx.quadraticCurveTo(-16, -8, 0, -36);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(-7, 24);
  ctx.lineTo(0, 44);
  ctx.lineTo(7, 24);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Red Baseball Pennant above/right of poster
  ctx.save();
  ctx.translate(268, 116);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(138, 22);
  ctx.lineTo(0, 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, -2, 8, 48);
  ctx.font = '800 13px ui-rounded, system-ui, sans-serif';
  ctx.fillText('CHAMPS', 18, 27);
  ctx.restore();
}

function drawOutsideWorld(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  mood: SkyMood,
  time: number,
): void {
  const { x, y, w, h } = rect;
  const skyColors = getSkyPalette(mood);

  // Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, y, 0, y + h * 0.72);
  skyGrad.addColorStop(0, skyColors.top);
  skyGrad.addColorStop(1, skyColors.bottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h);

  // Sun or Moon & Stars
  if (mood === 'twilight' || mood === 'night') {
    const rng = mulberry32(9901);
    for (let i = 0; i < 38; i++) {
      const sx = x + rng() * w;
      const sy = y + rng() * h * 0.55;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.5 + i));
      ctx.fillStyle = `rgba(255, 252, 210, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm glowing crescent moon
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + w * 0.82, y + h * 0.2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skyColors.top;
    ctx.beginPath();
    ctx.arc(x + w * 0.82 + 10, y + h * 0.2 - 6, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowing Pixar summer sun!
    const sunX = x + w * 0.82;
    const sunY = y + h * 0.2;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 88);
    sunGlow.addColorStop(0, 'rgba(255, 248, 175, 0.95)');
    sunGlow.addColorStop(0.4, 'rgba(255, 225, 110, 0.45)');
    sunGlow.addColorStop(1, 'rgba(255, 225, 110, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 88, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3a1';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 29, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting Puffy Pixar Clouds (subtle during twilight/night)
  const cloudAlpha = mood === 'night' ? 0.16 : mood === 'twilight' ? 0.35 : 0.9;
  drawCloud(ctx, x + ((w * 0.22 + time * 10) % (w + 140)) - 70, y + h * 0.2, 1.0, cloudAlpha);
  drawCloud(ctx, x + ((w * 0.66 + time * 7) % (w + 140)) - 70, y + h * 0.32, 0.78, cloudAlpha);

  if (mood === 'coastal') {
    // Ocean & Golden Sandy Beach!
    const seaGrad = ctx.createLinearGradient(0, y + h * 0.56, 0, y + h * 0.78);
    seaGrad.addColorStop(0, '#0284c7');
    seaGrad.addColorStop(1, '#22d3ee');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(x, y + h * 0.56, w, h * 0.22);

    // Gentle animated foam waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 24) {
      const wy = y + h * 0.74 + Math.sin(wx * 0.04 + time * 3) * 4;
      if (wx === x) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Warm golden sand foreground
    const sandGrad = ctx.createLinearGradient(0, y + h * 0.72, 0, y + h);
    sandGrad.addColorStop(0, '#fde68a');
    sandGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sandGrad;
    ctx.fillRect(x, y + h * 0.74, w, h * 0.28);
    return;
  }

  // Rolling lush summer hills
  const farHill = mood === 'night' ? '#1e3a2f' : mood === 'twilight' ? '#36584b' : '#65b867';
  const nearLawn = mood === 'night' ? '#162d23' : mood === 'twilight' ? '#274737' : '#4fa649';

  ctx.fillStyle = farHill;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.7);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.56, x + w * 0.7, y + h * 0.66);
  ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.72, x + w, y + h * 0.63);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = nearLawn;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.74);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.68, x + w, y + h * 0.76);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Backyard Oak Tree & Cozy Wooden Treehouse on left side of yard!
  drawBackyardTreehouse(ctx, x + w * 0.14, y + h * 0.76, mood, time);
}

function getSkyPalette(mood: SkyMood): { top: string; bottom: string } {
  switch (mood) {
    case 'morning':
      return { top: '#38bdf8', bottom: '#bae6fd' };
    case 'sunny':
      return { top: '#0ea5e9', bottom: '#e0f2fe' };
    case 'hot':
      return { top: '#0284c7', bottom: '#fef08a' };
    case 'breezy':
      return { top: '#2563eb', bottom: '#a5f3fc' };
    case 'twilight':
      return { top: '#312e81', bottom: '#f97316' };
    case 'coastal':
      return { top: '#0284c7', bottom: '#bae6fd' };
    case 'night':
      return { top: '#0f172a', bottom: '#1e1b4b' };
    case 'discovery':
      return { top: '#38bdf8', bottom: '#fde68a' };
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.arc(24, -6, 28, 0, Math.PI * 2);
  ctx.arc(52, 0, 22, 0, Math.PI * 2);
  ctx.arc(26, 10, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackyardTreehouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mood: SkyMood,
  time: number,
): void {
  const dark = mood === 'night' ? 0.5 : mood === 'twilight' ? 0.3 : 0;
  ctx.save();
  ctx.translate(x, y);

  // Trunk
  ctx.fillStyle = lerpColor('#784421', '#382214', dark);
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-14, -145);
  ctx.lineTo(14, -145);
  ctx.lineTo(24, 0);
  ctx.closePath();
  ctx.fill();

  // Wooden treehouse platform & cozy cabin
  ctx.fillStyle = lerpColor('#b45309', '#522c12', dark);
  ctx.fillRect(-46, -135, 92, 10);
  ctx.fillStyle = lerpColor('#d97706', '#6b3b18', dark);
  ctx.fillRect(-34, -172, 68, 38);

  // Warm little lit window inside treehouse at dusk/night!
  ctx.fillStyle = mood === 'night' || mood === 'twilight' ? '#fef08a' : '#38bdf8';
  ctx.fillRect(-10, -162, 20, 16);

  // Treehouse roof
  ctx.fillStyle = lerpColor('#991b1b', '#451212', dark);
  ctx.beginPath();
  ctx.moveTo(-42, -172);
  ctx.lineTo(0, -198);
  ctx.lineTo(42, -172);
  ctx.closePath();
  ctx.fill();

  // Lush leafy canopy with gentle breeze sway
  const sway = Math.sin(time * 1.5) * 3;
  const leafDark = lerpColor('#15803d', '#0f3320', dark);
  const leafBright = lerpColor('#4ade80', '#1d5e37', dark);

  ctx.fillStyle = leafDark;
  ctx.beginPath();
  ctx.arc(-44 + sway, -185, 42, 0, Math.PI * 2);
  ctx.arc(46 + sway, -182, 40, 0, Math.PI * 2);
  ctx.arc(0 + sway, -214, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = leafBright;
  ctx.beginPath();
  ctx.arc(-32 + sway, -198, 28, 0, Math.PI * 2);
  ctx.arc(28 + sway, -196, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWindowFrame(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  mood: SkyMood,
): void {
  const { x, y, w, h } = rect;
  const dark = getRoomDarkness(mood);
  const trim = lerpColor('#fef9ef', '#64748b', dark);
  const trimShadow = lerpColor('#d6cfc2', '#334155', dark);

  ctx.save();
  // Outer window casing
  ctx.strokeStyle = trim;
  ctx.lineWidth = 18;
  ctx.strokeRect(x, y, w, h);

  ctx.strokeStyle = trimShadow;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);

  // Subtle center vertical mullion bar (thin so boy is never obscured)
  ctx.fillStyle = trim;
  ctx.fillRect(x + w * 0.5 - 5, y, 10, h);

  // Warm wooden window sill
  ctx.fillStyle = lerpColor('#c7834b', '#52341d', dark);
  drawRoundedRect(ctx, x - 20, y + h - 4, w + 40, 22, 6);
  ctx.fill();
  ctx.restore();
}

function drawDeskSurface(ctx: CanvasRenderingContext2D, topY: number, mood: SkyMood): void {
  const dark = getRoomDarkness(mood);
  const woodLight = lerpColor('#d89457', '#5e3c22', dark);
  const woodDark = lerpColor('#a86631', '#3d2514', dark);

  const grad = ctx.createLinearGradient(0, topY, 0, LOGICAL_HEIGHT);
  grad.addColorStop(0, woodLight);
  grad.addColorStop(0.25, woodDark);
  grad.addColorStop(1, '#29170b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, LOGICAL_WIDTH, LOGICAL_HEIGHT - topY);

  // Desk edge bevel
  ctx.fillStyle = 'rgba(255, 240, 210, 0.18)';
  ctx.fillRect(0, topY, LOGICAL_WIDTH, 4);

  // Cute yellow #2 pencil resting neatly on far right edge of desk
  ctx.save();
  ctx.translate(970, topY + 112);
  ctx.rotate(0.14);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 84, 7);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(-9, 0, 9, 7);
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.moveTo(84, 0);
  ctx.lineTo(95, 3.5);
  ctx.lineTo(84, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(91, 2);
  ctx.lineTo(95, 3.5);
  ctx.lineTo(91, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackpackBack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  wideOpen: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft drop shadow on desk
  ctx.fillStyle = 'rgba(15, 10, 5, 0.45)';
  ctx.beginPath();
  ctx.ellipse(6, 98, 178, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top red canvas loop handle
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -172, 26, Math.PI, 0);
  ctx.stroke();

  // Main Backpack Body (Navy canvas with Pixar 3D gradient & stitching)
  const bodyGrad = ctx.createRadialGradient(-45, -100, 20, 0, -40, 220);
  bodyGrad.addColorStop(0, '#3b5998');
  bodyGrad.addColorStop(0.55, '#1e3a6d');
  bodyGrad.addColorStop(1, '#0f1d3d');
  ctx.fillStyle = bodyGrad;
  drawRoundedRect(ctx, -155, -165, 310, 265, 68);
  ctx.fill();

  // Crimson side accent panel & red shoulder strap peeking out
  ctx.fillStyle = '#b91c1c';
  drawRoundedRect(ctx, -165, -45, 28, 115, 14);
  ctx.fill();

  // Sticking out of main upper zipper: Blue "MATH" spiral notebook!
  ctx.save();
  ctx.translate(-54, -142);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#0284c7';
  drawRoundedRect(ctx, -38, -42, 86, 94, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-26, -24, 52, 18);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 12px ui-rounded, system-ui, sans-serif';
  ctx.fillText('MATH', -19, -11);
  ctx.restore();

  // Dark cozy cavernous interior of the open front pocket!
  const openLift = wideOpen ? 18 : 0;
  const caveGrad = ctx.createLinearGradient(0, -125 - openLift, 0, 75);
  caveGrad.addColorStop(0, '#090e1c');
  caveGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = caveGrad;
  ctx.beginPath();
  ctx.ellipse(6, -25 - openLift * 0.4, 134, 98 + openLift * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gleaming metallic zipper teeth lining the open rim
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.ellipse(6, -25 - openLift * 0.4, 136, 100 + openLift * 0.4, 0, Math.PI * 0.92, Math.PI * 2.08);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawBackpackFrontFlap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Lower crimson-and-navy front pocket flap hanging open toward the viewer!
  const flapGrad = ctx.createLinearGradient(0, 12, 0, 102);
  flapGrad.addColorStop(0, '#dc2626');
  flapGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = flapGrad;
  ctx.beginPath();
  ctx.moveTo(-128, 12);
  ctx.quadraticCurveTo(6, 36, 140, 12);
  ctx.quadraticCurveTo(146, 84, 96, 98);
  ctx.quadraticCurveTo(6, 108, -90, 98);
  ctx.quadraticCurveTo(-136, 84, -128, 12);
  ctx.closePath();
  ctx.fill();

  // Tan leather diamond patch on pocket flap
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(54, 46, 34, 24, 5);
  ctx.fill();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.strokeRect(61, 53, 20, 10);

  // Dashed canvas seam
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(-116, 22);
  ctx.quadraticCurveTo(6, 44, 128, 22);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawSunbeams(ctx: CanvasRenderingContext2D, time: number, mood: SkyMood): void {
  if (mood === 'night') return;

  ctx.save();
  const beamColor =
    mood === 'twilight' ? 'rgba(251, 146, 60, 0.11)' : 'rgba(255, 248, 205, 0.16)';

  ctx.fillStyle = beamColor;
  ctx.beginPath();
  ctx.moveTo(640, 58);
  ctx.lineTo(1180, 58);
  ctx.lineTo(540, LOGICAL_HEIGHT);
  ctx.lineTo(80, LOGICAL_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Gentle floating dust motes in the sunbeam!
  for (const m of DUST_MOTES) {
    const mx = (m.x + time * m.speed * 0.4) % LOGICAL_WIDTH;
    const my = (m.y + Math.sin(time + m.phase) * 18 + LOGICAL_HEIGHT) % LOGICAL_HEIGHT;
    const alpha = 0.2 + 0.25 * Math.sin(time * 1.8 + m.phase);
    ctx.fillStyle = `rgba(255, 250, 220, ${alpha})`;
    ctx.beginPath();
    ctx.arc(mx, my, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
