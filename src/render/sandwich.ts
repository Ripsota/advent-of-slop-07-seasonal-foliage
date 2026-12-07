import type { DecayState, SandwichRecipe } from '../types';
import { clamp, lerp, lerpColor, mulberry32, rgba } from './color';

export interface SandwichAnimState {
  time: number;
  lookTargetX: number;
  lookTargetY: number;
  excitement: number; // 0..1 when boy does cool stunt
  bounceBoost: number; // 0..1 click/drop squash-stretch
  isDiscovery: boolean;
}

interface MoldSpot {
  rx: number; // -1..1 relative X
  ry: number; // -1..1 relative Y
  r: number;
  seed: number;
  layer: 'crust' | 'filling' | 'top';
  tone: 0 | 1 | 2;
}

const MOLD_SPOTS: MoldSpot[] = (() => {
  const rng = mulberry32(20261207);
  const spots: MoldSpot[] = [];
  for (let i = 0; i < 34; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * 0.92;
    spots.push({
      rx: Math.cos(angle) * dist,
      ry: Math.sin(angle) * dist,
      r: 7 + rng() * 14,
      seed: Math.floor(rng() * 100000),
      layer: i < 14 ? 'top' : i < 24 ? 'filling' : 'crust',
      tone: (i % 3) as 0 | 1 | 2,
    });
  }
  return spots;
})();

