import { boot } from '../common.js';
boot();
import('../three/sections.js').then(m => m.startAds(document.getElementById('gl')));
