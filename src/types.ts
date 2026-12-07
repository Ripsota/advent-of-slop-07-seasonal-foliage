export type BreadId = 'white' | 'rye' | 'brioche';
export type FillingId = 'bologna' | 'tuna' | 'pbj' | 'turkey';
export type CheeseId = 'cheddar' | 'swiss' | 'mozzarella' | 'none';
export type ExtraId = 'lettuce' | 'tomato' | 'pickles' | 'mayo' | 'mustard';

export interface SandwichRecipe {
  bread: BreadId;
  filling: FillingId;
  cheese: CheeseId;
  extras: ExtraId[];
}

export type ChapterId =
  | 'last-day'
  | 'bmx-popsicle'
  | 'sprinkler-soccer'
  | 'treehouse-kite'
  | 'firefly-dusk'
  | 'beach-sandcastle'
  | 'campout-stars'
  | 'discovery';

export type SkyMood =
  | 'morning'
  | 'sunny'
  | 'hot'
  | 'breezy'
  | 'twilight'
  | 'coastal'
  | 'night'
  | 'discovery';

export interface SummerChapter {
  id: ChapterId;
  title: string;
  dateLabel: string;
  startDay: number;
  endDay: number;
  skyMood: SkyMood;
  caption: string;
}

export interface MoldPalette {
  primary: string;
  secondary: string;
  fuzz: string;
  highlight: string;
  mushroomCap: string;
  mushroomSpots: string;
  juiceTint: string;
}

export interface DecayState {
  day: number;
  progress: number;
  breadSlump: number;
  breadStale: number;
  moisturePool: number;
  fillingCurl: number;
  fillingDiscolor: number;
  lettuceWilt: number;
  tomatoShrink: number;
  pickleWrinkle: number;
  condimentSeparate: number;
  moldCoverage: number;
  moldFuzzLength: number;
  mushroomHeight: number;
  stinkLevel: number;
  palette: MoldPalette;
  statusTag: string;
  diaryLine: string;
  ingredientBullet: string;
}

export interface IngredientOption<T extends string> {
  id: T;
  name: string;
  tagline: string;
  decayHint: string;
  swatch: string;
}
