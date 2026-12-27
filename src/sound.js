import { Howl, Howler } from 'howler';

// Arayüz sesleri varsayılan olarak kapalı; ses düğmesiyle açılır.
const KEY = 'c8-sound';
const base = (document.body.dataset.root || '') + 'sfx/';
let enabled = false;
try { enabled = localStorage.getItem(KEY) === '1'; } catch (e) { /* depolama yok */ }

let bank = null;
function load() {
  if (bank) return bank;
  bank = {
    hover: new Howl({ src: [base + 'hover.wav'], volume: 0.35 }),
    click: new Howl({ src: [base + 'click.wav'], volume: 0.4 }),
    open: new Howl({ src: [base + 'open.wav'], volume: 0.4 }),
  };
  return bank;
}

let last = 0;
export const sound = {
  get enabled() { return enabled; },
  toggle() {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) { /* depolama yok */ }
    Howler.mute(!enabled);
  },
  play(name) {
    if (!enabled) return;
    const now = performance.now();
    if (name === 'hover' && now - last < 90) return; // art arda üst üste binmesin
    last = now;
    load()[name]?.play();
  },
};
