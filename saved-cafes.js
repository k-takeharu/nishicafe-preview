const savedCafesKey = 'nishicafe-saved';
const saveButtons = document.querySelectorAll('[data-save]');
const savedCount = document.querySelector('.saved-count');

function getSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedCafesKey) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function syncSavedUi() {
  const saved = getSaved();
  if (savedCount) savedCount.textContent = saved.length;
  saveButtons.forEach(button => {
    const selected = saved.includes(button.dataset.save);
    button.classList.toggle('is-saved', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${button.dataset.cafeName}を${selected ? '保存から外す' : '保存'}`);
    const label = button.querySelector('[data-save-label]');
    if (label) label.textContent = selected ? '保存から外す' : 'このカフェを保存';
  });
}

saveButtons.forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const id = button.dataset.save;
    const saved = getSaved();
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    localStorage.setItem(savedCafesKey, JSON.stringify(next));
    syncSavedUi();
    document.dispatchEvent(new Event('saved-cafes-change'));
  });
});

window.addEventListener('pageshow', syncSavedUi);
window.addEventListener('storage', event => {
  if (event.key !== null && event.key !== savedCafesKey) return;
  syncSavedUi();
  document.dispatchEvent(new Event('saved-cafes-change'));
});
syncSavedUi();
