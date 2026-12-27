import * as THREE from 'three';
import { createStage, dust, COLORS } from './base.js';

function lights(scene, a = COLORS.sky, b = COLORS.lime) {
  scene.add(new THREE.AmbientLight('#8aa6ff', 0.4));
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(4, 6, 6); scene.add(key);
  const p1 = new THREE.PointLight(a, 35, 18); p1.position.set(-4, 2, 3); scene.add(p1);
  const p2 = new THREE.PointLight(b, 25, 18); p2.position.set(4, -2, 3); scene.add(p2);
}

function fitCamera(st, base) {
  st.onResize(({ aspect }) => { st.camera.position.z = aspect < 0.9 ? base * 1.15 : base; });
}

/* ---------- Teknoloji: düğümlerden oluşan bir sinir ağı küresi ---------- */
export function startTech(canvas) {
  const st = createStage(canvas, { fov: 40, z: 7.2, bloom: 0.85, threshold: 0.75 });
  if (!st) return;
  const { scene, pointer, onFrame } = st;
  lights(scene);
  fitCamera(st, 7.2);
  const g = new THREE.Group();
  scene.add(g);

  const N = st.mobile ? 120 : 170, R = 2.1, nodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.12;
    nodes.push(new THREE.Vector3(Math.cos(th) * r * R * jitter, y * R * jitter, Math.sin(th) * r * R * jitter));
  }
  // Her düğümü en yakın üç komşusuna bağla
  const edges = [], seen = new Set(), adj = nodes.map(() => []);
  nodes.forEach((a, i) => {
    nodes.map((b, j) => [j, a.distanceToSquared(b)]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 3).forEach(([j]) => {
      const k = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(k)) return;
      seen.add(k); edges.push([i, j]); adj[i].push(j); adj[j].push(i);
    });
  });
  const lp = new Float32Array(edges.length * 6), lc = new Float32Array(edges.length * 6), c = new THREE.Color();
  edges.forEach(([i, j], e) => {
    lp.set([...nodes[i].toArray(), ...nodes[j].toArray()], e * 6);
    [i, j].forEach((n, s) => { c.lerpColors(COLORS.blue, COLORS.sky, (nodes[n].y / R + 1) / 2); lc.set([c.r, c.g, c.b], e * 6 + s * 3); });
  });
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })));

  const pg = new THREE.BufferGeometry().setFromPoints(nodes);
  const pc = new Float32Array(N * 3);
  nodes.forEach((_, i) => { const k = i % 7 === 0 ? COLORS.limeHi : COLORS.ice; pc.set([k.r, k.g, k.b], i * 3); });
  pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  g.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, depthWrite: false })));

  // Merkezdeki çekirdek
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), new THREE.MeshPhysicalMaterial({ color: COLORS.sky, metalness: 0.2, roughness: 0.1, clearcoat: 1, emissive: COLORS.blue, emissiveIntensity: 0.9, flatShading: true }));
  g.add(core);
  const coreWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.95, 1)), new THREE.LineBasicMaterial({ color: COLORS.limeHi, transparent: true, opacity: 0.5 }));
  g.add(coreWire);
  const rings = [0.4, -0.7].map((tilt, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(2.75 + i * 0.25, 0.008, 6, 160), new THREE.MeshBasicMaterial({ color: i ? COLORS.limeHi : COLORS.sky, transparent: true, opacity: 0.7 }));
    m.rotation.set(Math.PI / 2 + tilt, tilt, 0); g.add(m); return m;
  });

  // Ağ üzerinde dolaşan ışık atımları
  const pulses = Array.from({ length: st.mobile ? 18 : 30 }, (_, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: k % 3 ? COLORS.limeHi : '#ffffff' }));
    g.add(m);
    const a = Math.floor(Math.random() * N);
    return { m, a, b: adj[a][0] ?? 0, t: Math.random(), v: 0.9 + Math.random() * 0.9 };
  });

  scene.add(dust(st.mobile ? 300 : 600, 12));
  onFrame((t, dt) => {
    g.rotation.y = t * 0.12 + pointer.sx * 0.6;
    g.rotation.x = -pointer.sy * 0.35 + Math.sin(t * 0.3) * 0.08;
    core.rotation.set(t * 0.4, t * 0.6, 0);
    coreWire.rotation.set(-t * 0.2, -t * 0.3, 0);
    core.scale.setScalar(1 + Math.sin(t * 2.2) * 0.04);
    rings[0].rotation.z = t * 0.2; rings[1].rotation.z = -t * 0.15;
    pulses.forEach(p => {
      p.t += dt * p.v;
      if (p.t >= 1) { p.t = 0; p.a = p.b; const n = adj[p.a]; p.b = n[Math.floor(Math.random() * n.length)] ?? p.a; }
      p.m.position.lerpVectors(nodes[p.a], nodes[p.b], p.t);
    });
  });
}

