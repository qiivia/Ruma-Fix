const screenPairs = [
  ['A1-Landing-Mobile', 'A4-Landing-Desktop'],
  ['A2-Masuk-Mobile', 'D8-Masuk-Desktop'],
  ['A3-Daftar-Mobile', 'D9-Daftar-Desktop'],
  ['Main', 'D1-Beranda-Desktop'],
  ['11-Pilih-Layanan', 'D6-Pilih-Layanan-Desktop'],
  ['12-Pilih-Penyedia', 'D7-Pilih-Penyedia-Desktop'],
  ['03-Detail-Penyedia', 'D3-Detail-Checkout-Desktop'],
  ['06-Tracker', 'D5-Pesanan-Desktop'],
  ['16-Lacak', 'D11-Lacak-Desktop'],
  ['13-Ulasan', 'D12-Ulasan-Desktop'],
  ['14-Profil', 'D10-Profil-Desktop'],
  ['17-Chat-CS', 'D13-Chat-CS-Desktop'],
];
const isSitePage = window.parent === window;
const desktopView = window.matchMedia('(min-width: 900px)');
const screenSuffix = '.dc.html';

function useResponsiveScreen() {
  const current = new URL(window.location.href);
  const filename = current.pathname.split('/').pop();
  const fromEntry = document.body.hasAttribute('data-site-entry');
  const pair = fromEntry ? screenPairs[0] : screenPairs.find(
    (screens) => screens.some((screen) => `${screen}${screenSuffix}` === filename)
  );
  if (!pair) return;

  const [kind, screen] = desktopView.matches ? ['desktop', pair[1]] : ['mobile', pair[0]];
  const path = `${fromEntry ? 'pages/' : '../'}${kind}/${screen}${screenSuffix}`;
  const next = new URL(path, current);
  next.search = current.search;
  next.hash = current.hash;
  if (next.href === current.href) return;
  window.location.replace(next.href);
  return true;
}

function openScreen(path) {
  if (isSitePage) {
    window.location.href = path;
  } else {
    window.parent.postMessage(path.split('/').pop(), '*');
  }
}

if (isSitePage) {
  document.documentElement.classList.add('site-view');
  useResponsiveScreen();
  desktopView.addEventListener('change', useResponsiveScreen);
}

window.addEventListener('click', (event) => {
  if (event.defaultPrevented || isSitePage) return;
  const link = event.target.closest('a[href$=".dc.html"]');
  if (!link) return;
  event.preventDefault();
  openScreen(link.getAttribute('href'));
});
