(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const one = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => [...el.querySelectorAll(s)];

  // Align the white wordmark with the hero heading before lifting the curtain.
  const intro = one('#intro');
  const landing = one('#landing');
  const word = one('.wordmark', landing);
  const entrances = [];
  function finishIntro() {
    root.classList.remove('loading');
    intro.remove();
    entrances.splice(0).forEach((animation) => animation.cancel());
    clearTimeout(window.introTimeout);
    window.removeEventListener('keydown', finishIntro);
    window.removeEventListener('resize', handleResize);
  }
  const initialWidth = innerWidth;
  function handleResize() {
    if (innerWidth !== initialWidth) finishIntro();
  }
  async function playIntro() {
    if (!root.classList.contains('loading')) return finishIntro();
    intro.onclick = finishIntro;
    window.addEventListener('keydown', finishIntro);
    window.addEventListener('resize', handleResize);
    await document.fonts.ready;
    // Measure the hero from the top even if the browser already restored a scroll offset.
    if (root.classList.contains('home-reload')) window.scrollTo(0, 0);
    if (!intro.isConnected || scrollY > 0 || motion.matches) return finishIntro();
    const rect = one('#heroName').getBoundingClientRect();
    const dx = root.clientWidth / 2 - rect.left - rect.width / 2;
    const dy = innerHeight / 2 - rect.top - rect.height / 2;
    const scale = innerWidth <= 680 ? 0.51 : Math.min(0.5, 450 / rect.width);
    Object.assign(landing.style, { left: rect.left + 'px', top: rect.top + 'px', visibility: 'visible' });
    const out = 'cubic-bezier(.16,1,.3,1)';
    const sweep = 'cubic-bezier(.76,0,.18,1)';
    const rise = [
      { transform: 'translateY(105%)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ];
    word.animate(rise, { delay: 180, duration: 690, easing: out, fill: 'backwards' });
    landing.animate(
      [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')' }, { transform: 'none' }],
      { delay: 1440, duration: 970, easing: sweep, fill: 'backwards' }
    );
    all('.hero-ctas .pill,.hero-place,.hero-sub,header').forEach((el, i) => {
      entrances.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(' + (i === 4 ? '-22' : '18') + 'px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 620, delay: 2580 + i * 76, easing: out, fill: 'backwards' }
        )
      );
    });
    const curtain = intro.animate([{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], {
      delay: 2540,
      duration: 830,
      easing: sweep,
      fill: 'forwards',
    });
    await curtain.finished;
    entrances.length = 0;
    finishIntro();
  }
  playIntro().catch(finishIntro);

  // Rotating hero details
  const dots = all('.switcher button');
  const facts = one('.hero-place');
  let currentFact = 0,
    factTimer;
  function showFact(index) {
    currentFact = index;
    dots.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(i === index));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  function rotateFacts() {
    clearInterval(factTimer);
    if (motion.matches || document.hidden) return;
    factTimer = setInterval(() => {
      if (
        intro.isConnected ||
        facts.matches(':hover, :focus-within') ||
        facts.getBoundingClientRect().bottom < 0
      )
        return;
      showFact((currentFact + 1) % dots.length);
    }, 2500);
  }
  dots.forEach(
    (dot, i) =>
      (dot.onclick = () => {
        showFact(i);
        rotateFacts();
      })
  );
  rotateFacts();
  motion.addEventListener('change', rotateFacts);
  document.addEventListener('visibilitychange', rotateFacts);

  // Reuse the project screenshots so the file only stores each image once.
  const strip = one('#stripTrack');
  all('.p-img > :first-child').forEach((cover) => strip.append(cover.cloneNode(true)));
  [strip, one('#mqTrack')].forEach((track) =>
    [...track.children].forEach((el) => {
      const copy = el.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    })
  );
  const pause = one('.motion-toggle');
  pause.onclick = () => {
    const paused = one('.showreel').classList.toggle('paused');
    pause.setAttribute('aria-label', paused ? 'Play showcase' : 'Pause showcase');
  };

  // Scroll effects and floating contact link
  const logo = one('.home-nav .logo');
  const heroName = one('#heroName');
  let revealDistance;
  let previousReveal;
  function measureLogoReveal() {
    // Finish as the large hero name passes behind the fixed navigation.
    const end = heroName.getBoundingClientRect().bottom + scrollY - logo.closest('header').offsetHeight;
    revealDistance = Math.max(120, Math.min(end, 320));
  }
  function updateLogo() {
    const progress = Math.min(1, Math.max(0, scrollY / revealDistance));
    const reveal = motion.matches ? Math.round(progress) : progress;
    if (reveal === previousReveal) return;
    logo.style.setProperty('--reveal', reveal);
    previousReveal = reveal;
  }
  const band = one('#heroBand'),
    chat = one('.wa-float');
  const projects = one('#projects');
  const statement = one('#statement');
  const words = [...statement.childNodes].flatMap((node) =>
    node.textContent.trim().split(/\s+/).filter(Boolean).map((text) => {
      const span = document.createElement('span');
      span.className = node.classList?.contains('red') ? 'w hl' : 'w';
      span.textContent = text;
      return span;
    })
  );
  statement.replaceChildren(...words.flatMap((w) => [w, ' ']));
  let pending = false;
  function update() {
    pending = false;
    const box = band.getBoundingClientRect();
    const work = projects.getBoundingClientRect();
    const coversWork = work.top < innerHeight && work.bottom > innerHeight - 90;
    updateLogo();
    chat.hidden = box.bottom > innerHeight * 0.46 || coversWork;
    if (motion.matches) return;
    if (box.bottom > 0) {
      const shift = Math.min(1, Math.max(0, scrollY / (box.bottom + scrollY))) * box.height * 0.1;
      band.style.setProperty('--shift', shift - box.height * 0.05 + 'px');
    }
    const r = statement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const progress = (innerHeight * 0.91 - r.top) / (innerHeight * 0.28 + r.height);
    words.forEach((word, i) => {
      const alpha = Math.min(1, Math.max(0.28, (progress * (words.length + 4) - i) / 4));
      if (word.style.opacity !== String(alpha)) word.style.opacity = alpha;
    });
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => {
    measureLogoReveal();
    schedule();
  });
  addEventListener('pageshow', schedule);
  motion.addEventListener('change', () => {
    finishIntro();
    words.forEach((word) => (word.style.opacity = 1));
    band.style.removeProperty('--shift');
    schedule();
  });
  measureLogoReveal();
  update();
})();
