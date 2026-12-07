import type {
  BreadId,
  CheeseId,
  DecayState,
  ExtraId,
  FillingId,
  IngredientOption,
  MoldPalette,
  SandwichRecipe,
  SummerChapter,
} from './types';

export const TOTAL_DAYS = 72;

export const BREAD_OPTIONS: IngredientOption<BreadId>[] = [
  {
    id: 'white',
    name: 'Classic White',
    tagline: 'Soft, pillowy, crustless-at-heart',
    decayHint: 'Squishes fast & grows fluffy snow-white and teal velvet puffs.',
    swatch: '#f6d89c',
  },
  {
    id: 'rye',
    name: 'Seeded Rye',
    tagline: 'Hearty crust with toasted seeds',
    decayHint: 'Holds shape longer, wrinkles deeply & sprouts a woodland toadstool.',
    swatch: '#9c683e',
  },
  {
    id: 'brioche',
    name: 'Golden Brioche',
    tagline: 'Glossy dome & buttery crumb',
    decayHint: 'Slumps dramatically into a cozy cushion with apricot & turquoise fuzz.',
    swatch: '#e89d3e',
  },
];

export const FILLING_OPTIONS: IngredientOption<FillingId>[] = [
  {
    id: 'bologna',
    name: 'Bologna & Ham',
    tagline: 'Thick pink deli slices',
    decayHint: 'Edges curl up like petals and bloom with pink-and-sage bullseye rings.',
    swatch: '#f08a8d',
  },
  {
    id: 'tuna',
    name: 'Tuna Salad',
    tagline: 'Creamy scoop with celery crunch',
    decayHint: 'Fastest bloom! Releases golden oil puddles & lush chartreuse-lime fur.',
    swatch: '#e6b8a2',
  },
  {
    id: 'pbj',
    name: 'PB & Jelly',
    tagline: 'Sticky peanut butter & berry jam',
    decayHint: 'Resists early rot, cracks like canyon clay & ferments jewel-toned crystals.',
    swatch: '#a63456',
  },
  {
    id: 'turkey',
    name: 'Roast Turkey',
    tagline: 'Folded deli ribbons',
    decayHint: 'Dries into wavy parchment edges while growing dense snow-mint fuzz.',
    swatch: '#e8cdb2',
  },
];

export const CHEESE_OPTIONS: IngredientOption<CheeseId>[] = [
  {
    id: 'cheddar',
    name: 'Sharp Cheddar',
    tagline: 'Bold golden-orange melt',
    decayHint: 'Sweats glossy July oil beads and grows bright turquoise blue veins.',
    swatch: '#f4a024',
  },
  {
    id: 'swiss',
    name: 'Holey Swiss',
    tagline: 'Classic cartoon cheese holes',
    decayHint: 'Grows tiny fuzzy emerald wreaths neatly circling every single hole.',
    swatch: '#f7df79',
  },
  {
    id: 'mozzarella',
    name: 'Fresh Mozzarella',
    tagline: 'Milky pillowy rounds',
    decayHint: 'Weeps milky moisture and wraps itself in cotton-cloud white fluff.',
    swatch: '#faf5ea',
  },
  {
    id: 'none',
    name: 'No Cheese',
    tagline: 'Keep it dairy-free',
    decayHint: 'Drier interior with slower early condensation inside the foil.',
    swatch: '#cbd5e1',
  },
];

export const EXTRA_OPTIONS: IngredientOption<ExtraId>[] = [
  {
    id: 'lettuce',
    name: 'Crisp Lettuce',
    tagline: 'Crunchy emerald ruffles',
    decayHint: 'Wilts into dramatic drooping olive-green bangs by mid-July.',
    swatch: '#4fb848',
  },
  {
    id: 'tomato',
    name: 'Juicy Tomato',
    tagline: 'Plump ruby slices',
    decayHint: 'Bleeds rosy juice stains into the bread & sprouts white-halo spots.',
    swatch: '#e53935',
  },
  {
    id: 'pickles',
    name: 'Dill Pickles',
    tagline: 'Vinegar-brined crunch',
    decayHint: 'Vinegar shields them till August, then they wrinkle with brine crystals!',
    swatch: '#7cb342',
  },
  {
    id: 'mayo',
    name: 'Creamy Mayo',
    tagline: 'Glossy swirl on top',
    decayHint: 'Separates into warm golden gloss & early custard-yellow fuzz.',
    swatch: '#fff7db',
  },
  {
    id: 'mustard',
    name: 'Tangy Mustard',
    tagline: 'Zesty yellow squiggle',
    decayHint: 'Dries into crackled ochre artist paint with olive polka-dots.',
    swatch: '#e0a812',
  },
];

