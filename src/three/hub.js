import { pageHref } from '../routes.js';
import { getLang } from '../i18n.js';
import * as THREE from 'three';
import { createStage, dust, pulseMaterial, COLORS } from './base.js';
import { sound } from '../sound.js';

// Logodaki sonsuzluk (yatık 8) eğrisi; ortadaki kesişimde z ile ayrılır
class Lemniscate extends THREE.Curve {
  constructor(a = 2.2) { super(); this.a = a; }
  getPoint(t, out = new THREE.Vector3()) {
    const u = t * Math.PI * 2, s = Math.sin(u), c = Math.cos(u), d = 1 + s * s;
    return out.set((this.a * c) / d, (this.a * s * c) / d, 0.34 * s);
  }
}

function gradientColors(geo, stops) {
  const uv = geo.attributes.uv, n = uv.count, col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const t = uv.getX(i);
    // sol halka mavi, orta elektrik mavisi, sağ uç lime (logodaki geçiş)
    const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    if (k < 0.5) c.lerpColors(stops[0], stops[1], k * 2); else c.lerpColors(stops[1], stops[2], (k - 0.5) * 2);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

function techWorld() {
  const g = new THREE.Group();
  const ico = new THREE.IcosahedronGeometry(0.62, 1);
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(ico), new THREE.LineBasicMaterial({ color: COLORS.sky, transparent: true, opacity: 0.9 })));
  const pts = new THREE.Points(ico, new THREE.PointsMaterial({ color: COLORS.limeHi, size: 0.07 }));
  g.add(pts);
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 2), new THREE.MeshStandardMaterial({ color: COLORS.sky, emissive: COLORS.sky, emissiveIntensity: 1.6 })));
  return g;
}

function gamesWorld() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: '#3552b8', roughness: 0.55, metalness: 0.1, flatShading: true });
  const roof = new THREE.MeshStandardMaterial({ color: COLORS.lime, emissive: COLORS.lime, emissiveIntensity: 0.35, roughness: 0.4, flatShading: true });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.62, 0.7, 0.16, 7), new THREE.MeshStandardMaterial({ color: '#7fa514', roughness: 0.8, flatShading: true }), 0, -0.42, 0);
  add(new THREE.BoxGeometry(0.42, 0.6, 0.42), stone, 0, -0.06, 0);
  add(new THREE.ConeGeometry(0.32, 0.36, 4), roof, 0, 0.42, 0).rotation.y = Math.PI / 4;
  for (const [x, z] of [[-0.38, 0.28], [0.38, 0.28], [-0.38, -0.28], [0.38, -0.28]]) {
    add(new THREE.CylinderGeometry(0.11, 0.12, 0.5, 8), stone, x, -0.12, z);
    add(new THREE.ConeGeometry(0.15, 0.24, 8), roof, x, 0.25, z);
  }
  const flag = add(new THREE.PlaneGeometry(0.18, 0.1), new THREE.MeshBasicMaterial({ color: COLORS.limeHi, side: THREE.DoubleSide }), 0.09, 0.7, 0);
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 4), stone, 0, 0.66, 0);
  g.userData.flag = flag;
  return g;
}

function adsWorld() {
  const g = new THREE.Group();
  const prof = [[0.05, -0.45], [0.09, -0.3], [0.12, -0.1], [0.2, 0.12], [0.36, 0.32], [0.5, 0.45], [0.52, 0.47]].map(([x, y]) => new THREE.Vector2(x, y));
  const horn = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshPhysicalMaterial({ color: '#e6f0ff', metalness: 0.3, roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide }));
  horn.rotation.z = -Math.PI / 2;
  g.add(horn);
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 48), new THREE.MeshBasicMaterial({ color: i % 2 ? COLORS.sky : COLORS.limeHi, transparent: true }));
    r.rotation.y = Math.PI / 2;
    g.add(r); rings.push(r);
  }
  g.userData.rings = rings;
  return g;
}

