const filterForm = document.querySelector('#filters');
const cards = [...document.querySelectorAll('.cafe-card')];
const grid = document.querySelector('#cafe-grid');
const resultCount = document.querySelector('#result-count');
const resultSummary = document.querySelector('#result-summary');
const emptyState = document.querySelector('#empty-state');
let showSavedOnly = false;

const labels = {
  solo: 'ひとり', friend: '友人と', family: '子どもと', work: '仕事・勉強', date: 'デート', sweets: 'スイーツ',
  quiet: '静かめ', wifi: 'Wi-Fi', power: '電源', stroller: 'ベビーカー', counter: 'カウンター席', night: '19時以降'
};

const presetFilters = {
  solo: { scene: ['solo'], feature: ['quiet'] },
  work: { scene: ['work'], feature: ['wifi', 'power'] },
  family: { scene: ['family'], feature: ['stroller'] },
  sweets: { scene: ['sweets'], feature: [] }
};

function selectedValues(name) {
  return [...filterForm.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);
}

function applyFilters() {
  const query = document.querySelector('#search').value.trim().toLowerCase();
  const scenes = selectedValues('scene');
  const features = selectedValues('feature');
  const distance = Number(document.querySelector('#distance').value);
  const budget = Number(document.querySelector('#budget').value);
  const saved = getSaved();

  let visible = cards.filter(card => {
    const cardScenes = card.dataset.scenes.split(',');
    const cardFeatures = card.dataset.features.split(',');
    const matchesText = !query || card.dataset.search.toLowerCase().includes(query) || card.querySelector('h3').textContent.toLowerCase().includes(query);
    return matchesText
      && scenes.every(value => cardScenes.includes(value))
      && features.every(value => cardFeatures.includes(value))
      && Number(card.dataset.distance) <= distance
      && Number(card.dataset.price) <= budget
      && (!showSavedOnly || saved.includes(card.dataset.id));
  });

  const sort = document.querySelector('#sort').value;
  visible.sort((a, b) => {
    if (sort === 'distance') return Number(a.dataset.distance) - Number(b.dataset.distance);
    if (sort === 'price') return Number(a.dataset.price) - Number(b.dataset.price);
    if (sort === 'freshness') return b.dataset.date.localeCompare(a.dataset.date);
    return cards.indexOf(a) - cards.indexOf(b);
  });

  cards.forEach(card => card.hidden = true);
  visible.forEach(card => { card.hidden = false; grid.appendChild(card); });
  resultCount.textContent = visible.length;
  emptyState.hidden = visible.length > 0;

  const chosen = [...scenes, ...features].map(value => labels[value]);
  if (showSavedOnly) chosen.unshift('保存したカフェ');
  resultSummary.textContent = chosen.length ? `「${chosen.join('・')}」に合う候補です。` : '条件を選ぶと、ぴったりの店に絞れます。';
}

function resetFilters() {
  filterForm.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = false; });
  document.querySelector('#search').value = '';
  document.querySelector('#sort').value = 'recommended';
  document.querySelector('#distance').value = '99';
  document.querySelector('#budget').value = '9999';
  showSavedOnly = false;
  document.querySelector('[data-saved-filter]').classList.remove('is-active');
  applyFilters();
}

filterForm.addEventListener('input', applyFilters);
filterForm.addEventListener('change', applyFilters);
filterForm.addEventListener('reset', event => { event.preventDefault(); resetFilters(); });
filterForm.addEventListener('submit', event => {
  event.preventDefault();
  applyFilters();
  document.querySelector('#results').scrollIntoView();
});
document.querySelector('[data-clear]').addEventListener('click', resetFilters);

document.querySelectorAll('[data-preset]').forEach(button => {
  button.addEventListener('click', () => {
    resetFilters();
    const preset = presetFilters[button.dataset.preset];
    [...preset.scene, ...preset.feature].forEach(value => {
      const input = filterForm.querySelector(`input[value="${value}"]`);
      if (input) input.checked = true;
    });
    applyFilters();
    document.querySelector('#results').scrollIntoView();
  });
});

document.addEventListener('saved-cafes-change', () => {
  if (showSavedOnly) applyFilters();
});
window.addEventListener('pageshow', event => {
  if (event.persisted && showSavedOnly) applyFilters();
});

document.querySelector('[data-saved-filter]').addEventListener('click', event => {
  showSavedOnly = !showSavedOnly;
  event.currentTarget.classList.toggle('is-active', showSavedOnly);
  applyFilters();
  document.querySelector('#results').scrollIntoView();
});

document.querySelector('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault();
  const message = event.currentTarget.querySelector('.form-message');
  message.textContent = 'ありがとうございます。β版のため、現在は登録を受け付けていません。';
});

const urlQuery = new URLSearchParams(location.search).get('q');
if (urlQuery) document.querySelector('#search').value = urlQuery;
applyFilters();
