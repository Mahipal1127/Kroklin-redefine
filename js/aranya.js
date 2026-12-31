(() => {
  const comparison = document.querySelector('.comparison');
  const slider = comparison.querySelector('input');

  function update() {
    const day = slider.valueAsNumber;
    comparison.style.setProperty('--split', day + '%');
    slider.setAttribute('aria-valuetext', day + '% day, ' + (100 - day) + '% dusk');
  }

  slider.disabled = false;
  slider.addEventListener('input', update);
  for (const button of comparison.querySelectorAll('[data-position]')) {
    button.disabled = false;
    button.addEventListener('click', () => {
      slider.value = button.dataset.position;
      update();
    });
  }
  update();
})();
