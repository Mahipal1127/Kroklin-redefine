(() => {
  const category = document.querySelector('#category');
  const equipment = document.querySelector('#equipment-name');
  function updateDraft() {
    equipment.textContent = category.value;
  }
  category.disabled = false;
  category.addEventListener('change', updateDraft);
  updateDraft();
})();
