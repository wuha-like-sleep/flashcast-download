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


const sourcePicker = document.querySelector('#source-picker');
if (sourcePicker) {
  const ua = navigator.userAgent;
  const platform = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows'
    : /Macintosh/.test(ua) ? 'macos' : /Linux/.test(ua) && !/CrOS/.test(ua) ? 'linux' : '';
  const card = document.getElementById('download-' + platform);
  if (card) {
    card.classList.add('current');
    card.querySelector('.this-device').hidden = false;
  }
  if (location.protocol === 'file:' && sourcePicker.dataset.site === 'mirror') {
    for (const link of document.querySelectorAll('[data-asset]')) link.href = link.dataset.mirror;
  } else {
    import('./download-routing.mjs').then(module => module.activateDownloads(sourcePicker)).catch(() => {});
  }
}

const search = document.querySelector('.faq-search');
if (search) {
  search.hidden = false;
  const input = search.querySelector('input');
  const groups = document.querySelectorAll('.faq-group');
  function filterQuestions() {
    const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const group of groups) {
      let count = 0;
      for (const question of group.querySelectorAll('details')) {
        const content = question.textContent.toLocaleLowerCase();
        question.hidden = !terms.every(term => content.includes(term));
        if (!question.hidden) count++;
      }
      group.hidden = count === 0;
      total += count;
    }
    document.querySelector('.faq-empty').hidden = total !== 0;
  }
  function openQuestion() {
    const item = document.getElementById(location.hash.slice(1));
    if (!item?.matches('.faq-group details')) return;
    input.value = '';
    filterQuestions();
    item.open = true;
    item.scrollIntoView();
  }
  input.addEventListener('input', filterQuestions);
  window.addEventListener('hashchange', openQuestion);
  openQuestion();
}
