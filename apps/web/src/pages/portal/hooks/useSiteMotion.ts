const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scrollToElement(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const top = element.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: reduceMotion() ? 'instant' : 'smooth' });
}

export function resetScroll() {
  window.scrollTo({ top: 0, behavior: 'instant' });
}
