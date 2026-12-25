(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const one = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => [...el.querySelectorAll(s)];

  // The map keeps its UTC offset as a fallback when scripts are disabled.
  const indiaTime = one('[data-india-time]');
  if (indiaTime) {
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit'
    });
    let tick;
    function syncClock() {
      clearTimeout(tick);
      if (document.hidden) return;
      indiaTime.textContent = clock.format(new Date()) + ' IST';
      tick = setTimeout(syncClock, 60000 - Date.now() % 60000);
    }
    syncClock();
    document.addEventListener('visibilitychange', syncClock);
  }

  // Keep the matching vector wordmark when local fonts or metric overrides are unavailable.
  if ('FontFace' in window && 'ascentOverride' in FontFace.prototype) {
    document.fonts.load('400 1em Ahsing', 'KROKLIN').then(
      (faces) => document.documentElement.classList.toggle('ahsing-ready', faces.length > 0),
      () => document.documentElement.classList.remove('ahsing-ready')
    );
  }

  // Navigation
  const menu = one('#menu'),
    burger = one('#burger');
  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    all('main,footer,.wa-float').forEach((el) => (el.inert = open));
    if (open && !motion.matches) {
      all('.big', menu).forEach((link, i) =>
        link.animate(
          [
            { transform: 'translateY(20px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 450, delay: 70 + i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
        )
      );
    }
  }
  burger.onclick = () => toggleMenu(!menu.classList.contains('open'));
  all('#menu a,.logo').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      toggleMenu(false);
      burger.focus();
    }
  });

  // Services and FAQ accordions
  for (const kind of ['skill', 'faq']) {
    const items = all('.' + kind);
    function expand(item, open) {
      item.classList.toggle('open', open);
      one('button', item).setAttribute('aria-expanded', String(open));
      one('.' + kind + '-body', item).inert = !open;
    }
    items.forEach((item, i) => {
      const panel = one('.' + kind + '-body', item);
      const btn = one('button', item);
      panel.id = kind + '-panel-' + i;
      btn.setAttribute('aria-controls', panel.id);
      btn.onclick = () => items.forEach((el) => expand(el, el === item && !el.classList.contains('open')));
      expand(item, kind === 'skill' && i === 0);
    });
  }

  // Case study graphic
  const grid = one('#dotgrid');
  for (let i = 0; grid && i < 80; i++) {
    const dot = document.createElement('i');
    dot.className = i % 17 === 0 ? 'red' : i > 55 ? 'dim' : '';
    grid.append(dot);
  }
  // Section reveals
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (motion.matches) continue;
          if (target === grid) {
            [...grid.children].forEach((dot, i) =>
              dot.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
                delay: i * 8,
                duration: 360,
                easing: 'cubic-bezier(.2,.8,.35,1.3)',
                fill: 'backwards',
              })
            );
          } else {
            target.animate(
              [
                { transform: 'translateY(26px)', opacity: 0 },
                { transform: 'none', opacity: 1 },
              ],
              { duration: 740, easing: 'cubic-bezier(.22,1,.36,1)' }
            );
          }
        }
      },
      { rootMargin: '0px 0px -3% 0px' }
    );
    all('.reveal,.foot-name,#dotgrid').forEach((el) => observer.observe(el));
  }
})();
