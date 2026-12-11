const language = document.querySelector('.lang-switch');
document.addEventListener('click', event => {
  if (!language.contains(event.target)) language.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && language.open) {
    language.open = false;
    language.querySelector('summary').focus();
  }
});

const recommended = document.querySelector('#recommended-download');
if (recommended) {
  const ua = navigator.userAgent;
  const id = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows'
    : /Macintosh/.test(ua) ? 'macos' : /Linux/.test(ua) && !/CrOS/.test(ua) ? 'linux' : '';
  const card = document.getElementById('download-' + id);
  if (card) {
    card.classList.add('current');
    card.querySelector('.this-device').hidden = false;
    const primary = card.querySelector('.download-btn');
    if (primary && ['ios','windows','android'].includes(id)) {
      recommended.href = primary.href;
      recommended.textContent = primary.textContent;
    } else {
      recommended.href = '#' + card.id;
    }
  }
}

const form = document.querySelector('#feedback-form');
if (form) {
  form.hidden = false;
  const status = document.querySelector('#form-status');
  const preview = document.querySelector('#report-text');
  const report = () => {
    const data = new FormData(form);
    return [data.get('platform'), data.get('version').trim()].filter(Boolean).join(' · ') +
      '\n\n' + data.get('detail').trim();
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    preview.value = report();
    preview.hidden = false;
    status.textContent = form.dataset.draft;
    const subject = 'FlashCast · ' + document.querySelector('h1').textContent + ' · ' + form.elements.platform.value;
    location.href = 'mailto:info@by-wave.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(preview.value);
  });
  document.querySelector('#copy-report').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    preview.value = report();
    try {
      await navigator.clipboard.writeText(preview.value);
      status.textContent = form.dataset.copied;
    } catch {
      preview.hidden = false;
      preview.focus();
      preview.select();
      status.textContent = form.dataset.copyFail;
    }
  });
}
