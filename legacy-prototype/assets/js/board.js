const screens = new Map(
  Array.from(document.querySelectorAll('[data-screen]'), (screen) => [screen.id, screen])
);
const screenFrames = new Set(
  Array.from(document.querySelectorAll('[data-screen] iframe'), (frame) => frame.contentWindow)
);

window.addEventListener('message', (event) => {
  if (!screenFrames.has(event.source)) return;
  const screen = screens.get(event.data);
  if (screen) {
    screen.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  }
});
