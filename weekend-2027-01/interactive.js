(() => {
  const money = new Intl.NumberFormat('ko-KR');
  const form = document.querySelector('#choices');
  function readSelection() {
    if (!form) return {};
    return Object.fromEntries(new FormData(form));
  }
  function matches(condition, selection) {
    return Object.entries(JSON.parse(condition)).every(([key, expected]) => {
      if (Array.isArray(expected)) return expected.includes(selection[key]);
      return expected === selection[key];
    });
  }
  function updateView() {
    const selection = readSelection();
    for (const row of document.querySelectorAll('[data-when]')) {
      row.hidden = !matches(row.dataset.when, selection);
    }
    for (const place of document.querySelectorAll('[data-place-when]')) {
      const active = matches(place.dataset.placeWhen, selection);
      const badge = place.querySelector('.selection-badge');
      if (!badge) continue;
      badge.dataset.active = String(active);
      badge.textContent = active ? '선택 일정' : '대체 선택지';
    }
    const total = Array.from(document.querySelectorAll('[data-cost]:not([hidden])'))
      .reduce((sum, row) => sum + Number(row.dataset.cost), 0);
    const totalCell = document.querySelector('[data-total]');
    const eachCell = document.querySelector('[data-each]');
    if (totalCell) totalCell.textContent = money.format(total) + '원';
    if (eachCell) eachCell.textContent = money.format(Math.round(total / 3)) + '원';
  }
  function restoreSelection() {
    if (!form) return;
    form.reset();
    const params = new URLSearchParams(location.search);
    for (const radio of form.querySelectorAll('input[type=radio]')) {
      if (params.get(radio.name) === radio.value) radio.checked = true;
    }
  }
  function shareCurrentSelection() {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(readSelection())) url.searchParams.set(key, value);
    try { history.replaceState(history.state, '', url); } catch {}
  }
  function toggleVideo(button) {
    const player = button.closest('.video').querySelector('.player');
    if (button.getAttribute('aria-expanded') === 'true') {
      player.replaceChildren();
      button.textContent = '▶ ' + button.dataset.label;
      button.setAttribute('aria-expanded', 'false');
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.title = button.dataset.label;
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + button.dataset.play;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    player.replaceChildren(iframe);
    button.textContent = '영상 닫기';
    button.setAttribute('aria-expanded', 'true');
  }
  for (const button of document.querySelectorAll('[data-play]')) {
    button.hidden = false;
    button.addEventListener('click', () => toggleVideo(button));
  }
  if (form) {
    restoreSelection();
    updateView();
    form.addEventListener('change', () => {
      updateView();
      shareCurrentSelection();
    });
    addEventListener('popstate', () => {
      restoreSelection();
      updateView();
    });
  }
})();