export const SUMMER_CHAPTERS: SummerChapter[] = [
  {
    id: 'last-day',
    title: "School's Out!",
    dateLabel: 'June 21',
    startDay: 0,
    endDay: 4,
    skyMood: 'morning',
    caption: 'Last bell rings! Backpack lands by the sunny window—and our sandwich settles in for the show.',
  },
  {
    id: 'bmx-popsicle',
    title: 'BMX & Popsicles',
    dateLabel: 'Late June',
    startDay: 4,
    endDay: 15,
    skyMood: 'sunny',
    caption: 'Wheelies down the driveway with a cherry popsicle! The sandwich beams from the zipper pocket.',
  },
  {
    id: 'sprinkler-soccer',
    title: 'Sprinkler & Soccer',
    dateLabel: 'Early July',
    startDay: 15,
    endDay: 26,
    skyMood: 'hot',
    caption: 'July heatwaves! Sprinklers sparkle outside while the backpack turns into a cozy greenhouse.',
  },
  {
    id: 'treehouse-kite',
    title: 'Treehouse & Kite',
    dateLabel: 'Mid July',
    startDay: 26,
    endDay: 38,
    skyMood: 'breezy',
    caption: 'High in the oak treehouse flying a scarlet kite! First velvety spores sprout with pride.',
  },
  {
    id: 'firefly-dusk',
    title: 'Firefly Twilight',
    dateLabel: 'Late July',
    startDay: 38,
    endDay: 49,
    skyMood: 'twilight',
    caption: 'Chasing golden fireflies at dusk. Even the sandwich glows softly in admiration.',
  },
  {
    id: 'beach-sandcastle',
    title: 'Beach & Sandcastles',
    dateLabel: 'Early August',
    startDay: 49,
    endDay: 60,
    skyMood: 'coastal',
    caption: 'Ocean waves, sandcastles, and beach balls! Inside, lush seasonal foliage is in full bloom.',
  },
  {
    id: 'campout-stars',
    title: 'Backyard Campout',
    dateLabel: 'Late August',
    startDay: 60,
    endDay: 70,
    skyMood: 'night',
    caption: 'Marshmallows under the stars! Our fuzzy hero sports a proud little toadstool crown.',
  },
  {
    id: 'discovery',
    title: 'Discovery Day!',
    dateLabel: 'September 1',
    startDay: 70,
    endDay: 72,
    skyMood: 'discovery',
    caption: 'Time to pack for the new school year—he unzips the pocket and meets his summer masterpiece!',
  },
];