/* ---------- Reklam: megafon, ses halkaları ve uçuşan gönderi kartları ---------- */
function cardTexture(kind, accent) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320;
  const x = cv.getContext('2d');
  const rr = (X, Y, W, H, R) => { x.beginPath(); x.roundRect(X, Y, W, H, R); };
  rr(6, 6, 244, 308, 26); x.fillStyle = 'rgba(10,20,55,0.94)'; x.fill(); x.lineWidth = 4; x.strokeStyle = accent; x.stroke();
  const gr = x.createLinearGradient(0, 20, 256, 170); gr.addColorStop(0, '#173daa'); gr.addColorStop(1, accent);
  rr(22, 22, 212, 150, 16); x.fillStyle = gr; x.fill();
  x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
  const cx = 128, cy = 97;
  if (kind === 'heart') {
    x.beginPath(); x.moveTo(cx, cy + 34); x.bezierCurveTo(cx - 60, cy - 6, cx - 28, cy - 52, cx, cy - 20); x.bezierCurveTo(cx + 28, cy - 52, cx + 60, cy - 6, cx, cy + 34); x.fill();
  } else if (kind === 'play') {
    x.beginPath(); x.arc(cx, cy, 44, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(cx - 14, cy - 22); x.lineTo(cx + 24, cy); x.lineTo(cx - 14, cy + 22); x.closePath(); x.fill();
  } else if (kind === 'chart') {
    [[-50, 30], [-18, 50], [14, 70], [46, 92]].forEach(([dx, h]) => { rr(cx + dx - 12, cy + 44 - h, 26, h, 6); x.fill(); });
  } else {
    x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill();
  }
  x.fillStyle = 'rgba(255,255,255,0.85)'; rr(26, 196, 150, 16, 8); x.fill();
  x.fillStyle = 'rgba(160,180,230,0.55)'; rr(26, 224, 204, 12, 6); x.fill(); rr(26, 246, 170, 12, 6); x.fill();
  x.fillStyle = accent; x.beginPath(); x.arc(212, 282, 14, 0, Math.PI * 2); x.fill();
  rr(26, 274, 90, 16, 8); x.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function startAds(canvas) {
  const st = createStage(canvas, { fov: 38, z: 8.4, bloom: 0.6, threshold: 0.95 });
  if (!st) return;
  const { scene, pointer, onFrame } = st;
  lights(scene, COLORS.sky, COLORS.limeHi);
  fitCamera(st, 8.4);
  const root = new THREE.Group();
  scene.add(root);

  const horn = new THREE.Group();
  horn.rotation.set(0.15, -0.55, 0.22);
  root.add(horn);
  const prof = [[0.12, -0.9], [0.18, -0.6], [0.24, -0.25], [0.42, 0.2], [0.75, 0.62], [1.02, 0.9], [1.06, 0.95]].map(([a, b]) => new THREE.Vector2(a, b));
  const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshPhysicalMaterial({ color: '#d9e3ff', metalness: 0.35, roughness: 0.22, clearcoat: 1, side: THREE.DoubleSide }));
  shell.rotation.z = -Math.PI / 2; horn.add(shell);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ color: COLORS.sky }));
  inner.position.x = 0.9; inner.rotation.y = Math.PI / 2; horn.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 12, 64), new THREE.MeshStandardMaterial({ color: COLORS.lime, emissive: COLORS.lime, emissiveIntensity: 0.7 }));
  rim.position.x = 0.95; rim.rotation.y = Math.PI / 2; horn.add(rim);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 24), new THREE.MeshPhysicalMaterial({ color: COLORS.blue, metalness: 0.5, roughness: 0.25, clearcoat: 1 }));
  body.rotation.z = Math.PI / 2; body.position.x = -1.15; horn.add(body);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.2), new THREE.MeshPhysicalMaterial({ color: COLORS.blue, metalness: 0.5, roughness: 0.3 }));
  grip.position.set(-0.85, -0.45, 0); grip.rotation.z = 0.25; horn.add(grip);

  const waves = Array.from({ length: 4 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 80), new THREE.MeshBasicMaterial({ color: i % 2 ? COLORS.sky : COLORS.limeHi, transparent: true, depthWrite: false }));
    m.rotation.y = Math.PI / 2; horn.add(m); return m;
  });

  const kinds = ['heart', 'play', 'chart', 'star', 'heart', 'play'];
  const accents = ['#a5cc02', '#1f8fff', '#7fd0ff', '#c4f01a', '#1f8fff', '#a5cc02'];
  const orbit = new THREE.Group(); orbit.rotation.x = 0.35; root.add(orbit);
  const cards = kinds.map((k, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.975), new THREE.MeshBasicMaterial({ map: cardTexture(k, accents[i]), transparent: true, side: THREE.DoubleSide, toneMapped: false }));
    orbit.add(m); return { m, a: (i / kinds.length) * Math.PI * 2 };
  });

  // Yükselen küçük ışıltılar
  const sparks = Array.from({ length: st.mobile ? 30 : 60 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? COLORS.limeHi : COLORS.ice }));
    m.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3);
    m.userData.v = 0.2 + Math.random() * 0.5; root.add(m); return m;
  });
  scene.add(dust(st.mobile ? 300 : 600, 12));

  onFrame((t, dt) => {
    root.rotation.y = pointer.sx * 0.5;
    root.rotation.x = -pointer.sy * 0.25;
    horn.position.y = Math.sin(t * 1.1) * 0.08;
    horn.rotation.z = 0.22 + Math.sin(t * 0.7) * 0.06;
    rim.material.emissiveIntensity = 0.6 + Math.sin(t * 6) * 0.3;
    waves.forEach((w, i) => {
      const k = (t * 0.45 + i / waves.length) % 1;
      w.position.x = 1.0 + k * 2.4;
      w.scale.setScalar(1 + k * 1.6);
      w.material.opacity = (1 - k) * 0.9;
    });
    cards.forEach((c, i) => {
      const a = c.a + t * 0.25;
      c.m.position.set(Math.cos(a) * 2.7, Math.sin(a * 2 + i) * 0.25, Math.sin(a) * 2.1);
      c.m.lookAt(st.camera.position);
      c.m.rotation.z += Math.sin(t + i) * 0.1;
      c.m.scale.setScalar(0.85 + (Math.sin(a) + 1) * 0.15);
    });
    sparks.forEach(s => { s.position.y += s.userData.v * dt; s.rotation.x += dt * 2; if (s.position.y > 2.8) s.position.y = -2.8; });
  });
}
