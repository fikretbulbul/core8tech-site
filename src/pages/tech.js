import { boot } from '../common.js';
boot();
import('../three/sections.js').then(m => m.startTech(document.getElementById('gl')));
