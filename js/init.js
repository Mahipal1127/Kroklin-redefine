// Set the initial loading state before the first paint.
if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches && Element.prototype.animate) {
  document.documentElement.classList.add('loading');
  window.introTimeout = setTimeout(() => document.documentElement.classList.remove('loading'), 4600);
}
