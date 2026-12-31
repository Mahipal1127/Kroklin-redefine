(() => {
  // Without JavaScript every screen and its full-size image remain available.
  const picker = document.querySelector('.screen-picker');
  const screens = [...document.querySelectorAll('.screens figure')];
  const buttons = screens.map((screen, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = screen.dataset.name;
    screen.id = 'screen-' + index;
    button.setAttribute('aria-controls', screen.id);
    button.addEventListener('click', () => showScreen(index));
    picker.append(button);
    return button;
  });
  function showScreen(active) {
    screens.forEach((screen, index) => {
      screen.hidden = active !== index;
      buttons[index].setAttribute('aria-pressed', String(index === active));
    });
  }
  showScreen(0);

  const viewer = document.querySelector('.screen-viewer');
  if (!viewer.showModal) return;
  const body = viewer.querySelector('.viewer-body');
  const zoom = viewer.querySelector('#zoom');
  function setZoom(enlarged) {
    body.classList.toggle('zoomed', enlarged);
    zoom.textContent = enlarged ? 'Fit' : 'Zoom in';
    body.scrollTo(0, 0);
  }
  zoom.addEventListener('click', () => setZoom(!body.classList.contains('zoomed')));
  document.querySelectorAll('.screen-image, [data-viewer-title]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.dataset.viewerTitle;
      const image = title ? new Image() : link.querySelector('img').cloneNode();
      if (title) {
        image.alt = title;
        image.src = link.href;
      }
      image.loading = 'eager';
      body.replaceChildren(image);
      const caption = link.nextElementSibling;
      viewer.querySelector('#viewer-title').textContent = title || (caption.querySelector('b') || caption).textContent;
      viewer.showModal();
      setZoom(false);
    });
  });
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
})();