export function drawSandwich(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  recipe: SandwichRecipe,
  decay: DecayState,
  anim: SandwichAnimState,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Living breathing & happy bounce (Pixar squash-and-stretch!)
  const happyBob = Math.sin(anim.time * 3.1) * (1.8 + anim.excitement * 2.5);
  const giggle = anim.bounceBoost * Math.sin(anim.time * 22);
  const stretchY =
    1 +
    Math.sin(anim.time * 3.1) * 0.018 +
    anim.bounceBoost * 0.12 * Math.cos(anim.time * 18) -
    decay.breadSlump * 0.14;
  const stretchX = 1 / Math.sqrt(Math.max(0.7, stretchY));

  // 1. Crinkled Foil Wrapper & Moisture Pool beneath sandwich
  drawFoilWrapper(ctx, decay, anim.time);

  // Subtle lean as the summer goes on (and happy tilt toward the boy)
  const slumpTilt = decay.breadSlump * 0.055 + giggle * 0.05;
  ctx.translate(0, happyBob + decay.breadSlump * 8);
  ctx.rotate(slumpTilt);
  ctx.scale(stretchX, stretchY);

  // Soft ground ambient occlusion under bottom bread
  const aoGrad = ctx.createRadialGradient(0, 38, 12, 0, 38, 92);
  aoGrad.addColorStop(0, 'rgba(20, 14, 10, 0.42)');
  aoGrad.addColorStop(1, 'rgba(20, 14, 10, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(0, 38, 88, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Bottom Bread Slice
  drawBottomBread(ctx, recipe, decay);

  // 3. Sandwich Fillings (layered bottom-to-top with ingredient-specific decay!)
  drawExtrasBottom(ctx, recipe, decay, anim.time);
  drawMainFilling(ctx, recipe, decay);
  drawCheeseLayer(ctx, recipe, decay);
  drawExtrasTop(ctx, recipe, decay, anim.time);

  // 4. Top Bread Dome / Slice (with Pixar 3D shading + slump)
  drawTopBread(ctx, recipe, decay);

  // 5. Lush Fuzzy Mold Colonies ("Seasonal Foliage")
  if (decay.moldCoverage > 0.02) {
    drawMoldColonies(ctx, recipe, decay, anim.time);
  }

  // 6. Jaunty Little Toadstool Sprout in Late August!
  if (decay.mushroomHeight > 0.02) {
    drawTopMushroom(ctx, decay, anim.time);
  }

  // 7. Expressive Pixar Human Face (Big tracking eyes, rosy cheeks, delighted smile!)
  drawPixarFace(ctx, cx, cy, scale, recipe, decay, anim);

  // 8. Cute Cartoon Aroma Wisps & Floating Spore Sparkles / Hearts
  drawAtmosphereAndHearts(ctx, decay, anim);

  ctx.restore();
}

function drawFoilWrapper(ctx: CanvasRenderingContext2D, decay: DecayState, time: number): void {
  ctx.save();
  // Moisture / juice puddle seeping out onto foil
  if (decay.moisturePool > 0.03) {
    const pRadius = 46 + decay.moisturePool * 44;
    const poolGrad = ctx.createRadialGradient(8, 38, 8, 8, 38, pRadius);
    poolGrad.addColorStop(0, decay.palette.juiceTint);
    poolGrad.addColorStop(0.7, decay.palette.juiceTint);
    poolGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(8, 40, pRadius, pRadius * 0.34, 0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  // Foil sheet folded loosely open around the bottom
  const foilGrad = ctx.createLinearGradient(-105, 18, 105, 58);
  foilGrad.addColorStop(0, '#cfd8e3');
  foilGrad.addColorStop(0.32, '#f8fafc');
  foilGrad.addColorStop(0.55, '#a8b5c4');
  foilGrad.addColorStop(0.8, '#eef2f6');
  foilGrad.addColorStop(1, '#94a3b8');

  ctx.fillStyle = foilGrad;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-102, 24);
  ctx.lineTo(-82, 52);
  ctx.quadraticCurveTo(-22, 62, 18, 56);
  ctx.quadraticCurveTo(68, 60, 102, 44);
  ctx.lineTo(108, 22);
  ctx.lineTo(74, 30);
  ctx.lineTo(-76, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crinkle facet lines on foil
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-78, 36);
  ctx.lineTo(-42, 49);
  ctx.lineTo(-10, 41);
  ctx.lineTo(28, 52);
  ctx.lineTo(72, 37);
  ctx.stroke();

  // Subtle foil glint
  const glint = 0.25 + 0.15 * Math.sin(time * 2.2);
  ctx.fillStyle = `rgba(255, 255, 255, ${glint})`;
  ctx.beginPath();
  ctx.ellipse(-45, 43, 18, 4, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function getBreadColors(recipe: SandwichRecipe, decay: DecayState) {
  const s = decay.breadStale;
  if (recipe.bread === 'rye') {
    return {
      crust: lerpColor('#7a4b2a', '#4f3823', s),
      crustLight: lerpColor('#a86c3e', '#6d4e31', s),
      crumb: lerpColor('#c99d6b', '#8e7753', s),
      crumbShadow: lerpColor('#9b7146', '#69573b', s),
    };
  }
  if (recipe.bread === 'brioche') {
    return {
      crust: lerpColor('#d97d26', '#8d5b2c', s),
      crustLight: lerpColor('#f9b956', '#b88248', s),
      crumb: lerpColor('#ffe39c', '#bfb07a', s),
      crumbShadow: lerpColor('#e8be66', '#928558', s),
    };
  }
  // Classic white
  return {
    crust: lerpColor('#d28d46', '#866944', s),
    crustLight: lerpColor('#efb268', '#a8875b', s),
    crumb: lerpColor('#fff4da', '#c1bea0', s),
    crumbShadow: lerpColor('#ebd4ab', '#989477', s),
  };
}

function drawBottomBread(ctx: CanvasRenderingContext2D, recipe: SandwichRecipe, decay: DecayState): void {
  const colors = getBreadColors(recipe, decay);
  const w = recipe.bread === 'brioche' ? 86 : 82;
  const squish = decay.breadSlump * 4;

  ctx.save();
  // Outer crust rim
  const crustGrad = ctx.createLinearGradient(-w, 12, w, 40);
  crustGrad.addColorStop(0, colors.crustLight);
  crustGrad.addColorStop(0.5, colors.crust);
  crustGrad.addColorStop(1, '#4a311d');
  ctx.fillStyle = crustGrad;
  ctx.beginPath();
  ctx.moveTo(-w, 18 + squish);
  ctx.quadraticCurveTo(-w + 4, 42, 0, 42);
  ctx.quadraticCurveTo(w - 4, 42, w, 18 + squish);
  ctx.quadraticCurveTo(0, 26 + squish, -w, 18 + squish);
  ctx.fill();

  // Crumb upper edge
  ctx.fillStyle = colors.crumb;
  ctx.beginPath();
  ctx.ellipse(0, 17 + squish, w - 4, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tomato bleed stain on bottom bread crumb
  if (recipe.extras.includes('tomato') && decay.tomatoShrink > 0.1) {
    ctx.fillStyle = rgba('#be2832', decay.tomatoShrink * 0.35);
    ctx.beginPath();
    ctx.ellipse(-18, 18 + squish, 28, 6, 0.05, 0, Math.PI * 2);
    ctx.ellipse(24, 19 + squish, 22, 5, -0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMainFilling(ctx: CanvasRenderingContext2D, recipe: SandwichRecipe, decay: DecayState): void {
  ctx.save();
  const curl = decay.fillingCurl;
  const dis = decay.fillingDiscolor;

  if (recipe.filling === 'bologna') {
    // Two thick bouncy bologna slices that curl up at the edges and shift to olive-pink
    const baseColor = lerpColor('#f2858b', '#988c75', dis);
    const rimColor = lerpColor('#d45d66', '#676449', dis);
    for (let s = 0; s < 2; s++) {
      const yOff = 12 - s * 7;
      const curlUp = curl * (s === 0 ? 7 : -6);
      ctx.fillStyle = s === 0 ? rimColor : baseColor;
      ctx.beginPath();
      ctx.moveTo(-84, yOff - curlUp);
      ctx.bezierCurveTo(-40, yOff + 8, 40, yOff + 8, 84, yOff - curlUp * 0.9);
      ctx.bezierCurveTo(88, yOff + 10, 40, yOff + 16, 0, yOff + 15);
      ctx.bezierCurveTo(-45, yOff + 16, -88, yOff + 10, -84, yOff - curlUp);
      ctx.fill();

      // Cute bologna speckles
      ctx.fillStyle = rgba('#ffe4e6', 0.5 * (1 - dis * 0.6));
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath();
        ctx.arc(k * 20 + s * 6, yOff + 7, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (recipe.filling === 'tuna') {
    // Creamy bumpy tuna mound that turns seafoam-olive and oozes
    const tunaColor = lerpColor('#ebb8a4', '#9aa678', dis);
    const tunaShadow = lerpColor('#c98c76', '#6d784f', dis);
    const grad = ctx.createLinearGradient(0, -4, 0, 20);
    grad.addColorStop(0, tunaColor);
    grad.addColorStop(1, tunaShadow);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-80, 14);
    for (let i = -72; i <= 72; i += 16) {
      const bump = Math.sin(i * 0.25) * 4 + (i % 32 === 0 ? -3 : 2);
      ctx.quadraticCurveTo(i, 2 + bump + curl * 4, i + 16, 12);
    }
    ctx.lineTo(80, 17);
    ctx.quadraticCurveTo(0, 24, -80, 17);
    ctx.closePath();
    ctx.fill();

    // Little celery specks turning dark olive
    ctx.fillStyle = lerpColor('#78c850', '#485729', dis);
    for (let c = -54; c <= 54; c += 22) {
      ctx.fillRect(c, 9 + (c % 3), 5, 3);
    }
  } else if (recipe.filling === 'pbj') {
    // Rich Peanut Butter layer + Dripping Berry Jam!
    const pbColor = lerpColor('#c87b32', '#9b602a', dis);
    ctx.fillStyle = pbColor;
    ctx.beginPath();
    ctx.ellipse(0, 12, 79, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dry canyon cracks on PB as summer heats up
    if (curl > 0.25) {
      ctx.strokeStyle = rgba('#5c3412', curl * 0.65);
      ctx.lineWidth = 1.4;
      for (let x = -52; x <= 52; x += 26) {
        ctx.beginPath();
        ctx.moveTo(x, 8);
        ctx.lineTo(x + 4, 14);
        ctx.lineTo(x - 2, 18);
        ctx.stroke();
      }
    }

    // Glossy Berry Jam ribbons & drips
    const jamColor = lerpColor('#b51d52', '#5f1d4e', dis);
    ctx.fillStyle = jamColor;
    ctx.beginPath();
    ctx.moveTo(-74, 8);
    ctx.quadraticCurveTo(-45, 2, -28, 12);
    ctx.quadraticCurveTo(-15, 22, -6, 9);
    ctx.quadraticCurveTo(18, 3, 34, 15);
    ctx.quadraticCurveTo(55, 21, 74, 8);
    ctx.lineTo(72, 13);
    ctx.quadraticCurveTo(0, 20, -72, 13);
    ctx.closePath();
    ctx.fill();

    // Sparkling fermented sugar crystals on late summer jam!
    if (dis > 0.45) {
      ctx.fillStyle = rgba('#d4f5dd', (dis - 0.45) * 1.5);
      for (let x = -48; x <= 48; x += 19) {
        ctx.beginPath();
        ctx.arc(x, 12 + (x % 4), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Roast Turkey folded ribbons
    const turkeyColor = lerpColor('#f2dec9', '#a69a7c', dis);
    const turkeyEdge = lerpColor('#c49a73', '#6e5e44', dis);
    for (let fold = 0; fold < 3; fold++) {
      const y = 14 - fold * 4;
      const wave = curl * 5;
      ctx.fillStyle = fold % 2 === 0 ? turkeyColor : turkeyEdge;
      ctx.beginPath();
      ctx.moveTo(-82 + fold * 4, y);
      ctx.bezierCurveTo(-40, y - 8 - wave, -10, y + 8 + wave, 22, y - 5);
      ctx.bezierCurveTo(50, y + 6 + wave, 70, y - 4 - wave, 82 - fold * 4, y);
      ctx.lineTo(80 - fold * 4, y + 7);
      ctx.quadraticCurveTo(0, y + 13, -80 + fold * 4, y + 7);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCheeseLayer(ctx: CanvasRenderingContext2D, recipe: SandwichRecipe, decay: DecayState): void {
  if (recipe.cheese === 'none') return;
  ctx.save();
  const melt = decay.breadSlump * 0.7 + decay.fillingCurl * 0.4;
  const dis = decay.fillingDiscolor;

  if (recipe.cheese === 'cheddar') {
    const color = lerpColor('#ffaa1d', '#b88524', dis);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-78, 4);
    ctx.lineTo(78, 4);
    ctx.lineTo(66, 15 + melt * 8);
    ctx.quadraticCurveTo(22, 11, 2, 24 + melt * 10);
    ctx.quadraticCurveTo(-28, 12, -62, 16 + melt * 7);
    ctx.closePath();
    ctx.fill();

    // Sweating golden oil droplets in July heat!
    if (decay.moisturePool > 0.15) {
      ctx.fillStyle = 'rgba(255, 225, 110, 0.85)';
      ctx.beginPath();
      ctx.arc(-28, 11, 2.6, 0, Math.PI * 2);
      ctx.arc(34, 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Turquoise veining on aged cheddar
    if (decay.moldCoverage > 0.3) {
      ctx.strokeStyle = rgba('#259b9a', (decay.moldCoverage - 0.3) * 1.1);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 9);
      ctx.lineTo(0, 18);
      ctx.lineTo(14, 11);
      ctx.stroke();
    }
  } else if (recipe.cheese === 'swiss') {
    const color = lerpColor('#fce786', '#b8aa64', dis);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-76, 4);
    ctx.lineTo(76, 4);
    ctx.lineTo(70, 17 + melt * 6);
    ctx.quadraticCurveTo(0, 21 + melt * 6, -70, 17 + melt * 6);
    ctx.closePath();
    ctx.fill();

    // Classic Swiss holes + emerald mold rings around the holes!
    const holes = [-42, -12, 22, 48];
    for (const hx of holes) {
      if (decay.moldCoverage > 0.2) {
        ctx.strokeStyle = rgba(decay.palette.primary, (decay.moldCoverage - 0.2) * 1.2);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hx, 11, 5.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(70, 52, 28, 0.45)';
      ctx.beginPath();
      ctx.arc(hx, 11, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Fresh Mozzarella pillowy rounds
    const color = lerpColor('#fffdf7', '#b6beb0', dis);
    ctx.fillStyle = color;
    for (const mx of [-42, 0, 42]) {
      ctx.beginPath();
      ctx.ellipse(mx, 9 + melt * 3, 27, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawExtrasBottom(
  ctx: CanvasRenderingContext2D,
  recipe: SandwichRecipe,
  decay: DecayState,
  time: number,
): void {
  if (!recipe.extras.includes('lettuce')) return;
  ctx.save();
  const wilt = decay.lettuceWilt;
  const lettuceColor = lerpColor('#52c948', '#425925', wilt);
  const lettuceEdge = lerpColor('#8be36b', '#5d7334', wilt);

  ctx.fillStyle = lettuceColor;
  ctx.strokeStyle = lettuceEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-88, 12);
  for (let i = -80; i <= 80; i += 20) {
    const droop = wilt * 15 * (0.6 + 0.4 * Math.sin(i));
    const sway = Math.sin(time * 2 + i) * 1.2;
    ctx.quadraticCurveTo(i - 8, 22 + droop, i + 10 + sway, 14 + droop * 0.5);
  }
  ctx.lineTo(88, 10);
  ctx.lineTo(-88, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawExtrasTop(
  ctx: CanvasRenderingContext2D,
  recipe: SandwichRecipe,
  decay: DecayState,
  time: number,
): void {
  ctx.save();
  // Tomato slices
  if (recipe.extras.includes('tomato')) {
    const shrink = decay.tomatoShrink;
    const red = lerpColor('#ef3d37', '#7b302b', shrink);
    const seedBg = lerpColor('#ff8c66', '#8d5539', shrink);
    const rx = 27 * (1 - shrink * 0.25);
    const ry = 7.5 * (1 - shrink * 0.3);
    for (const tx of [-38, 36]) {
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.ellipse(tx, 3 + shrink * 3, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = seedBg;
      ctx.beginPath();
      ctx.ellipse(tx, 2.5 + shrink * 3, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pickles (stay crisp longest thanks to vinegar!)
  if (recipe.extras.includes('pickles')) {
    const wr = decay.pickleWrinkle;
    const pColor = lerpColor('#68b836', '#698532', wr);
    const pRim = lerpColor('#3f7d20', '#485921', wr);
    for (const px of [-54, 0, 54]) {
      ctx.fillStyle = pRim;
      ctx.beginPath();
      ctx.ellipse(px, 2 + wr * 2, 18 * (1 - wr * 0.18), 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.ellipse(px, 1.5 + wr * 2, 14 * (1 - wr * 0.18), 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Creamy Mayo
  if (recipe.extras.includes('mayo')) {
    const sep = decay.condimentSeparate;
    ctx.fillStyle = lerpColor('#fffdf0', '#d8cb8c', sep);
    for (const mx of [-46, -12, 22, 52]) {
      ctx.beginPath();
      ctx.ellipse(mx, 1 + sep * 3, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tangy Mustard squiggle
  if (recipe.extras.includes('mustard')) {
    const sep = decay.condimentSeparate;
    ctx.strokeStyle = lerpColor('#f5be18', '#96771e', sep);
    ctx.lineWidth = 4.2 - sep * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, 3);
    for (let x = -48; x <= 64; x += 16) {
      ctx.quadraticCurveTo(x - 8, (x % 32 === 0 ? -3 : 6) + Math.sin(time + x) * 0.3, x, 3);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawTopBread(ctx: CanvasRenderingContext2D, recipe: SandwichRecipe, decay: DecayState): void {
  const colors = getBreadColors(recipe, decay);
  const slump = decay.breadSlump;
  const isBrioche = recipe.bread === 'brioche';
  const isRye = recipe.bread === 'rye';

  const w = isBrioche ? 86 : 82;
  const domeHeight = (isBrioche ? 64 : isRye ? 56 : 54) * (1 - slump * 0.24);

  ctx.save();
  // Crumb underside lip
  ctx.fillStyle = colors.crumbShadow;
  ctx.beginPath();
  ctx.ellipse(0, 1, w - 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main 3D Pixar-shaded top dome
  const domeGrad = ctx.createRadialGradient(-28, -domeHeight * 0.65, 8, 0, -domeHeight * 0.3, w * 1.25);
  domeGrad.addColorStop(0, colors.crustLight);
  domeGrad.addColorStop(0.55, colors.crust);
  domeGrad.addColorStop(1, '#3b2412');

  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(-w, 0);
  if (isBrioche) {
    ctx.bezierCurveTo(-w - 4, -domeHeight * 0.85, -36, -domeHeight * 1.15, 0, -domeHeight * 1.12);
    ctx.bezierCurveTo(36, -domeHeight * 1.15, w + 4, -domeHeight * 0.85, w, 0);
  } else if (isRye) {
    ctx.bezierCurveTo(-w, -domeHeight * 0.9, -46, -domeHeight * 1.05, 0, -domeHeight * 1.02);
    ctx.bezierCurveTo(46, -domeHeight * 1.05, w, -domeHeight * 0.9, w, 0);
  } else {
    // Classic loaf top with gentle rounded shoulders
    ctx.bezierCurveTo(-w - 2, -domeHeight * 0.95, -48, -domeHeight, 0, -domeHeight * 0.96);
    ctx.bezierCurveTo(48, -domeHeight, w + 2, -domeHeight * 0.95, w, 0);
  }
  ctx.quadraticCurveTo(0, 9, -w, 0);
  ctx.closePath();
  ctx.fill();

  // Warm Pixar top-left glossy specular highlight (fades slightly as bread goes stale)
  ctx.fillStyle = `rgba(255, 246, 220, ${(isBrioche ? 0.34 : 0.2) * (1 - decay.breadStale * 0.65)})`;
  ctx.beginPath();
  ctx.ellipse(-28, -domeHeight * 0.68, 30, 10, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Seeded Rye toasted sesame/caraway seeds!
  if (isRye) {
    const rng = mulberry32(88421);
    for (let i = 0; i < 24; i++) {
      const sx = (rng() - 0.5) * 130;
      const sy = -10 - rng() * (domeHeight * 0.72);
      const rot = rng() * Math.PI;
      ctx.fillStyle = i % 3 === 0 ? '#3a2718' : '#f2deb3';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 1.4, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMoldColonies(
  ctx: CanvasRenderingContext2D,
  recipe: SandwichRecipe,
  decay: DecayState,
  time: number,
): void {
  const cov = decay.moldCoverage;
  const fuzz = decay.moldFuzzLength;
  const pal = decay.palette;
  const domeH = (recipe.bread === 'brioche' ? 64 : 54) * (1 - decay.breadSlump * 0.24);

  ctx.save();
  // Active spot count grows smoothly with moldCoverage
  const activeCount = Math.floor(cov * MOLD_SPOTS.length);

  for (let i = 0; i < activeCount; i++) {
    const spot = MOLD_SPOTS[i]!;
    const localProgress = clamp((cov * MOLD_SPOTS.length - i) * 0.5, 0.15, 1);
    const sx = spot.rx * 66;
    const sy =
      spot.layer === 'top'
        ? -domeH * 0.45 + spot.ry * (domeH * 0.34)
        : spot.layer === 'filling'
          ? 8 + spot.ry * 9
          : 25 + spot.ry * 8;

    // Avoid covering the center of the eyes so the sandwich's loving expression stays crystal clear!
    if (Math.abs(sx + 18) < 17 && Math.abs(sy + 26) < 16) continue;
    if (Math.abs(sx - 20) < 17 && Math.abs(sy + 26) < 16) continue;

    const r = spot.r * (0.35 + localProgress * 0.72) * (0.75 + cov * 0.45);
    const coreColor = spot.tone === 0 ? pal.primary : spot.tone === 1 ? pal.secondary : pal.highlight;

    // Plush radial velvet colony base
    const grad = ctx.createRadialGradient(sx - r * 0.2, sy - r * 0.2, r * 0.1, sx, sy, r);
    grad.addColorStop(0, pal.fuzz);
    grad.addColorStop(0.55, coreColor);
    grad.addColorStop(1, rgba(pal.primary, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    // Velvety Pixar-style fuzzy cotton puffs & soft hyphae around the colony!
    if (fuzz > 0.08) {
      const rng = mulberry32(spot.seed);
      const puffs = Math.floor(4 + fuzz * 6);
      for (let p = 0; p < puffs; p++) {
        const ang = (p / puffs) * Math.PI * 2 + rng() * 0.6;
        const dist = r * (0.45 + rng() * 0.42);
        const px = sx + Math.cos(ang) * dist;
        const py = sy + Math.sin(ang) * dist;
        const pr = 2.6 + fuzz * (2.8 + rng() * 2.4);
        ctx.fillStyle = rgba(p % 2 === 0 ? pal.fuzz : coreColor, 0.55 * fuzz);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      const hairs = Math.floor(5 + fuzz * 7);
      ctx.strokeStyle = rgba(pal.fuzz, 0.38 * fuzz);
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      for (let h = 0; h < hairs; h++) {
        const ang = (h / hairs) * Math.PI * 2 + rng() * 0.4;
        const breeze = Math.sin(time * 2.2 + spot.seed + h) * 1.1;
        const len = r * (0.72 + fuzz * (0.28 + rng() * 0.22));
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang) * r * 0.55, sy + Math.sin(ang) * r * 0.55);
        ctx.lineTo(sx + Math.cos(ang) * len + breeze, sy + Math.sin(ang) * len);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawTopMushroom(ctx: CanvasRenderingContext2D, decay: DecayState, time: number): void {
  const h = decay.mushroomHeight;
  const pal = decay.palette;
  const domeH = 54 * (1 - decay.breadSlump * 0.24);
  const sway = Math.sin(time * 3.5) * 0.08;

  ctx.save();
  ctx.translate(-34, -domeH * 0.88);
  ctx.rotate(-0.18 + sway);
  ctx.scale(h, h);

  // Little cream stem
  ctx.fillStyle = '#f5ecd4';
  ctx.beginPath();
  ctx.moveTo(-4.5, 0);
  ctx.quadraticCurveTo(-5, -12, -3.5, -18);
  ctx.lineTo(3.5, -18);
  ctx.quadraticCurveTo(5, -12, 4.5, 0);
  ctx.closePath();
  ctx.fill();

  // Plump Pixar spotted toadstool cap
  const capGrad = ctx.createRadialGradient(-5, -26, 2, 0, -21, 18);
  capGrad.addColorStop(0, '#fff2d8');
  capGrad.addColorStop(0.35, pal.mushroomCap);
  capGrad.addColorStop(1, '#5d2b22');
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.ellipse(0, -19, 16, 10.5, 0, Math.PI, 0);
  ctx.quadraticCurveTo(16, -15, 0, -15);
  ctx.quadraticCurveTo(-16, -15, -16, -19);
  ctx.fill();

  // Cute spots
  ctx.fillStyle = pal.mushroomSpots;
  ctx.beginPath();
  ctx.arc(-6, -22, 2.6, 0, Math.PI * 2);
  ctx.arc(4, -24, 3.1, 0, Math.PI * 2);
  ctx.arc(9, -19, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPixarFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  recipe: SandwichRecipe,
  decay: DecayState,
  anim: SandwichAnimState,
): void {
  const domeH = (recipe.bread === 'brioche' ? 64 : 54) * (1 - decay.breadSlump * 0.24);
  const eyeY = -domeH * 0.44;
  const eyeSpacing = 19;

  // Eye gaze vector toward boy in the world!
  const dx = (anim.lookTargetX - cx) / Math.max(1, scale);
  const dy = (anim.lookTargetY - (cy + eyeY * scale)) / Math.max(1, scale);
  const dist = Math.hypot(dx, dy) || 1;
  const maxLook = 4.2;
  const lookX = (dx / dist) * Math.min(maxLook, dist * 0.03);
  const lookY = (dy / dist) * Math.min(maxLook * 0.75, dist * 0.025);

  // Natural blinking every ~3.4s, plus a cheeky happy wink on Discovery Day!
  const blinkCycle = anim.time % 3.6;
  const isBlinking = blinkCycle > 3.44;
  const discoveryWink = anim.isDiscovery && Math.sin(anim.time * 2.2) > 0.65;

  // Rosy crust cheeks (warm and affectionate!)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 118, 118, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-34, eyeY + 12, 9, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(34, eyeY + 12, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const side of [-1, 1] as const) {
    const ex = side * eyeSpacing;
    const winking = side === 1 && discoveryWink;
    const eyeR = 11.5;

    // Soft eye socket ambient occlusion
    ctx.fillStyle = 'rgba(65, 38, 18, 0.28)';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 1.5, eyeR + 2.5, eyeR + 2, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isBlinking || winking) {
      // Happy curved Pixar closed eye arch!
      ctx.strokeStyle = '#3d2414';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, eyeY + 3, eyeR * 0.78, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      // Glossy 3D sclera
      const scleraGrad = ctx.createRadialGradient(ex - 2, eyeY - 3, 2, ex, eyeY, eyeR);
      scleraGrad.addColorStop(0, '#ffffff');
      scleraGrad.addColorStop(0.78, '#f8fafc');
      scleraGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = scleraGrad;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR, eyeR * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm amber-hazel iris tracking the boy
      const ix = ex + lookX;
      const iy = eyeY + lookY;
      const irisGrad = ctx.createRadialGradient(ix, iy - 1, 1, ix, iy, 6.8);
      irisGrad.addColorStop(0, '#d97706');
      irisGrad.addColorStop(0.65, '#78350f');
      irisGrad.addColorStop(1, '#3b1a06');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(ix, iy, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#110a05';
      ctx.beginPath();
      ctx.arc(ix, iy, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Dual Pixar catchlights!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ix - 2.2, iy - 2.3, 2.2, 0, Math.PI * 2);
      ctx.arc(ix + 2.3, iy + 2.0, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive eyebrows lifted with fondness & excitement
    const browLift = anim.excitement * 3 + (anim.isDiscovery ? 2.5 : 0);
    ctx.strokeStyle = decay.moldCoverage > 0.55 ? decay.palette.fuzz : '#5c3317';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 8, eyeY - 14 - browLift);
    ctx.quadraticCurveTo(ex, eyeY - 18 - browLift, ex + 8, eyeY - 13.5 - browLift);
    ctx.stroke();
  }

  // Expressive beaming Pixar mouth!
  const mouthY = eyeY + 17;
  const openJoy = clamp(anim.excitement + anim.bounceBoost + (anim.isDiscovery ? 0.85 : 0), 0, 1);

  ctx.strokeStyle = '#472512';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  if (openJoy > 0.35) {
    // Delighted open beaming grin!
    const mouthW = 14 + openJoy * 4;
    const mouthH = 6 + openJoy * 6;
    ctx.fillStyle = '#6b1d26';
    ctx.beginPath();
    ctx.moveTo(-mouthW, mouthY);
    ctx.quadraticCurveTo(0, mouthY + 2, mouthW, mouthY);
    ctx.quadraticCurveTo(mouthW * 0.85, mouthY + mouthH * 1.6, 0, mouthY + mouthH * 1.6);
    ctx.quadraticCurveTo(-mouthW * 0.85, mouthY + mouthH * 1.6, -mouthW, mouthY);
    ctx.fill();
    ctx.stroke();

    // Cute little rosy tongue
    ctx.fillStyle = '#f47280';
    ctx.beginPath();
    ctx.ellipse(0, mouthY + mouthH * 1.05, mouthW * 0.48, mouthH * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Warm content smile watching his friend play
    ctx.beginPath();
    ctx.moveTo(-13, mouthY);
    ctx.quadraticCurveTo(0, mouthY + 11, 13, mouthY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAtmosphereAndHearts(
  ctx: CanvasRenderingContext2D,
  decay: DecayState,
  anim: SandwichAnimState,
): void {
  ctx.save();
  const time = anim.time;

  // Gentle cartoon green-gold stink/aroma ribbons (cute & comical, never gross)
  if (decay.stinkLevel > 0.08) {
    const wisps = decay.stinkLevel > 0.55 ? 3 : 2;
    for (let w = 0; w < wisps; w++) {
      const xBase = (w - (wisps - 1) / 2) * 34;
      const phase = time * 1.9 + w * 2.1;
      const alpha = decay.stinkLevel * (0.28 + 0.12 * Math.sin(phase));
      ctx.strokeStyle = rgba(decay.palette.highlight, alpha);
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(xBase, -46);
      for (let y = -52; y >= -92; y -= 8) {
        const wave = Math.sin(y * 0.12 - phase) * 8;
        ctx.lineTo(xBase + wave, y);
      }
      ctx.stroke();
    }
  }

  // Floating gentle spore sparkles
  if (decay.moldCoverage > 0.35) {
    for (let i = 0; i < 6; i++) {
      const cycle = ((time * 0.35 + i * 0.17) % 1);
      const sx = Math.sin(i * 4.1 + time * 1.2) * 58;
      const sy = -35 - cycle * 65;
      const alpha = Math.sin(cycle * Math.PI) * decay.moldCoverage * 0.7;
      ctx.fillStyle = rgba(decay.palette.fuzz, alpha);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Little warm golden heart floating up when watching the boy with pure pleasure!
  const heartCycle = (time * 0.42) % 1;
  if (anim.excitement > 0.15 || anim.isDiscovery || heartCycle < 0.75) {
    const hy = -62 - heartCycle * 36;
    const hx = 48 + Math.sin(heartCycle * 6) * 8;
    const hAlpha = Math.sin(heartCycle * Math.PI) * 0.85;
    const hScale = 0.55 + Math.sin(heartCycle * Math.PI) * 0.25;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(hScale, hScale);
    ctx.fillStyle = `rgba(255, 114, 133, ${hAlpha})`;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-12, -4, -14, -15, -5, -15);
    ctx.bezierCurveTo(0, -15, 0, -9, 0, -9);
    ctx.bezierCurveTo(0, -9, 0, -15, 5, -15);
    ctx.bezierCurveTo(14, -15, 12, -4, 0, 5);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
