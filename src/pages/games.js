import { boot } from '../common.js';
boot();
import('../three/games3d.js').then(m => m.startGames(document.getElementById('gl'), document.getElementById('tapHint')));
