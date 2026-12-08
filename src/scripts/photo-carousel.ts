import { bindCarouselEvents, type CarouselState } from './photo-carousel-events';

const AUTOPLAY_INTERVAL_MS = 3000;

function requiredLabel(root: HTMLElement, key: 'playLabel' | 'pauseLabel'): string {
  const label = root.dataset[key];
  if (!label) throw new Error(`Photo carousel is missing ${key}`);
  return label;
}

function initialize(root: HTMLElement): void {
  const slides = [...root.querySelectorAll<HTMLElement>('[data-carousel-slide]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-carousel-toggle]');
  const count = slides.length;
  if (count < 2 || !toggle) return;
  const playLabel = requiredLabel(root, 'playLabel');
  const pauseLabel = requiredLabel(root, 'pauseLabel');
  const toggleButton = toggle;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state: CarouselState = {
    active: 0,
    manualPause: false,
    hover: false,
    focus: false,
    touch: false,
    inView: false,
    pageVisible: document.visibilityState === 'visible',
    reduced: motion.matches,
    timer: undefined,
  };
  root.dataset['enhanced'] = 'true';

  const paused = () =>
    state.manualPause ||
    state.hover ||
    state.focus ||
    state.touch ||
    !state.inView ||
    !state.pageVisible ||
    state.reduced;

  function syncTimer(): void {
    if (paused()) {
      if (state.timer !== undefined) clearInterval(state.timer);
      state.timer = undefined;
    } else if (state.timer === undefined) {
      state.timer = window.setInterval(() => show(state.active + 1), AUTOPLAY_INTERVAL_MS);
    }
  }

  function show(index: number): void {
    state.active = (index + count) % count;
    root.dataset['activeIndex'] = String(state.active);
    slides.forEach((slide, i) => {
      const step = (i - state.active + count) % count;
      const position =
        step === 0
          ? 'active'
          : count > 2 && step === 1
            ? 'right'
            : count > 2 && step === count - 1
              ? 'left'
              : 'hidden';
      slide.dataset['position'] = position;
      slide.setAttribute('aria-hidden', String(position !== 'active'));
      slide.inert = position !== 'active';
      slide.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
        image.loading = state.inView && (position === 'active' || step === 1) ? 'eager' : 'lazy';
      });
    });
    root.querySelectorAll<HTMLButtonElement>('[data-carousel-indicator]').forEach((dot, i) => {
      if (i === state.active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function updateToggle(): void {
    const stopped = state.manualPause || state.reduced;
    toggleButton.setAttribute('aria-label', stopped ? playLabel : pauseLabel);
    toggleButton.setAttribute('aria-pressed', String(stopped));
    toggleButton.disabled = state.reduced;
    root.dataset['autoplayPaused'] = String(stopped);
    root.dataset['reducedMotion'] = String(state.reduced);
  }

  function move(amount: number): void {
    show(state.active + amount);
    syncTimer();
  }

  show(0);
  updateToggle();
  bindCarouselEvents({
    root,
    toggle: toggleButton,
    motion,
    state,
    show,
    move,
    syncTimer,
    updateToggle,
  });
}

document.querySelectorAll<HTMLElement>('[data-photo-carousel]').forEach(initialize);
