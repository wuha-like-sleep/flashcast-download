export const API = 'https://api.github.com/repos/wuha-like-sleep/flashcast-download/releases/latest';
const base = 'https://github.com/wuha-like-sleep/flashcast-download/releases/download/';
const formats = {
  android: /^FlashCast-\d+\.\d+\.\d+-android\.apk$/,
  windows: /^FlashCast-Setup-\d+\.\d+\.\d+-windows-x64\.exe$/,
  windowsZip: /^FlashCast-\d+\.\d+\.\d+-windows-x64\.zip$/,
  macArm: /^FlashCast-\d+\.\d+\.\d+-macos-arm64\.dmg$/,
  macIntel: /^FlashCast-\d+\.\d+\.\d+-macos-x86_64\.dmg$/,
  linuxDeb: /^flashcast_\d+\.\d+\.\d+_amd64\.deb$/,
  linuxTar: /^flashcast-\d+\.\d+\.\d+-linux-amd64\.tar\.gz$/,
};
const macInstallers = {
  macArmPkg: /^FlashCast-\d+\.\d+\.\d+-macos-arm64\.pkg$/,
  macIntelPkg: /^FlashCast-\d+\.\d+\.\d+-macos-x86_64\.pkg$/,
};
const receiverFormats = {
  standardUpdate: /^FlashCast-Standard-\d+\.\d+\.\d+-amd64\.fcbundle$/,
  androidTV: /^FlashCast-TV-\d+\.\d+\.\d+-androidtv\.apk$/,
  receiverWindows: /^FlashCast-Receiver-Setup-\d+\.\d+\.\d+-windows-x64\.exe$/,
  receiverWindowsZip: /^FlashCast-Receiver-\d+\.\d+\.\d+-windows-x64\.zip$/,
  box: /^FlashCast-Box-\d+\.\d+\.\d+-amd64\.img\.xz$/,
};

function selectAssets(release, supported) {
  if (release.draft !== false || release.prerelease !== false || !/^v?\d+\.\d+\.\d+$/.test(release.tag_name)) throw new Error('Not a stable release');
  const found = {};
  for (const [key, pattern] of Object.entries(supported)) {
    const asset = (release.assets || []).find(a => pattern.test(a.name) && a.name.match(/\d+\.\d+\.\d+/)?.[0] === release.tag_name.replace(/^v/, '') && a.state === 'uploaded' && Number.isSafeInteger(a.size) && a.size > 0);
    if (!asset) continue;
    const expected = base + encodeURIComponent(release.tag_name) + '/' + encodeURIComponent(asset.name);
    if (asset.browser_download_url !== expected) continue;
    found[key] = {url: expected, name: asset.name, size: asset.size};
  }
  if (!Object.keys(found).length) throw new Error('No matching release downloads');
  return found;
}

export function senderAssets(release) {
  const {macArmPkg, macIntelPkg, ...assets} = selectAssets(release, {...formats, ...macInstallers});
  if (macArmPkg) assets.macArm = macArmPkg;
  if (macIntelPkg) assets.macIntel = macIntelPkg;
  return assets;
}

export function updateAssets(release) {
  return selectAssets(release, {...formats, ...macInstallers, ...receiverFormats});
}

export function publicDownloads(release) {
  const {macArmPkg, macIntelPkg, ...assets} = updateAssets(release);
  if (macArmPkg) assets.macArm = macArmPkg;
  if (macIntelPkg) assets.macIntel = macIntelPkg;
  return assets;
}
