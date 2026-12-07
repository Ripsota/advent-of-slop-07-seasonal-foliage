import './style.css';
import { SummerMusicEngine } from './audio';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, renderScene } from './render/scene';
import {
  BREAD_OPTIONS,
  CHEESE_OPTIONS,
  computeDecayState,
  DEFAULT_RECIPE,
  EXTRA_OPTIONS,
  FILLING_OPTIONS,
  getChapterForDay,
  SUMMER_CHAPTERS,
  TOTAL_DAYS,
} from './simulation';
import type { BreadId, CheeseId, ExtraId, FillingId, SandwichRecipe } from './types';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const recipe: SandwichRecipe = {
  ...DEFAULT_RECIPE,
  extras: [...DEFAULT_RECIPE.extras],
};

const audio = new SummerMusicEngine();

const dayParam = new URLSearchParams(location.search).get('day');
const hasDayParam = dayParam !== null && Number.isFinite(Number(dayParam));

let mode: 'builder' | 'story' = hasDayParam ? 'story' : 'builder';
let currentDay = hasDayParam ? Math.max(0, Math.min(TOTAL_DAYS, Number(dayParam))) : 0;
let isPlaying = false;
let speedMultiplier: 1 | 2 = 1;
let bounceBoost = 0;

// Build DOM structure cleanly
const shell = document.createElement('div');
shell.className = 'stage-shell';

const stageWrap = document.createElement('div');
stageWrap.className = 'stage-wrap';

const canvas = document.createElement('canvas');
canvas.className = 'scene-canvas';
canvas.setAttribute('aria-label', 'Animated Pixar-style scene of a sentient sandwich inside a backpack watching a boy enjoy his summer holidays');

const storyHud = document.createElement('div');
storyHud.className = 'story-hud hidden';
const dayPill = document.createElement('span');
dayPill.className = 'hud-pill';
const chapterPill = document.createElement('span');
chapterPill.className = 'hud-pill';
const statusPill = document.createElement('span');
statusPill.className = 'hud-pill status';
storyHud.append(dayPill, chapterPill, statusPill);

// Builder Overlay
const builderOverlay = document.createElement('aside');
builderOverlay.className = 'builder-overlay';

const builderHeader = document.createElement('div');
builderHeader.className = 'builder-header';
builderHeader.innerHTML = `
  <h1>Pack His Last-Day-of-School Lunch!</h1>
  <p>Choose the sandwich ingredients left inside the 10-year-old’s backpack—each ingredient changes how it wilts, oozes, and blooms across the summer!</p>
`;
builderOverlay.append(builderHeader);

const forecastBox = document.createElement('div');
forecastBox.className = 'forecast-box';

function createGroup<T extends string>(
  title: string,
  options: { id: T; name: string; swatch: string }[],
  cols: 2 | 3,
  isSelected: (id: T) => boolean,
  onSelect: (id: T) => void,
): { container: HTMLElement; refresh: () => void } {
  const wrap = document.createElement('div');
  const label = document.createElement('div');
  label.className = 'group-label';
  label.textContent = title;
  const grid = document.createElement('div');
  grid.className = cols === 3 ? 'option-grid three' : 'option-grid';

  const buttons: { id: T; el: HTMLButtonElement }[] = [];
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ing-btn';
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.style.background = opt.swatch;
    btn.append(sw, opt.name);
    btn.addEventListener('click', () => {
      onSelect(opt.id);
      triggerBounce();
      audio.playIngredientPop();
      refreshAllBuilders();
    });
    grid.append(btn);
    buttons.push({ id: opt.id, el: btn });
  }

  wrap.append(label, grid);
  const refresh = (): void => {
    for (const b of buttons) {
      b.el.classList.toggle('active', isSelected(b.id));
    }
  };
  return { container: wrap, refresh };
}

const breadGroup = createGroup<BreadId>(
  'Bread Base',
  BREAD_OPTIONS,
  3,
  (id) => recipe.bread === id,
  (id) => {
    recipe.bread = id;
  },
);

const fillingGroup = createGroup<FillingId>(
  'Main Filling',
  FILLING_OPTIONS,
  2,
  (id) => recipe.filling === id,
  (id) => {
    recipe.filling = id;
  },
);

const cheeseGroup = createGroup<CheeseId>(
  'Cheese',
  CHEESE_OPTIONS,
  2,
  (id) => recipe.cheese === id,
  (id) => {
    recipe.cheese = id;
  },
);

