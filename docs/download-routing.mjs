const mirrorOrigin = 'https://flashcast.by-wave.cn';
export const manifestURL = mirrorOrigin + '/latest.json';
export const mirrorURL = name => mirrorOrigin + '/downloads/' + encodeURIComponent(name);
export function offersMirror(manifest, version, asset) {
  if (!manifest || manifest.draft !== false || manifest.prerelease !== false ||
      !Array.isArray(manifest.assets) || !/^[0-9a-f]{64}$/.test(asset.sha256)) return false;
  return manifest.assets.some(file => (file.tag_name || manifest.tag_name) === version && file.name === asset.name && file.state === 'uploaded' &&
    file.size === asset.size && file.sha256 === asset.sha256 &&
    file.browser_download_url === asset.url && file.mirror_url === mirrorURL(asset.name));
}

export function chooseSource(choice, region, available) {
  return available && (choice === 'mirror' || (choice === 'auto' && region === 'CN')) ? 'mirror' : 'github';
}

export function activateDownloads(control) {
  const select = control.querySelector('select');
  const note = control.querySelector('[role=status]');
  const links = Array.from(document.querySelectorAll('[data-asset]'), link => ({
    link, version:link.dataset.version || control.dataset.version, url:link.href, name:link.dataset.name, size:Number(link.dataset.size),
    sha256:link.dataset.sha256, available:link.hasAttribute('data-ready')
  }));
  const ownMirror = control.dataset.site === 'mirror';
  let region = '';
  let requested = false;
  try {
    const saved = sessionStorage.getItem('flashcast-source');
    if (saved === 'mirror' || saved === 'github') select.value = saved;
  } catch { /* Private browsing can disable storage. */ }

  function apply() {
    let local = 0;
    for (const asset of links) {
      const useMirror = chooseSource(select.value, region, asset.available) === 'mirror';
      asset.link.href = useMirror ? asset.link.dataset.mirror : asset.url;
      asset.link.toggleAttribute('download', useMirror && ownMirror);
      if (useMirror) local++;
    }
    const status = local === 0 ? (select.value === 'mirror' ? 'missing' : 'github')
      : local === links.length ? 'mirror' : 'mixed';
    note.textContent = control.dataset[status];
  }
  async function update() {
    apply();
    if (select.value === 'github' || requested) return;
    requested = true;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 2500);
    try {
      const response = await fetch(ownMirror ? control.dataset.manifest : manifestURL, {
        credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store', signal:abort.signal
      });
      if (!response.ok) return;
      const manifest = await response.json();
      region = response.headers.get('X-FlashCast-Region') || '';
      for (const asset of links) asset.available = offersMirror(manifest, asset.version, asset);
      apply();
    } catch { /* Pre-rendered direct links remain usable. */ }
    finally { clearTimeout(timer); }
  }
  control.hidden = false;
  select.addEventListener('change', () => {
    try { sessionStorage.setItem('flashcast-source',select.value); } catch { /* Optional preference. */ }
    update();
  });
  update();
}
