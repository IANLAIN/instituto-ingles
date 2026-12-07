// Mobile menu: progressive enhancement of the header navigation.
// Without JavaScript the toggle stays hidden and the navigation links remain visible.
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.getElementById(toggle?.getAttribute('aria-controls') ?? '');

if (toggle && menu) {
  const list = menu.querySelector('ul');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.toggleAttribute('data-open', open);
  };

  menu.toggleAttribute('data-collapsible', true);
  list?.toggleAttribute('data-collapsible', true);
  toggle.hidden = false;

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!isOpen() || !(target instanceof Node)) return;
    if (!toggle.contains(target) && !menu.contains(target)) setOpen(false);
  });

  window.matchMedia('(min-width: 48rem)').addEventListener('change', () => setOpen(false));
}
