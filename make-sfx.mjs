import { mkdirSync, writeFileSync } from 'node:fs';
import * as m from 'jsfxr';
const sfxr = m.sfxr ?? m.default.sfxr;
mkdirSync('public/sfx', { recursive: true });
// Yumuşak arayüz sesleri: üzerine gelme ve tıklama
const make = (name, preset, tweak) => {
  const p = sfxr.generate(preset);
  Object.assign(p, tweak);
  const uri = sfxr.toWave(p).dataURI;
  writeFileSync(`public/sfx/${name}.wav`, Buffer.from(uri.split(',')[1], 'base64'));
};
make('hover', 'blipSelect', { sound_vol: 0.12, p_env_decay: 0.08 });
make('click', 'pickupCoin', { sound_vol: 0.16 });
make('open', 'powerUp', { sound_vol: 0.14, p_env_decay: 0.25 });
