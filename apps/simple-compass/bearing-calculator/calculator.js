(() => {
  const app = document.querySelector('.calculator');
  const copy = JSON.parse(document.getElementById('calc-copy').textContent);
  const fields = [...app.querySelectorAll('.field input')];
  const [heading, target] = fields;
  const share = document.getElementById('share');
  const status = document.getElementById('share-status');
  const shareLink = document.getElementById('share-link');
  const error = document.getElementById('calc-error');
  const dial = document.querySelector('.dial');
  const locale = document.documentElement.lang;
  const format = new Intl.NumberFormat(locale, {maximumFractionDigits: 1, useGrouping: false});

  // Integer tenths keep 180-degree ties and nearly equal decimal headings exact.
  function readTenths(text) {
    const normalized = text.trim().replace(',', '.');
    if (!/^\d{1,3}(?:\.\d)?$/.test(normalized)) return null;
    const tenths = Math.round(Number(normalized) * 10);
    return tenths <= 3600 ? tenths : null;
  }

  function update() {
    const values = fields.map(field => readTenths(field.value));
    const valid = values.every(value => value !== null);
    fields.forEach((field, i) => field.setAttribute('aria-invalid', String(values[i] === null)));
    error.hidden = valid;
    share.disabled = !valid;
    dial.style.visibility = valid ? 'visible' : 'hidden';
    status.textContent = '';
    shareLink.hidden = true;
    const turn = document.getElementById('turn');
    const direction = document.getElementById('direction');
    const back = document.getElementById('back');
    if (!valid) {
      turn.textContent = back.textContent = '—';
      direction.textContent = '';
      return;
    }
    const [from, to] = values;
    const clockwise = (to - from + 3600) % 3600;
    let label = clockwise < 1800 ? copy.right : copy.left;
    if (clockwise === 0) label = copy.aligned;
    if (clockwise === 1800) label = copy.either;
    turn.textContent = format.format(Math.min(clockwise, 3600 - clockwise) / 10) + '°';
    direction.textContent = label;
    back.textContent = format.format(((to + 1800) % 3600) / 10) + '°';
    dial.querySelector('.current').style.setProperty('--angle', from / 10 + 'deg');
    dial.querySelector('.target').style.setProperty('--angle', to / 10 + 'deg');
  }

  function loadSharedReading() {
    const values = new URLSearchParams(location.hash.slice(1));
    const from = readTenths(values.get('from') || '');
    const to = readTenths(values.get('to') || '');
    if (from !== null && to !== null) {
      heading.value = format.format(from / 10);
      target.value = format.format(to / 10);
    } else {
      heading.value = heading.defaultValue;
      target.value = target.defaultValue;
    }
    update();
  }

  fields.forEach(field => {
    field.disabled = false;
    field.addEventListener('input', update);
  });
  share.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.search = '';
    url.hash = new URLSearchParams({
      from: readTenths(heading.value) / 10,
      to: readTenths(target.value) / 10,
    });
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({title: document.title, url: url.href});
        return;
      }
      await navigator.clipboard.writeText(url.href);
      status.textContent = copy.copied;
    } catch (err) {
      if (err.name === 'AbortError') return;
      status.textContent = copy.manual;
      shareLink.hidden = false;
      shareLink.value = url.href;
      shareLink.focus();
      shareLink.select();
    }
  });
  window.addEventListener('hashchange', loadSharedReading);
  loadSharedReading();
})();