const extrasGroup = createGroup<ExtraId>(
  'Veggies & Sauces (Pick Any)',
  EXTRA_OPTIONS,
  2,
  (id) => recipe.extras.includes(id),
  (id) => {
    if (recipe.extras.includes(id)) {
      recipe.extras = recipe.extras.filter((x) => x !== id);
    } else {
      recipe.extras = [...recipe.extras, id];
    }
  },
);

const builderActions = document.createElement('div');
builderActions.className = 'builder-actions';

const startBtn = document.createElement('button');
startBtn.type = 'button';
startBtn.className = 'btn-primary';
startBtn.textContent = 'Pack Backpack & Start Summer!';

const builderMusicBtn = document.createElement('button');
builderMusicBtn.type = 'button';
builderMusicBtn.className = 'btn-secondary light';

builderActions.append(startBtn, builderMusicBtn);
builderOverlay.append(
  breadGroup.container,
  fillingGroup.container,
  cheeseGroup.container,
  extrasGroup.container,
  forecastBox,
  builderActions,
);

stageWrap.append(canvas, storyHud, builderOverlay);

// Bottom Dock (Story Controls + Music Toggle)
const bottomDock = document.createElement('section');
bottomDock.className = 'bottom-dock hidden';

const diaryRow = document.createElement('div');
diaryRow.className = 'diary-row';
const diaryQuote = document.createElement('div');
diaryQuote.className = 'diary-quote';
const diaryIngredient = document.createElement('div');
diaryIngredient.className = 'diary-ingredient';
diaryRow.append(diaryQuote, diaryIngredient);

const controlsRow = document.createElement('div');
controlsRow.className = 'controls-row';

const playPauseBtn = document.createElement('button');
playPauseBtn.type = 'button';
playPauseBtn.className = 'btn-secondary';

const speedBtn = document.createElement('button');
speedBtn.type = 'button';
speedBtn.className = 'btn-secondary';
speedBtn.textContent = '1× Speed';

const scrubberWrap = document.createElement('div');
scrubberWrap.className = 'scrubber-wrap';
const daySlider = document.createElement('input');
daySlider.type = 'range';
daySlider.className = 'day-slider';
daySlider.min = '0';
daySlider.max = String(TOTAL_DAYS);
daySlider.step = '0.2';
daySlider.value = '0';

const chapterTicks = document.createElement('div');
chapterTicks.className = 'chapter-ticks';
const tickButtons = SUMMER_CHAPTERS.map((ch) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chapter-tick-btn';
  b.textContent = ch.dateLabel;
  b.title = `${ch.title} (Day ${ch.startDay})`;
  b.addEventListener('click', () => {
    currentDay = ch.startDay;
    isPlaying = true;
    void audio.ensureRunning();
    syncStoryUi();
  });
  chapterTicks.append(b);
  return { ch, el: b };
});
scrubberWrap.append(daySlider, chapterTicks);

const storyMusicBtn = document.createElement('button');
storyMusicBtn.type = 'button';
storyMusicBtn.className = 'btn-secondary music-on';

const rebuildBtn = document.createElement('button');
rebuildBtn.type = 'button';
rebuildBtn.className = 'btn-secondary';
rebuildBtn.textContent = 'New Sandwich';

controlsRow.append(playPauseBtn, speedBtn, scrubberWrap, storyMusicBtn, rebuildBtn);
bottomDock.append(diaryRow, controlsRow);

shell.append(stageWrap, bottomDock);
app.append(shell);

function triggerBounce(): void {
  bounceBoost = 1;
}

function updateForecastText(): void {
  const breadInfo = BREAD_OPTIONS.find((b) => b.id === recipe.bread)!;
  const fillInfo = FILLING_OPTIONS.find((f) => f.id === recipe.filling)!;
  const cheeseInfo = CHEESE_OPTIONS.find((c) => c.id === recipe.cheese)!;
  const extraHint =
    recipe.extras.length === 0
      ? 'No extra toppings.'
      : recipe.extras
          .map((id) => EXTRA_OPTIONS.find((e) => e.id === id)?.name)
          .filter(Boolean)
          .join(', ') + '.';
  forecastBox.innerHTML = `<strong>Summer Forecast:</strong> ${breadInfo.decayHint} ${fillInfo.decayHint} ${
    recipe.cheese === 'none' ? '' : cheeseInfo.decayHint + ' '
  }<em>Extras: ${extraHint}</em>`;
}