export function startHub(canvas, labelsEl, picksEl) {
  const st = createStage(canvas, { fov: 38, z: 10, bloom: 0.75, threshold: 0.85, env: 0.45 });
  if (!st) { if (labelsEl) labelsEl.hidden = true; return; }
  const { scene, camera, pointer, onFrame, onResize } = st;

  scene.add(new THREE.AmbientLight('#7fa0ff', 0.35));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.PointLight(COLORS.lime, 30, 20); rim.position.set(4, -2, 3); scene.add(rim);
  const rim2 = new THREE.PointLight(COLORS.sky, 40, 20); rim2.position.set(-5, 2, 2); scene.add(rim2);

  const world = new THREE.Group();
  scene.add(world);
  const mark = new THREE.Group();
  world.add(mark);

  const curve = new Lemniscate(2.2);
  const tube = new THREE.TubeGeometry(curve, 420, 0.15, 28, true);
  gradientColors(tube, [COLORS.blue, COLORS.sky, COLORS.lime]);
  mark.add(new THREE.Mesh(tube, new THREE.MeshPhysicalMaterial({
    vertexColors: true, metalness: 0.55, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08,
    emissive: '#0b2a8a', emissiveIntensity: 0.35, envMapIntensity: 0.9,
  })));
  const pm = pulseMaterial(COLORS.sky, COLORS.limeHi, { count: 3, speed: 0.12 });
  mark.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 420, 0.175, 12, true), pm));

  // Eğri üstünde koşan parlak lime küreler
  const runners = [0, 0.33, 0.66].map(o => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: COLORS.limeHi }));
    mark.add(m); return { m, o };
  });

  const stars = dust(st.mobile ? 700 : 1500);
  scene.add(stars);

  // Üç dünya (önem sırası: Technology, Advertising, Games & Apps)
  const worlds = [
    { obj: techWorld(), href: pageHref('tech', getLang()), k: 'tech', phase: 0 },
    { obj: gamesWorld(), href: pageHref('games', getLang()), k: 'games', phase: (Math.PI * 2) / 3 },
    { obj: adsWorld(), href: pageHref('ads', getLang()), k: 'ads', phase: (Math.PI * 4) / 3 },
  ];
  const orbit = new THREE.Group();
  orbit.rotation.x = 0.32;
  world.add(orbit);
  worlds.forEach(w => { orbit.add(w.obj); w.label = labelsEl?.querySelector(`[data-k="${w.k}"]`); w.hover = 0; });

  // Yerleşim: geniş ekranda sağda, telefonda üstte
  // Yerleşim: geniş ekranda sağda; telefonda tuval yazının üstünde ayrı bir alan
  let layoutScale = 1, rx = 2.6, rz = 1.6;
  const narrow = matchMedia('(max-width: 860px)');
  onResize(({ aspect }) => {
    if (!narrow.matches) { world.position.set(aspect > 1.45 ? 2.95 : 2.45, 0.2, 0); layoutScale = aspect > 1.45 ? 0.8 : 0.64; rx = 2.3; rz = 1.5; }
    else { world.position.set(0, 0.05, 0); layoutScale = Math.min(1.15, aspect * 1.15); rx = 2.0; rz = 1.2; }
    world.scale.setScalar(layoutScale);
  });

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;
  const pickTargets = worlds.map(w => w.obj);
  function pick() {
    ndc.set(pointer.x, pointer.y);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickTargets, true)[0];
    if (!hit) return null;
    return worlds.find(w => { let o = hit.object; while (o) { if (o === w.obj) return true; o = o.parent; } return false; });
  }
  canvas.addEventListener('click', () => { const w = pick(); if (w) { sound.play('open'); location.href = w.href; } });
  // Etiket ya da yazı alanındaki seçim düğmesi üstüne gelince ilgili 3D dünya öne çıkar
  let held = null;
  const hold = el => { held = worlds.find(w => w.k === el.dataset.k) || null; };
  [...(labelsEl?.querySelectorAll('a') || []), ...(picksEl?.querySelectorAll('a') || [])].forEach(a => {
    a.addEventListener('pointerenter', () => hold(a));
    a.addEventListener('focus', () => hold(a));
    a.addEventListener('pointerleave', () => { held = null; });
    a.addEventListener('blur', () => { held = null; });
  });
  worlds.forEach(w => { w.pick = picksEl?.querySelector(`[data-k="${w.k}"]`); });
  let orbitT = 0.35;

  const v = new THREE.Vector3();
  onFrame((t, dt) => {
    mark.rotation.y = Math.sin(t * 0.25) * 0.35 + pointer.sx * 0.35;
    mark.rotation.x = Math.sin(t * 0.2) * 0.12 - pointer.sy * 0.2;
    world.rotation.y = pointer.sx * 0.08;
    pm.uniforms.uTime.value = t;
    runners.forEach(r => curve.getPoint((t * 0.07 + r.o) % 1, r.m.position));
    stars.rotation.y = t * 0.012;

    let p3 = null;
    if (pointer.inside) { p3 = pick(); canvas.style.cursor = p3 ? 'pointer' : ''; }
    hovered = held || p3;
    // Bir dünya seçiliyken yörünge durur, böylece etiketler kaçmaz
    orbitT += dt * (hovered ? 0 : 0.1);
    worlds.forEach(w => {
      const a = orbitT + w.phase;
      w.obj.position.set(Math.cos(a) * rx, Math.sin(a * 2) * 0.25, Math.sin(a) * rz);
      const target = hovered === w ? 1.3 : 1;
      w.hover += (target - w.hover) * 0.12;
      w.obj.scale.setScalar(w.hover);
      w.obj.rotation.y += 0.008;
      if (w.k === 'tech') w.obj.rotation.x += 0.004;
      if (w.k === 'games') w.obj.userData.flag.rotation.y = Math.sin(t * 4) * 0.4;
      if (w.k === 'ads') {
        w.obj.rotation.y = Math.sin(t * 0.6) * 0.5;
        w.obj.userData.rings.forEach((r, i) => {
          const k = (t * 0.6 + i / 3) % 1;
          r.position.x = 0.5 + k * 1.1;
          r.scale.setScalar(0.5 + k * 1.3);
          r.material.opacity = 1 - k;
        });
      }
      if (w.label) {
        w.obj.getWorldPosition(v);
        const depth = v.z;
        v.y -= 0.95 * layoutScale; v.project(camera);
        const hw = (w.label.offsetWidth || 120) / 2 + 8;
        const x = Math.min(st.size.w - hw, Math.max(hw, (v.x * 0.5 + 0.5) * st.size.w)), y = (-v.y * 0.5 + 0.5) * st.size.h;
        w.label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        w.label.style.opacity = depth < -1.2 ? 0.35 : 1;
        w.label.style.zIndex = depth > 0 ? 3 : 1;
        w.label.classList.toggle('hot', hovered === w);
      }
      w.pick?.classList.toggle('hot', hovered === w);
    });
  });
}