export const DEFAULT_RECIPE: SandwichRecipe = {
  bread: 'white',
  filling: 'bologna',
  cheese: 'cheddar',
  extras: ['lettuce', 'tomato', 'mustard'],
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export function getChapterForDay(day: number): SummerChapter {
  for (let i = SUMMER_CHAPTERS.length - 1; i >= 0; i--) {
    const ch = SUMMER_CHAPTERS[i];
    if (ch && day >= ch.startDay) return ch;
  }
  return SUMMER_CHAPTERS[0]!;
}

export function getMoldPalette(recipe: SandwichRecipe): MoldPalette {
  const palette: MoldPalette = {
    primary: '#3f8f7b',
    secondary: '#93c47d',
    fuzz: '#dff5e1',
    highlight: '#70c4b2',
    mushroomCap: '#e07a5f',
    mushroomSpots: '#fff4d6',
    juiceTint: 'rgba(218, 175, 72, 0.45)',
  };

  if (recipe.filling === 'tuna') {
    palette.primary = '#6ea832';
    palette.secondary = '#b7d957';
    palette.fuzz = '#e9f7b5';
    palette.highlight = '#9ee362';
    palette.mushroomCap = '#b5cc45';
    palette.juiceTint = 'rgba(182, 178, 62, 0.55)';
  } else if (recipe.filling === 'pbj') {
    palette.primary = '#5b4b8a';
    palette.secondary = '#4ea394';
    palette.fuzz = '#d9d0f5';
    palette.highlight = '#a57be8';
    palette.mushroomCap = '#9f4f8e';
    palette.juiceTint = 'rgba(150, 38, 88, 0.5)';
  } else if (recipe.filling === 'bologna') {
    palette.primary = '#4c947d';
    palette.secondary = '#d98a82';
    palette.fuzz = '#edf5e4';
    palette.highlight = '#84cbb5';
    palette.mushroomCap = '#df6c65';
  } else if (recipe.filling === 'turkey') {
    palette.primary = '#599c8e';
    palette.secondary = '#b8d8be';
    palette.fuzz = '#f2faf4';
    palette.highlight = '#8fd8c6';
    palette.mushroomCap = '#d49a59';
  }

  if (recipe.bread === 'rye') {
    palette.secondary = '#79873d';
    palette.mushroomCap = '#8c5332';
    palette.mushroomSpots = '#f3d9a4';
  } else if (recipe.bread === 'brioche') {
    palette.highlight = '#f0a65d';
    palette.mushroomCap = '#ec8c3c';
  }

  if (recipe.cheese === 'cheddar') {
    palette.highlight = '#3db5b0';
  } else if (recipe.cheese === 'mozzarella') {
    palette.fuzz = '#ffffff';
  }

  if (recipe.extras.includes('tomato')) {
    palette.juiceTint = 'rgba(196, 56, 62, 0.46)';
  }

  return palette;
}

export function computeDecayState(recipe: SandwichRecipe, day: number): DecayState {
  const clampedDay = Math.max(0, Math.min(TOTAL_DAYS, day));
  const progress = clampedDay / TOTAL_DAYS;

  const isTuna = recipe.filling === 'tuna';
  const isPbj = recipe.filling === 'pbj';
  const hasTomato = recipe.extras.includes('tomato');
  const hasMayo = recipe.extras.includes('mayo');
  const hasLettuce = recipe.extras.includes('lettuce');
  const hasPickles = recipe.extras.includes('pickles');
  const hasMustard = recipe.extras.includes('mustard');

  // Speed modifier per recipe: tuna + tomato + white bread blooms fastest; PB&J + pickles resists longest
  let speedMod = 1.0;
  if (isTuna) speedMod += 0.28;
  if (isPbj) speedMod -= 0.25;
  if (hasTomato) speedMod += 0.14;
  if (hasMayo) speedMod += 0.1;
  if (hasPickles) speedMod -= 0.1;
  if (recipe.cheese === 'mozzarella') speedMod += 0.08;
  if (recipe.cheese === 'none') speedMod -= 0.06;
  if (recipe.bread === 'rye') speedMod -= 0.08;

  const slumpMult = recipe.bread === 'brioche' ? 1.25 : recipe.bread === 'rye' ? 0.58 : 1.0;
  const breadSlump = smoothstep(5, 68, clampedDay) * slumpMult;
  const breadStale = smoothstep(4, 65, clampedDay);

  const moistureBase =
    (isTuna ? 0.48 : 0.12) +
    (hasTomato ? 0.36 : 0) +
    (hasMayo ? 0.22 : 0) +
    (recipe.cheese === 'mozzarella' ? 0.2 : 0) -
    (isPbj ? 0.32 : 0);
  const moisturePool = clamp01(smoothstep(6, 50, clampedDay) * Math.max(0.08, moistureBase));

  const fillingCurl = smoothstep(8, 60, clampedDay * (isPbj ? 0.72 : 1.05));
  const fillingDiscolor = smoothstep(6, 64, clampedDay * speedMod);

  const lettuceWilt = hasLettuce ? smoothstep(5, 42, clampedDay) : 0;
  const tomatoShrink = hasTomato ? smoothstep(7, 56, clampedDay) : 0;
  // Vinegar protects pickles until mid-summer!
  const pickleWrinkle = hasPickles ? smoothstep(32, 68, clampedDay) : 0;
  const condimentSeparate = hasMayo || hasMustard ? smoothstep(6, 46, clampedDay) : 0;

  const moldStart = isTuna ? 8 : isPbj ? 22 : 13;
  const moldCoverage = smoothstep(moldStart, 68, clampedDay * (0.9 + (speedMod - 1) * 0.65));
  const moldFuzzLength = smoothstep(moldStart + 8, 71, clampedDay * (0.92 + (speedMod - 1) * 0.55));

  const mushroomStart = recipe.bread === 'rye' ? 42 : isTuna ? 45 : isPbj ? 56 : 49;
  const mushroomHeight = smoothstep(mushroomStart, 70, clampedDay);

  const stinkLevel =
    smoothstep(18, 66, clampedDay) * (isTuna ? 1.0 : isPbj ? 0.42 : hasMayo || hasTomato ? 0.85 : 0.68);

  const palette = getMoldPalette(recipe);
  const { statusTag, diaryLine, ingredientBullet } = describeStage(recipe, clampedDay, {
    moldCoverage,
    mushroomHeight,
    lettuceWilt,
    pickleWrinkle,
  });

  return {
    day: clampedDay,
    progress,
    breadSlump,
    breadStale,
    moisturePool,
    fillingCurl,
    fillingDiscolor,
    lettuceWilt,
    tomatoShrink,
    pickleWrinkle,
    condimentSeparate,
    moldCoverage,
    moldFuzzLength,
    mushroomHeight,
    stinkLevel,
    palette,
    statusTag,
    diaryLine,
    ingredientBullet,
  };
}

function describeStage(
  recipe: SandwichRecipe,
  day: number,
  metrics: { moldCoverage: number; mushroomHeight: number; lettuceWilt: number; pickleWrinkle: number },
): { statusTag: string; diaryLine: string; ingredientBullet: string } {
  const breadLabel = BREAD_OPTIONS.find((b) => b.id === recipe.bread)?.name ?? 'Bread';
  const fillLabel = FILLING_OPTIONS.find((f) => f.id === recipe.filling)?.name ?? 'Filling';

  if (day < 4) {
    return {
      statusTag: 'Freshly Packed',
      diaryLine: '"Best last day of school EVER! Go get ’em, kid—I’ll guard the zipper pocket!"',
      ingredientBullet: `${breadLabel} + ${fillLabel} is crisp, warm, and cheering from the foil.`,
    };
  }
  if (day < 15) {
    return {
      statusTag: 'Warming Up',
      diaryLine: '"Look at that wheelie! Sure is getting toasty in this backpack, though."',
      ingredientBullet:
        recipe.extras.includes('lettuce')
          ? 'The crisp lettuce is starting to relax like beach hair in July.'
          : recipe.filling === 'tuna'
            ? 'Tuna salad is already releasing a suspiciously cozy summer aroma.'
            : 'The crust is softening gently in the afternoon window sun.',
    };
  }
  if (day < 26) {
    return {
      statusTag: 'Cozy Greenhouse',
      diaryLine: '"Splash through that sprinkler, buddy! Don’t mind me—just sweating a little cheddar."',
      ingredientBullet:
        recipe.cheese === 'cheddar'
          ? 'Sharp cheddar has draped into a glistening golden blanket.'
          : recipe.cheese === 'swiss'
            ? 'Tiny emerald specks are peeking around the Swiss cheese holes!'
            : recipe.filling === 'pbj'
              ? 'Peanut butter holds strong while the berry jelly starts bubbling happily.'
              : `${fillLabel} is curling gracefully at the corners.`,
    };
  }
  if (day < 38) {
    return {
      statusTag: 'First Foliage',
      diaryLine: '"Whoa, nice kite! Check me out—I’m growing my very own seasonal fuzz!"',
      ingredientBullet:
        recipe.bread === 'white'
          ? 'Snowy cotton puffs and teal Penicillium dots are blooming on the white bread.'
          : recipe.bread === 'rye'
            ? 'Earthy olive velvet rings are sprouting between the toasted rye seeds.'
            : 'Golden brioche is slumping comfortably under bright turquoise fuzz.',
    };
  }
  if (day < 49) {
    return {
      statusTag: 'Velvet Coat',
      diaryLine: '"Catching fireflies at dusk! I’m basically glowing with pride in here too."',
      ingredientBullet:
        metrics.lettuceWilt > 0.7
          ? 'Wilted lettuce ribbons now look like distinguished dark-olive mustaches.'
          : recipe.extras.includes('pickles') && metrics.pickleWrinkle < 0.5
            ? 'Vinegar-armored pickles remain oddly defiant amid the fuzzy bloom.'
            : `${fillLabel} wears a plush, multi-toned botanical coat.`,
    };
  }
  if (day < 60) {
    return {
      statusTag: 'Full Bloom',
      diaryLine: '"Giant sandcastle! You’re a legend, kid. I’ve practically become a coral reef myself!"',
      ingredientBullet:
        recipe.extras.includes('tomato')
          ? 'Ruby tomato slices have painted rosy watercolor rings across the crumb.'
          : recipe.filling === 'pbj'
            ? 'Fermented jam jewels sparkle beside deep violet sugar-mold tufts!'
            : 'Lush, velvety fuzz layers shimmer softly in the coastal breeze.',
    };
  }
  if (day < 70) {
    return {
      statusTag: 'Fungal Royalty',
      diaryLine: '"Marshmallows under the stars! Look, I even grew a tiny campout hat to match!"',
      ingredientBullet:
        metrics.mushroomHeight > 0.25
          ? `A jaunty miniature toadstool has sprouted atop the ${breadLabel.toLowerCase()}!`
          : 'Dense, thriving seasonal foliage covers every joyful inch.',
    };
  }
  return {
    statusTag: 'Summer Masterpiece',
    diaryLine: '"Surprise, best friend!! Seventy-two days of pure summer—wasn’t it glorious?!"',
    ingredientBullet: `${breadLabel}, ${fillLabel}, and friends achieved legendary September 1st perfection.`,
  };
}
