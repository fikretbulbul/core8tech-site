import { boot } from '../common.js';
boot();
const cv = document.getElementById('gl');
const labels = document.getElementById('labels');
import('../three/hub.js').then(m => m.startHub(cv, labels, document.getElementById('picks'))).catch(() => { cv.remove(); labels.hidden = true; });
