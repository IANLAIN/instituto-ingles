import { bindCarouselEvents, type CarouselState } from './photo-carousel-events';

const AUTOPLAY_INTERVAL_MS = 3000;

function readLabel(root: HTMLElement, key: 'playLabel' | 'pauseLabel'): string {
  return root.dataset[key] ?? '';
}

function initialize(root: HTMLElement): void {
  const slides = [...root.querySelectorAll<HTMLElement>('[data-carousel-slide]')];
  const count = slides.length;
  if (count === 0) return;

  root.dataset['enhanced'] = 'true';
  if (count === 1) {
    const first = slides[0];
    if (first) {
      first.dataset['position'] = 'active';
      first.setAttribute('aria-hidden', 'false');
      first.inert = false;
    }
    return;
  }

  const toggle = root.querySelector<HTMLButtonElement>('[data-carousel-toggle]');
  const indicators = [...root.querySelectorAll<HTMLButtonElement>('[data-carousel-indicator]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state: CarouselState = {
    active: 0,
    manualPause: false,
    hover: false,
    focus: false,
    touch: false,
    inView: false,
    nearView: root.dataset['context'] === 'home',
    pageVisible: document.visibilityState === 'visible',
    reduced: motion.matches,
    zoomOpen: false,
    timer: undefined,
  };

  const isPaused = (): boolean =>
    state.manualPause ||
    state.hover ||
    state.focus ||
    state.touch ||
    state.zoomOpen ||
    !state.inView ||
    !state.pageVisible ||
    state.reduced;

  function syncTimer(restart = false): void {
    if (restart && state.timer !== undefined) {
      window.clearInterval(state.timer);
      state.timer = undefined;
    }
    if (isPaused()) {
      if (state.timer !== undefined) {
        window.clearInterval(state.timer);
        state.timer = undefined;
      }
    } else if (state.timer === undefined) {
      state.timer = window.setInterval(() => show(state.active + 1), AUTOPLAY_INTERVAL_MS);
    }
  }

  function show(index: number): void {
    state.active = ((index % count) + count) % count;
    root.dataset['activeIndex'] = String(state.active);
    const shouldPreload = state.inView || state.nearView;

    slides.forEach((slide, i) => {
      const step = (i - state.active + count) % count;
      const position =
        step === 0
          ? 'active'
          : count >= 3 && step === 1
            ? 'right'
            : count >= 3 && step === count - 1
              ? 'left'
              : 'hidden';
      slide.dataset['position'] = position;
      slide.setAttribute('aria-hidden', String(position !== 'active'));
      slide.inert = position !== 'active';
      slide.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
        image.loading = shouldPreload && (step === 0 || step === 1) ? 'eager' : 'lazy';
      });
    });

    indicators.forEach((dot, i) => {
      if (i === state.active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function updateToggle(): void {
    const stopped = state.manualPause || state.reduced;
    if (toggle) {
      const label = readLabel(root, stopped ? 'playLabel' : 'pauseLabel');
      if (label) toggle.setAttribute('aria-label', label);
      toggle.setAttribute('aria-pressed', String(stopped));
      toggle.disabled = state.reduced;
    }
    root.dataset['autoplayPaused'] = String(stopped);
    root.dataset['reducedMotion'] = String(state.reduced);
  }

  const move = (delta: number): void => {
    show(state.active + delta);
    syncTimer(true);
  };

  const goTo = (index: number): void => {
    show(index);
    syncTimer(true);
  };

  show(0);
  updateToggle();
  bindCarouselEvents({
    root,
    toggle,
    indicators,
    motion,
    state,
    show,
    move,
    goTo,
    syncTimer,
    updateToggle,
  });
}

document.querySelectorAll<HTMLElement>('[data-photo-carousel]').forEach(initialize);
