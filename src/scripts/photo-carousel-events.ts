export const CAROUSEL_ZOOM_OPEN_EVENT = 'photo-carousel:zoom-open';
export const CAROUSEL_ZOOM_CLOSE_EVENT = 'photo-carousel:zoom-close';

export interface CarouselState {
  active: number;
  manualPause: boolean;
  hover: boolean;
  focus: boolean;
  touch: boolean;
  inView: boolean;
  pageVisible: boolean;
  reduced: boolean;
  zoomOpen: boolean;
  timer: number | undefined;
}

interface EventOptions {
  root: HTMLElement;
  toggle: HTMLButtonElement | null;
  motion: MediaQueryList;
  state: CarouselState;
  show: (index: number) => void;
  move: (amount: number) => void;
  syncTimer: () => void;
  updateToggle: () => void;
}

export function bindCarouselEvents({
  root,
  toggle,
  motion,
  state,
  show,
  move,
  syncTimer,
  updateToggle,
}: EventOptions): void {
  root.addEventListener('pointerenter', () => {
    state.hover = true;
    syncTimer();
  });
  root.addEventListener('pointerleave', () => {
    state.hover = false;
    syncTimer();
  });
  root.addEventListener('focusin', () => {
    state.focus = true;
    syncTimer();
  });
  root.addEventListener('focusout', () => {
    window.setTimeout(() => {
      state.focus = root.contains(document.activeElement);
      syncTimer();
    }, 0);
  });
  root.addEventListener(CAROUSEL_ZOOM_OPEN_EVENT, () => {
    state.zoomOpen = true;
    syncTimer();
  });
  root.addEventListener(CAROUSEL_ZOOM_CLOSE_EVENT, () => {
    state.zoomOpen = false;
    syncTimer();
  });
  root.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    state.touch = true;
    syncTimer();
    root.dataset['touchStart'] = String(event.clientX);
    if (event.isTrusted) root.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointerup', (event) => {
    const start = Number(root.dataset['touchStart']);
    if (
      event.pointerType === 'touch' &&
      Number.isFinite(start) &&
      Math.abs(event.clientX - start) > 40
    ) {
      move(event.clientX < start ? 1 : -1);
    }
    delete root.dataset['touchStart'];
    state.touch = false;
    syncTimer();
  });
  root.addEventListener('pointercancel', () => {
    state.touch = false;
    syncTimer();
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
  });
  root.querySelector('[data-carousel-previous]')?.addEventListener('click', () => move(-1));
  root.querySelector('[data-carousel-next]')?.addEventListener('click', () => move(1));
  toggle?.addEventListener('click', () => {
    state.manualPause = !state.manualPause;
    updateToggle();
    syncTimer();
  });
  root.querySelectorAll<HTMLButtonElement>('[data-carousel-indicator]').forEach((dot, index) => {
    dot.addEventListener('click', () => {
      show(index);
      syncTimer();
    });
  });
  document.addEventListener('visibilitychange', () => {
    state.pageVisible = document.visibilityState === 'visible';
    syncTimer();
  });
  motion.addEventListener('change', (event) => {
    state.reduced = event.matches;
    updateToggle();
    syncTimer();
  });
  new IntersectionObserver(
    ([entry]) => {
      state.inView = entry?.isIntersecting ?? false;
      if (state.inView) show(state.active);
      syncTimer();
    },
    { threshold: 0.1 },
  ).observe(root);
}
