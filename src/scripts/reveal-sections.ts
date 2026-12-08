const sections = document.querySelectorAll<HTMLElement>('.reveal');
const MAX_STAGGER_INDEX = 5;

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  sections.forEach((section) => {
    section.querySelectorAll<HTMLElement>('[data-reveal-item]').forEach((item, index) => {
      item.style.setProperty('--reveal-index', String(Math.min(index, MAX_STAGGER_INDEX)));
    });
  });

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        if (entry.target instanceof HTMLElement) entry.target.dataset['reveal'] = 'visible';
        currentObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -4% 0px' },
  );

  const initialFold = window.innerHeight * 0.94;
  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top < initialFold && rect.bottom > 0) {
      section.dataset['reveal'] = 'visible';
    } else {
      section.dataset['reveal'] = 'pending';
      observer.observe(section);
    }
  });
}
