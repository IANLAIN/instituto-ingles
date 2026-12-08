import { CAROUSEL_ZOOM_CLOSE_EVENT, CAROUSEL_ZOOM_OPEN_EVENT } from './photo-carousel-events';

function initializeLightbox(root: HTMLElement): void {
  const dialog = root.querySelector<HTMLDialogElement>('[data-carousel-dialog]');
  const closeButton = root.querySelector<HTMLButtonElement>('[data-carousel-dialog-close]');
  const zoomImage = root.querySelector<HTMLImageElement>('[data-carousel-dialog-image]');

  if (!dialog || !closeButton || !zoomImage) return;

  let opener: HTMLAnchorElement | undefined;
  const triggers = root.querySelectorAll<HTMLAnchorElement>('[data-carousel-zoom]');

  triggers.forEach((trigger) => {
    trigger.dataset['zoomEnabled'] = 'true';
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      if (root.dataset['justSwiped'] === 'true') {
        delete root.dataset['justSwiped'];
        return;
      }
      const slide = trigger.closest<HTMLElement>('[data-carousel-slide]');
      const thumbnail = trigger.querySelector<HTMLImageElement>('img');
      const source = slide?.dataset['zoomSrc'];
      if (!slide || !thumbnail || !source) return;

      opener = trigger;
      zoomImage.src = source;
      zoomImage.alt = thumbnail.alt;
      dialog.showModal();
      root.dispatchEvent(new Event(CAROUSEL_ZOOM_OPEN_EVENT));
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== ' ') return;
      event.preventDefault();
      trigger.click();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    root.dispatchEvent(new Event(CAROUSEL_ZOOM_CLOSE_EVENT));
    opener?.focus({ preventScroll: true });
    opener = undefined;
    zoomImage.removeAttribute('src');
    zoomImage.alt = '';
  });
}

document.querySelectorAll<HTMLElement>('[data-photo-carousel]').forEach(initializeLightbox);
