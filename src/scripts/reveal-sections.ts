const sections = document.querySelectorAll<HTMLElement>('.reveal');

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target instanceof HTMLElement) entry.target.dataset['reveal'] = 'visible';
        currentObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );
  sections.forEach((section) => {
    section.dataset['reveal'] = 'pending';
    observer.observe(section);
  });
}