function refreshAllBuilders(): void {
  breadGroup.refresh();
  fillingGroup.refresh();
  cheeseGroup.refresh();
  extrasGroup.refresh();
  updateForecastText();
}

function syncMusicButtons(): void {
  const on = audio.isEnabled();
  const label = on ? '🔊 Music: On' : '🔇 Music: Off';
  builderMusicBtn.textContent = label;
  storyMusicBtn.textContent = label;
  storyMusicBtn.classList.toggle('music-on', on);
}

function toggleMusic(): void {
  audio.setEnabled(!audio.isEnabled());
  syncMusicButtons();
}

builderMusicBtn.addEventListener('click', toggleMusic);
storyMusicBtn.addEventListener('click', toggleMusic);

startBtn.addEventListener('click', () => {
  mode = 'story';
  currentDay = 0;
  isPlaying = true;
  builderOverlay.classList.add('hidden');
  storyHud.classList.remove('hidden');
  bottomDock.classList.remove('hidden');
  void audio.ensureRunning();
  triggerBounce();
  syncStoryUi();
});

rebuildBtn.addEventListener('click', () => {
  mode = 'builder';
  isPlaying = false;
  currentDay = 0;
  builderOverlay.classList.remove('hidden');
  storyHud.classList.add('hidden');
  bottomDock.classList.add('hidden');
  triggerBounce();
});

playPauseBtn.addEventListener('click', () => {
  if (currentDay >= TOTAL_DAYS) {
    currentDay = 0;
    isPlaying = true;
  } else {
    isPlaying = !isPlaying;
  }
  void audio.ensureRunning();
  syncStoryUi();
});

speedBtn.addEventListener('click', () => {
  speedMultiplier = speedMultiplier === 1 ? 2 : 1;
  speedBtn.textContent = `${speedMultiplier}× Speed`;
});

daySlider.addEventListener('input', () => {
  currentDay = Number(daySlider.value);
  syncStoryUi();
});

canvas.addEventListener('click', () => {
  triggerBounce();
  void audio.ensureRunning().then(() => audio.playChuckle());
});

function syncStoryUi(): void {
  const decay = computeDecayState(recipe, currentDay);
  const ch = getChapterForDay(currentDay);
  audio.setChapter(ch.id);

  const displayDay = Math.min(TOTAL_DAYS, Math.floor(currentDay) + 1);
  dayPill.textContent = `Day ${displayDay} · ${ch.dateLabel}`;
  chapterPill.textContent = ch.title;
  statusPill.textContent = decay.statusTag;
  statusPill.classList.toggle('discovery', ch.id === 'discovery');

  diaryQuote.textContent = decay.diaryLine;
  diaryIngredient.textContent = decay.ingredientBullet;
  daySlider.value = currentDay.toFixed(1);

  playPauseBtn.textContent = currentDay >= TOTAL_DAYS ? '↻ Replay Summer' : isPlaying ? '⏸ Pause' : '▶ Play';

  for (const t of tickButtons) {
    t.el.classList.toggle('active', t.ch.id === ch.id);
  }
}

// Initial setup
if (mode === 'story') {
  builderOverlay.classList.add('hidden');
  storyHud.classList.remove('hidden');
  bottomDock.classList.remove('hidden');
}
refreshAllBuilders();
syncMusicButtons();
syncStoryUi();

// High-DPI responsive canvas sizing + 60fps animation loop
let lastTs = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;

  if (mode === 'story' && isPlaying) {
    // ~48 seconds at 1× speed across all 72 days of summer
    const daysPerSecond = 1.55 * speedMultiplier;
    currentDay = Math.min(TOTAL_DAYS, currentDay + dt * daysPerSecond);
    if (currentDay >= TOTAL_DAYS) {
      isPlaying = false;
    }
    syncStoryUi();
  }

  bounceBoost = Math.max(0, bounceBoost - dt * 2.4);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(LOGICAL_WIDTH * dpr);
  const targetH = Math.round(LOGICAL_HEIGHT * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const decay = computeDecayState(recipe, mode === 'builder' ? 0 : currentDay);
    renderScene(ctx, {
      recipe,
      decay,
      time: now / 1000,
      mode,
      bounceBoost,
    });
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
