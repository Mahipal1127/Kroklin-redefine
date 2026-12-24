// Reset only homepage reloads. Normal section links and Back keep their position.
if (document.currentScript.hasAttribute('data-home')) {
  const navigation = performance.getEntriesByType('navigation')[0];
  const reload = navigation ? navigation.type === 'reload' : performance.navigation?.type === 1;
  if (reload) {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    document.documentElement.classList.add('home-reload');
    document.documentElement.style.scrollBehavior = 'auto';
    if (location.hash) history.replaceState(history.state, '', location.href.split('#')[0]);
    window.addEventListener('pageshow', () => {
      // Chromium can apply the old position just after pageshow.
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        document.documentElement.classList.remove('home-reload');
        document.documentElement.style.removeProperty('scroll-behavior');
        history.scrollRestoration = restoration;
      });
    }, { once: true });
  }
}

// Set the initial loading state before the first paint.
if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches && Element.prototype.animate) {
  document.documentElement.classList.add('loading');
  window.introTimeout = setTimeout(() => document.documentElement.classList.remove('loading'), 4600);
}
