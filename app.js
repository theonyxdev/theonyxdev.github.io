const query = document.querySelector('#q');
const cards = [...document.querySelectorAll('[data-words]')];
const buttons = [...document.querySelectorAll('.topics button')];
let topic = '';

function update() {
  const needles = query.value.toLowerCase().replaceAll('-', '').replaceAll('ё', 'е').split(' ').filter(Boolean);
  for (const card of cards) {
    const found = needles.every((needle) => card.dataset.words.includes(needle));
    const wrongTopic = topic && card.dataset.topic && card.dataset.topic !== topic;
    card.hidden = !found || Boolean(wrongTopic);
  }
  for (const section of document.querySelectorAll('main section')) {
    section.hidden = needles.length > 0 && !section.querySelector('[data-words]:not([hidden])');
  }
  document.querySelector('#empty').hidden = cards.some((card) => !card.hidden);
}

function pick(value) {
  topic = value;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.topic === value));
  update();
}

query.addEventListener('input', () => pick(''));
query.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  query.blur();
  document.querySelector('[data-words]:not([hidden])')?.scrollIntoView({ block: 'center' });
});
for (const button of buttons) button.addEventListener('click', () => pick(button.dataset.topic));

// A link from a video to its code must work even when the search has hidden the card.
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', () => {
    query.value = '';
    pick('');
  });
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const label = button.querySelector('span');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      label.textContent = 'готово';
    } catch {
      label.textContent = 'выдели сам';
    }
    setTimeout(() => (label.textContent = 'копировать'), 1500);
  });
}
