import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const COLORS = {
  blue: new THREE.Color('#173daa'),
  sky: new THREE.Color('#1f8fff'),
  ice: new THREE.Color('#9fd0ff'),
  lime: new THREE.Color('#a5cc02'),
  limeHi: new THREE.Color('#c4f01a'),
  navy: new THREE.Color('#050a1c'),
};

/**
 * Ortak 3D sahne: ışıltı (bloom), çevre yansıması, boyut takibi,
 * görünmüyorken durma ve hareket azaltma tercihine saygı.
 */
export function createStage(canvas, { fov = 40, z = 9, bloom = 0.7, exposure = 1.0, threshold = 0.9, env = 0.55 } = {}) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  camera.position.set(0, 0, z);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom, 0.4, threshold);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const size = { w: 1, h: 1, aspect: 1 };
  const resizeHooks = [];
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    size.w = w; size.h = h; size.aspect = w / h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloomPass.resolution.set(w * (mobile ? 0.5 : 0.75), h * (mobile ? 0.5 : 0.75));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizeHooks.forEach(f => f(size));
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // Fare / dokunma konumu (-1..1), yumuşatılmış
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, inside: false };
  addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    pointer.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);

  const frameHooks = [];
  let elapsed = 0, last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible || document.hidden) return;
    const speed = reduce ? 0.25 : 1;
    elapsed += dt * speed;
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    frameHooks.forEach(f => f(elapsed, dt * speed));
    composer.render();
  });

  resize();
  return {
    THREE, renderer, scene, camera, composer, size, pointer, mobile, reduce,
    onFrame: f => frameHooks.push(f),
    onResize: f => { resizeHooks.push(f); f(size); },
  };
}

/** Uzayda süzülen ışık tozu */
export function dust(count = 1400, radius = 18, colors = [COLORS.sky, COLORS.ice, COLORS.lime]) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.35 + Math.random() * 0.65);
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.6, r * Math.cos(ph) - 6], i * 3);
    const c = colors[i % colors.length];
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  return new THREE.Points(g, m);
}

/** Bir eğri boyunca akan ışık atımları (ince tüp üstünde) */
export function pulseMaterial(colorA, colorB, { speed = 0.18, count = 3, width = 0.06 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uA: { value: colorA }, uB: { value: colorB }, uSpeed: { value: speed }, uCount: { value: count }, uWidth: { value: width } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uTime, uSpeed, uCount, uWidth; uniform vec3 uA, uB;
      void main(){
        float x = fract(vUv.x * uCount - uTime * uSpeed * uCount);
        float p = smoothstep(uWidth * 4.0, 0.0, x) + smoothstep(1.0 - uWidth, 1.0, x) * 0.6;
        vec3 c = mix(uA, uB, vUv.x);
        gl_FragColor = vec4(c * (0.25 + p * 2.2), 0.2 + p);
      }`,
  });
}
