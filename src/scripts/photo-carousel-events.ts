export const CAROUSEL_ZOOM_OPEN_EVENT = 'photo-carousel:zoom-open';
export const CAROUSEL_ZOOM_CLOSE_EVENT = 'photo-carousel:zoom-close';

const SWIPE_THRESHOLD_PX = 36;
const VISIBILITY_THRESHOLD = 0.12;

export interface CarouselState {
  active: number;
  manualPause: boolean;
  hover: boolean;
  focus: boolean;
  touch: boolean;
  inView: boolean;
  nearView: boolean;
  pageVisible: boolean;
  reduced: boolean;
  zoomOpen: boolean;
  timer: number | undefined;
}

interface EventOptions {
  root: HTMLElement;
  toggle: HTMLButtonElement | null;
  indicators: HTMLButtonElement[];
  motion: MediaQueryList;
  state: CarouselState;
  show: (index: number) => void;
  move: (delta: number) => void;
  goTo: (index: number) => void;
  syncTimer: (restart?: boolean) => void;
  updateToggle: () => void;
}

const hasFocusInside = (root: HTMLElement): boolean =>
  document.activeElement instanceof Node &&
  document.activeElement !== document.body &&
  root.contains(document.activeElement);

const measureInView = (el: HTMLElement): boolean => {
  const r = el.getBoundingClientRect();
  if (r.height <= 0 || r.width <= 0) return false;
  return (
    (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) / r.height >= VISIBILITY_THRESHOLD
  );
};

export function bindCarouselEvents(opts: EventOptions): void {
  const { root, toggle, indicators, motion, state, show, move, goTo, syncTimer, updateToggle } = opts;
  let startX = Number.NaN;
  let startY = Number.NaN;

  const setInView = (inView: boolean): void => {
    if (state.inView === inView) return;
    state.inView = inView;
    if (inView) {
      state.nearView = true;
      show(state.active);
    }
    syncTimer();
  };

  const setMouseHover = (hover: boolean) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    state.hover = hover;
    syncTimer();
  };

  root.addEventListener('pointerenter', setMouseHover(true));
  root.addEventListener('pointerleave', setMouseHover(false));
  root.addEventListener('focusin', () => ((state.focus = true), syncTimer()));
  root.addEventListener('focusout', (e) => {
    state.focus =
      e.relatedTarget instanceof Node ? root.contains(e.relatedTarget) : hasFocusInside(root);
    syncTimer();
  });
  root.addEventListener(CAROUSEL_ZOOM_OPEN_EVENT, () => ((state.zoomOpen = true), syncTimer()));
  root.addEventListener(CAROUSEL_ZOOM_CLOSE_EVENT, () => {
    state.zoomOpen = false;
    state.focus = hasFocusInside(root);
    syncTimer();
  });
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    state.touch = true;
    delete root.dataset['justSwiped'];
    startX = e.clientX;
    startY = e.clientY;
    syncTimer();
  });

  const endTouch = (e: PointerEvent, canSwipe: boolean): void => {
    if (e.pointerType !== 'touch' || !state.touch) return;
    const dx = e.clientX - startX;
    const dy = Number.isFinite(startY) ? e.clientY - startY : 0;
    if (
      canSwipe &&
      Number.isFinite(startX) &&
      Math.abs(dx) > SWIPE_THRESHOLD_PX &&
      Math.abs(dx) >= Math.abs(dy)
    ) {
      root.dataset['justSwiped'] = 'true';
      move(dx < 0 ? 1 : -1);
    }
    startX = startY = Number.NaN;
    state.touch = false;
    syncTimer();
  };

  for (const target of [root, window] as const) {
    target.addEventListener('pointerup', (e) => endTouch(e as PointerEvent, true));
    target.addEventListener('pointercancel', (e) => endTouch(e as PointerEvent, false));
  }

  root.addEventListener('keydown', (e) => {
    if (state.zoomOpen || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  });

  root.querySelector('[data-carousel-previous]')?.addEventListener('click', () => move(-1));
  root.querySelector('[data-carousel-next]')?.addEventListener('click', () => move(1));
  toggle?.addEventListener(
    'click',
    () => ((state.manualPause = !state.manualPause), updateToggle(), syncTimer()),
  );
  indicators.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  document.addEventListener('visibilitychange', () => {
    state.pageVisible = document.visibilityState === 'visible';
    syncTimer();
  });
  motion.addEventListener('change', (e) => ((state.reduced = e.matches), updateToggle(), syncTimer()));

  setInView(measureInView(root));
  window.addEventListener('scroll', () => setInView(measureInView(root)), { passive: true });
  new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), {
    threshold: VISIBILITY_THRESHOLD,
  }).observe(root);
}
