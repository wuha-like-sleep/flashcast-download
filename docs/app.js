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


function initializeDevices(picker, detected) {
  const tabs = Array.from(picker.querySelectorAll('[role=tab]'));
  const select = picker.querySelector('select');
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function choose(index) {
    select.selectedIndex = index;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function hashIndex() {
    return panels.findIndex(panel => '#' + panel.id === location.hash);
  }
  tabs.forEach((tab,index) => {
    panels[index].setAttribute('role','tabpanel');
    panels[index].setAttribute('aria-label',tab.textContent);
    panels[index].tabIndex = 0;
    tab.addEventListener('click',() => choose(index));
    tab.addEventListener('keydown',event => {
      const next = {ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      choose(next);
      tabs[next].focus();
    });
  });
  select.addEventListener('change',() => choose(select.selectedIndex));
  const linked = hashIndex();
  choose(linked >= 0 ? linked : Math.max(0,tabs.findIndex(tab => tab.dataset.device === detected)));
  picker.hidden = false;
  picker.parentElement.classList.add('interactive');
  function followHash() {
    const index = hashIndex();
    if (index >= 0) { choose(index); panels[index].scrollIntoView(); }
  }
  window.addEventListener('hashchange',followHash);
  if (linked >= 0) followHash();
}

const sectionIndex = document.querySelector('.reading-index');
if (sectionIndex) {
  const wide = matchMedia('(min-width: 900px)');
  function setIndexLayout() { sectionIndex.open = wide.matches; }
  setIndexLayout();
  wide.addEventListener('change',setIndexLayout);
  sectionIndex.addEventListener('click',event => {
    if (event.target.closest('nav a') && !wide.matches) sectionIndex.open = false;
  });
}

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
  initializeDevices(document.querySelector('.device-picker'),platform);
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
