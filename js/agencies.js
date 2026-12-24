(() => {
  const one = (selector) => document.querySelector(selector);
  const root = document.documentElement;
  const intro = one('#intro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = [];
  const page = document.querySelectorAll('header, #menu, main, footer, .skip');
  const width = innerWidth;
  const maxHeight = innerHeight * 1.2;
  let guard;

  function finish() {
    if (!intro.isConnected) return;
    clearTimeout(window.introTimeout);
    clearTimeout(guard);
    root.classList.remove('loading');
    intro.remove();
    for (const part of page) part.inert = false;
    for (const animation of animations) animation.cancel();
    window.removeEventListener('keydown', finish);
    window.removeEventListener('resize', onResize);
    if (reduced.removeEventListener) reduced.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
  }
  function onResize() {
    if (innerWidth !== width || innerHeight > maxHeight) finish();
  }
  async function playIntro() {
    if (!root.classList.contains('loading') || reduced.matches || scrollY) return finish();
    for (const part of page) part.inert = true;
    // Include the reserved scrollbar gutter on desktop browsers.
    intro.style.width = width + 'px';
    window.addEventListener('keydown', finish);
    window.addEventListener('resize', onResize);
    intro.addEventListener('click', finish);
    if (reduced.addEventListener) reduced.addEventListener('change', finish);
    window.addEventListener('pagehide', finish);
    guard = setTimeout(finish, 4250);
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 240))]);
    if (!intro.isConnected || scrollY || !root.classList.contains('loading')) return finish();

    const out = 'cubic-bezier(.16,1,.3,1)';
    const run = (selector, frames, delay, duration, easing = out) => {
      const a = one(selector).animate(frames, { delay, duration, easing, fill: 'both' });
      animations.push(a);
      return a;
    };
    const tape = one('.intro-tape').getBoundingClientRect();
    const centerY = tape.top + tape.height / 2;
    const cover = 1.22 * Math.max(intro.clientWidth / tape.width, intro.clientHeight / tape.height);
    const shift = intro.clientHeight / 2 - centerY;
    one('.opening-lockup').style.visibility = 'visible';

    const rise = [{ transform: 'translateY(106%)', opacity: 0 }, { transform: 'none', opacity: 1 }];
    run('#intro .wordmark', rise, 70, 640);
    run('.opening-caption', rise, 330, 520);

    // Slide the mask and paper in opposite directions so the texture stays still.
    const press = 'cubic-bezier(.56,.02,.16,1)';
    const slide = from => [{ transform: `translateX(${from}%)` }, { transform: 'translateX(0)' }];
    run('.tape-pull', slide(-100), 1000, 480, press);
    run('.tape-pull .tape-face', slide(100), 1000, 480, press);
    run('.tape-fold', [
      { transform: 'translateX(-100%)', opacity: 0 },
      { opacity: 1, offset: .1 },
      { opacity: 1, offset: .82 },
      { transform: 'translateX(733.33%)', opacity: 0 }
    ], 1000, 480, press);

    // Scale only the tape. The wordmark and caption stay at their original resolution.
    run('.intro-tape', [
      { transform: 'translateY(0) scale(1)', easing: 'ease-in-out' },
      { transform: 'translateY(0) scale(.97)', offset: .2, easing: 'cubic-bezier(.7,0,.24,1)' },
      { transform: `translateY(${shift}px) scale(${cover})` }
    ], 1610, 850, 'linear');
    run('.opening-brand + .opening-mask', [{ opacity: 1 }, { opacity: 0 }], 1750, 210, 'ease-in');
    const fade = run('#intro', [{ opacity: 1 }, { opacity: 0 }], 2450, 700, 'ease-in-out');
    await fade.finished;
    finish();
  }

  // A local label preview. Nothing is stored or sent.
  const name = one('#agency-name');
  const edit = one('.edit-label');
  const editText = edit.querySelector('span');
  const team = document.querySelectorAll('[data-agency]');
  const label = one('.label-slot');
  const autoSize = CSS.supports('font-size', '1cqw');
  let previous = '';
  function updateLabel() {
    const text = name.value.trim();
    const display = text || 'Your agency';
    if (team[0].textContent !== display) team.forEach(el => el.textContent = display);
    if (autoSize) name.style.removeProperty('--fit');
    else name.style.setProperty('--fit', (label.clientWidth * .108) + 'px');
    if (text && name.scrollWidth > name.clientWidth) {
      name.style.setProperty('--fit', (label.clientWidth * .105 * name.clientWidth / name.scrollWidth) + 'px');
    }
  }
  if ('ResizeObserver' in window) new ResizeObserver(updateLabel).observe(label);
  else window.addEventListener('resize', updateLabel);
  if (!autoSize || name.value) updateLabel();
  edit.hidden = false;
  edit.addEventListener('pointerdown', event => event.preventDefault());
  edit.addEventListener('click', () => {
    if (document.activeElement === name) name.blur();
    else { name.focus(); name.select(); }
  });
  name.addEventListener('focus', () => {
    previous = name.value;
    editText.textContent = 'Done';
  });
  name.addEventListener('input', updateLabel);
  name.addEventListener('blur', () => {
    name.value = name.value.trim();
    updateLabel();
    editText.textContent = name.value ? 'Edit name' : 'Try your name';
  });
  name.addEventListener('keydown', event => {
    if (event.key === 'Escape') name.value = previous;
    if (event.key === 'Enter' || event.key === 'Escape') name.blur();
  });
  const examples = [...document.querySelectorAll('.example')];
  const work = one('.work-split');
  const stacked = matchMedia('(max-width: 900px)');
  work.classList.add('interactive');
  function selectExample(active, animate) {
    examples.forEach((example, i) => {
      const button = example.querySelector('button');
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', String(i === active));
      button.setAttribute('aria-disabled', String(i === active && !stacked.matches));
      panel.hidden = i !== active;
      if (i === active && animate && !reduced.matches && Element.prototype.animate) {
        panel.querySelector('img').animate(
          [{opacity: .25, transform:'scale(1.035)'}, {opacity:1, transform:'none'}],
          {duration: 380, easing:'cubic-bezier(.22,1,.36,1)'}
        );
      }
    });
  }
  examples.forEach((el, i) => {
    const button = el.querySelector('button');
    button.addEventListener('click', () => {
      const mobile = stacked.matches;
      const open = button.getAttribute('aria-expanded') === 'true';
      if (open && !mobile) return;
      selectExample(open ? -1 : i, true);
      if (mobile && !open && button.getBoundingClientRect().top < one('header').offsetHeight) {
        button.scrollIntoView({block: 'start'});
      }
    });
  });
  const onLayoutChange = () => {
    const current = examples.findIndex(el => el.querySelector('button').getAttribute('aria-expanded') === 'true');
    selectExample(Math.max(0, current), false);
  };
  if (stacked.addEventListener) stacked.addEventListener('change', onLayoutChange);
  else stacked.addListener(onLayoutChange);
  selectExample(0, false);

  // Build the phone tabs from the existing headings, keeping a single copy of each role.
  const process = one('.process-table');
  const phases = [...process.querySelectorAll('.phase')];
  const compact = matchMedia('(max-width: 760px), (max-width: 960px) and (max-height: 520px)');
  const steps = document.createElement('div');
  steps.className = 'phase-tabs';
  steps.setAttribute('role', 'tablist');
  steps.setAttribute('aria-label', 'Project stages');
  let current = 0;
  const tabs = phases.map((phase, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = 'stage-' + index;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'phase-' + index);
    tab.append(...phase.querySelector('h3').cloneNode(true).childNodes);
    tab.addEventListener('click', () => showPhase(index));
    steps.append(tab);
    return tab;
  });
  function showPhase(index) {
    const changed = current !== index;
    current = index;
    phases.forEach((phase, i) => {
      tabs[i].setAttribute('aria-selected', String(i === current));
      tabs[i].tabIndex = i === current ? 0 : -1;
      phase.setAttribute('aria-hidden', String(i !== current));
      phase.tabIndex = i === current ? 0 : -1;
    });
    if (changed && !reduced.matches && Element.prototype.animate) {
      phases[current].querySelectorAll('p').forEach(p => p.animate(
        [{ opacity: .15, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: 'ease-out' }
      ));
    }
  }
  steps.addEventListener('keydown', event => {
    const count = tabs.length;
    const next = { ArrowLeft: (current + count - 1) % count, ArrowRight: (current + 1) % count,
      Home: 0, End: count - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showPhase(next);
    tabs[next].focus();
  });
  function layoutProcess() {
    process.classList.toggle('compact', compact.matches);
    if (compact.matches) {
      process.prepend(steps);
      phases.forEach((phase, i) => {
        phase.id = 'phase-' + i;
        phase.setAttribute('role', 'tabpanel');
        phase.setAttribute('aria-labelledby', tabs[i].id);
      });
      showPhase(current);
    } else if (steps.isConnected) {
      steps.remove();
      for (const phase of phases) {
        for (const attr of ['id', 'role', 'aria-labelledby', 'aria-hidden', 'tabindex']) phase.removeAttribute(attr);
      }
    }
  }
  layoutProcess();
  if (compact.addEventListener) compact.addEventListener('change', layoutProcess);
  else compact.addListener(layoutProcess);
  playIntro().catch(finish);
})();
