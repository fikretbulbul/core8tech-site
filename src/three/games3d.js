import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';
import { createStage, dust, COLORS } from './base.js';
import { sound } from '../sound.js';

/*
  Oyunlar sahnesi: masada duran parlak bir telefon. Ekranından bir ışık
  sütunu yükseliyor, sütunun üstünde Castle Conquest kalesi parça parça
  kuruluyor. Çevresinde oyunlarımızın simgeleri dönüyor. Dokununca kale
  havai fişek atıyor, simgeler takla atıyor.
*/

const root = document.body.dataset.root || '';

function rounded(x, X, Y, W, H, R) { x.beginPath(); x.roundRect(X, Y, W, H, R); }

function screenTexture() {
  const cv = document.createElement('canvas'); cv.width = 340; cv.height = 690;
  const x = cv.getContext('2d');
  rounded(x, 0, 0, 340, 690, 44); x.save(); x.clip();
  const g = x.createLinearGradient(0, 0, 0, 690);
  g.addColorStop(0, '#0b1a55'); g.addColorStop(0.55, '#1238a8'); g.addColorStop(1, '#1f8fff');
  x.fillStyle = g; x.fillRect(0, 0, 340, 690);
  x.strokeStyle = 'rgba(160,200,255,0.16)'; x.lineWidth = 2;
  for (let i = 0; i <= 340; i += 34) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 690); x.stroke(); }
  for (let j = 0; j <= 690; j += 34) { x.beginPath(); x.moveTo(0, j); x.lineTo(340, j); x.stroke(); }
  const r = x.createRadialGradient(170, 345, 10, 170, 345, 170);
  r.addColorStop(0, 'rgba(196,240,26,0.95)'); r.addColorStop(0.35, 'rgba(165,204,2,0.45)'); r.addColorStop(1, 'rgba(165,204,2,0)');
  x.fillStyle = r; x.fillRect(0, 175, 340, 340);
  x.restore();
  x.fillStyle = '#050a1c'; rounded(x, 125, 18, 90, 22, 11); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.75)'; rounded(x, 120, 664, 100, 8, 4); x.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Uygulama simgeleri (Castle Conquest gerçek simgesiyle)
function iconTexture(kind) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const frame = (a, b) => {
    rounded(x, 0, 0, 256, 256, 56); x.save(); x.clip();
    const g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  };
  x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  if (kind === 'cc') {
    frame('#3a1f4f', '#c2552c');
    x.restore();
    const img = new Image();
    img.onload = () => { x.save(); rounded(x, 0, 0, 256, 256, 56); x.clip(); x.drawImage(img, 0, 0, 256, 256); x.restore(); tex.needsUpdate = true; };
    img.src = root + 'img/castle-conquest-icon.webp';
    return tex;
  }
  if (kind === 'paws') {
    frame('#1f8fff', '#173daa');
    x.fillStyle = '#fff';
    [[128, 150, 40, 34], [80, 98, 15, 19], [108, 76, 15, 19], [148, 76, 15, 19], [176, 98, 15, 19]].forEach(([cx, cy, rx, ry]) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); });
  } else if (kind === 'trek') {
    frame('#4c6b00', '#a5cc02');
    x.fillStyle = '#fff'; x.beginPath();
    x.moveTo(70, 80); x.lineTo(108, 80); x.arc(128, 80, 20, Math.PI, 0); x.lineTo(186, 80); x.lineTo(186, 118);
    x.arc(186, 138, 20, -Math.PI / 2, Math.PI / 2); x.lineTo(186, 196); x.lineTo(148, 196); x.arc(128, 196, 20, 0, Math.PI, true);
    x.lineTo(70, 196); x.lineTo(70, 158); x.arc(70, 138, 20, Math.PI / 2, -Math.PI / 2, true); x.closePath(); x.fill();
    x.fillStyle = '#173daa'; x.beginPath(); x.arc(128, 138, 16, 0, Math.PI * 2); x.fill();
  } else {
    frame('#0d1f5e', '#1f8fff');
    x.fillStyle = '#fff'; x.beginPath();
    x.moveTo(60, 104); x.quadraticCurveTo(128, 80, 128, 112); x.quadraticCurveTo(128, 80, 196, 104);
    x.lineTo(196, 196); x.quadraticCurveTo(128, 172, 128, 204); x.quadraticCurveTo(128, 172, 60, 196); x.closePath(); x.fill();
    x.strokeStyle = '#173daa'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 112); x.lineTo(128, 204); x.stroke();
    x.fillStyle = '#c4f01a'; x.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(128 + Math.cos(a) * r, 52 + Math.sin(a) * r); }
    x.closePath(); x.fill();
  }
  x.restore();
  return tex;
}

function starShape(R = 0.26, r = 0.11) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r : R, a = Math.PI / 2 + (i * Math.PI) / 5;
    i ? s.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : s.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  return s;
}

export function startGames(canvas, hintEl) {
  const st = createStage(canvas, { fov: 34, z: 10.5, bloom: 0.6, threshold: 0.95, env: 0.55 });
  if (!st) { if (hintEl) hintEl.hidden = true; return; }
  const { scene, camera, pointer, onFrame, onResize } = st;
  const look = new THREE.Vector3(0, 0.55, 0);
  onResize(({ aspect }) => { camera.position.set(0, 2.7, aspect < 0.9 ? 12.4 : 11.2); camera.lookAt(look); });

  scene.add(new THREE.AmbientLight('#8aa6ff', 0.35));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(3, 7, 6); scene.add(key);
  const rimL = new THREE.PointLight(COLORS.limeHi, 22, 14); rimL.position.set(3.5, 1.5, -2.5); scene.add(rimL);
  const beamLight = new THREE.PointLight(COLORS.sky, 6, 5); beamLight.position.set(0, -1.1, 0.4); scene.add(beamLight);

  const world = new THREE.Group();
  scene.add(world);

  /* Telefon */
  const phone = new THREE.Group();
  phone.position.set(0, -1.45, 0.25);
  phone.rotation.set(-Math.PI / 2 + 0.22, 0, 0.32);
  phone.scale.setScalar(0.82);
  world.add(phone);
  phone.add(new THREE.Mesh(new RoundedBoxGeometry(2.02, 3.9, 0.12, 5, 0.3), new THREE.MeshPhysicalMaterial({ color: COLORS.sky, metalness: 0.9, roughness: 0.25 })));
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.96, 3.84, 0.2, 5, 0.28), new THREE.MeshPhysicalMaterial({ color: '#0a1233', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }));
  phone.add(body);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture(), transparent: true, toneMapped: false, color: new THREE.Color(0.15, 0.15, 0.15) });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 3.62), screenMat);
  screen.position.z = 0.102; phone.add(screen);
  const screenTop = new THREE.Vector3();
  phone.updateMatrixWorld(true);
  screen.getWorldPosition(screenTop);

  /* Işık sütunu */
  const beamH = 2.15;
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOn: { value: 0 }, uA: { value: COLORS.sky }, uB: { value: COLORS.limeHi } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uTime, uOn; uniform vec3 uA, uB;
      void main(){
        float fade = pow(1.0 - vUv.y, 1.6);
        float scan = 0.55 + 0.45 * sin(vUv.y * 46.0 - uTime * 5.0);
        float rays = 0.7 + 0.3 * sin(vUv.x * 6.2831 * 9.0 + uTime * 0.6);
        vec3 c = mix(uA, uB, vUv.y * 0.8);
        gl_FragColor = vec4(c, fade * scan * rays * 0.42 * uOn);
      }`,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 0.78, beamH, 64, 1, true), beamMat);
  beam.position.set(screenTop.x, screenTop.y + beamH / 2, screenTop.z);
  world.add(beam);

  /* Sütunda yükselen kıvılcımlar */
  const SP = st.mobile ? 50 : 90;
  const spPos = new Float32Array(SP * 3), spSeed = [];
  for (let i = 0; i < SP; i++) spSeed.push({ a: Math.random() * Math.PI * 2, r: Math.random(), y: Math.random(), v: 0.25 + Math.random() * 0.45 });
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ color: COLORS.limeHi, size: 0.06, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  world.add(sparks);

  /* Hologram ada ve kale */
  const holo = new THREE.Group();
  const holoY = screenTop.y + beamH + 0.02;
  holo.position.set(screenTop.x, holoY, screenTop.z);
  world.add(holo);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.32, 0.16, 6), new THREE.MeshPhysicalMaterial({ color: '#173daa', metalness: 0.3, roughness: 0.15, clearcoat: 1, emissive: '#0d2a8a', emissiveIntensity: 0.5, transparent: true, opacity: 0.92 }));
  holo.add(plate);
  const plateEdge = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry), new THREE.LineBasicMaterial({ color: COLORS.sky }));
  holo.add(plateEdge);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.06, 6), new THREE.MeshStandardMaterial({ color: '#86b817', roughness: 0.8, flatShading: true }));
  grass.position.y = 0.1; holo.add(grass);

  const castle = new THREE.Group();
  castle.position.y = 0.13; castle.rotation.y = Math.PI / 6;
  holo.add(castle);
  const stone = new THREE.MeshStandardMaterial({ color: '#c9d3f7', roughness: 0.5 });
  const stone2 = new THREE.MeshStandardMaterial({ color: '#9aa9e6', roughness: 0.5 });
  const roof = new THREE.MeshStandardMaterial({ color: '#9cc400', emissive: COLORS.lime, emissiveIntensity: 0.18, roughness: 0.4, flatShading: true });
  const glow = new THREE.MeshBasicMaterial({ color: '#ffe48a', toneMapped: false });
  const parts = [];
  const part = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; castle.add(m); parts.push({ m, y }); return m; };
  part(new THREE.BoxGeometry(1.36, 0.42, 1.06), stone, 0, 0.21, 0);
  for (let i = -3; i <= 3; i++) { part(new THREE.BoxGeometry(0.11, 0.11, 0.11), stone, i * 0.2, 0.47, 0.53); part(new THREE.BoxGeometry(0.11, 0.11, 0.11), stone, i * 0.2, 0.47, -0.53); }
  part(new THREE.BoxGeometry(0.3, 0.3, 0.04), new THREE.MeshStandardMaterial({ color: '#16204d' }), 0, 0.15, 0.54);
  part(new THREE.BoxGeometry(0.62, 1.0, 0.62), stone, 0, 0.72, -0.08);
  part(new THREE.BoxGeometry(0.1, 0.16, 0.02), glow, -0.13, 0.86, 0.235);
  part(new THREE.BoxGeometry(0.1, 0.16, 0.02), glow, 0.13, 0.86, 0.235);
  part(new THREE.ConeGeometry(0.5, 0.62, 4), roof, 0, 1.53, -0.08, Math.PI / 4);
  for (const [x, z] of [[-0.68, 0.53], [0.68, 0.53], [-0.68, -0.53], [0.68, -0.53]]) {
    part(new THREE.CylinderGeometry(0.19, 0.21, 0.88, 12), stone2, x, 0.44, z);
    part(new THREE.BoxGeometry(0.06, 0.12, 0.02), glow, x, 0.62, z + 0.2);
    part(new THREE.ConeGeometry(0.27, 0.46, 12), roof, x, 1.11, z);
  }
  part(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 5), stone2, 0, 2.08, -0.08);
  const flagGeo = new THREE.PlaneGeometry(0.36, 0.2, 10, 1);
  const flag = part(flagGeo, new THREE.MeshBasicMaterial({ color: COLORS.limeHi, side: THREE.DoubleSide, toneMapped: false }), 0.19, 2.22, -0.08);
  const flagBase = flagGeo.attributes.position.array.slice();
  // Adadaki ağaçlar
  for (const [x, z, s] of [[1.0, 0.25, 1], [-0.95, 0.45, 0.85], [0.3, -1.0, 0.8], [-0.55, -0.95, 0.7], [0.85, -0.6, 0.75]]) {
    const tr = new THREE.Group(); tr.position.set(x, 0.13, z); holo.add(tr);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.045 * s, 0.18 * s, 5), new THREE.MeshStandardMaterial({ color: '#6b4a2e' }));
    trunk.position.y = 0.09 * s; tr.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.2 * s, 0.48 * s, 7), new THREE.MeshStandardMaterial({ color: '#4f8f12', flatShading: true }));
    crown.position.y = 0.42 * s; tr.add(crown);
    parts.push({ m: tr, y: 0.13, tree: true });
  }

  /* Dönen uygulama simgeleri */
  const ring = new THREE.Group(); ring.position.copy(holo.position).add(new THREE.Vector3(0, 0.45, 0)); world.add(ring);
  const tileBack = new THREE.MeshPhysicalMaterial({ color: '#0a1233', metalness: 0.5, roughness: 0.25, clearcoat: 1 });
  const tiles = ['cc', 'paws', 'trek', 'fka'].map((k, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.72, 0.08, 4, 0.14), tileBack));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), new THREE.MeshBasicMaterial({ map: iconTexture(k), transparent: true, toneMapped: false }));
    face.position.z = 0.045; g.add(face);
    ring.add(g);
    return { g, a: (i / 4) * Math.PI * 2, spin: 0 };
  });

  /* Süzülen oyun parçaları: yıldız, altın, elmas, yön tuşu */
  const tokens = [];
  const token = (mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.userData.base = y; world.add(mesh); tokens.push(mesh); return mesh; };
  token(new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(), { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#a8d40a', emissive: COLORS.lime, emissiveIntensity: 0.15, metalness: 0.15, roughness: 0.4 })), -2.15, 2.0, 0.2);
  const coin = token(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 32), new THREE.MeshStandardMaterial({ color: '#e4ff6a', metalness: 0.55, roughness: 0.25, emissive: '#5a7000', emissiveIntensity: 0.3 })), 2.1, 1.75, 0.3);
  coin.rotation.x = Math.PI / 2;
  token(new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: COLORS.sky, emissive: COLORS.sky, emissiveIntensity: 1.1, flatShading: true })), 2.0, -0.55, 1.1);
  const pad = new THREE.Group();
  const padMat = new THREE.MeshPhysicalMaterial({ color: '#2a56d6', metalness: 0.4, roughness: 0.3, clearcoat: 1 });
  pad.add(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.17, 0.12, 3, 0.05), padMat));
  pad.add(new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.5, 0.12, 3, 0.05), padMat));
  token(pad, -2.05, -0.4, 1.0);

  scene.add(dust(st.mobile ? 260 : 520, 12));

  /* Dokununca havai fişek */
  const BURST = 90;
  const bursts = [0, 1, 2].map(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(BURST * 3), col = new Float32Array(BURST * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    world.add(pts);
    return { pts, vel: new Float32Array(BURST * 3), life: 0 };
  });
  let nextBurst = 0;
  const palette = [COLORS.limeHi, COLORS.sky, new THREE.Color('#ffffff'), new THREE.Color('#ffe48a')];
  const tip = new THREE.Vector3();
  function firework() {
    const b = bursts[nextBurst++ % bursts.length];
    flag.getWorldPosition(tip);
    tip.y += 0.9 + Math.random() * 0.5; tip.x += (Math.random() - 0.5) * 1.2;
    world.worldToLocal(tip);
    const p = b.pts.geometry.attributes.position, c = b.pts.geometry.attributes.color;
    const hue = palette[Math.floor(Math.random() * 2)];
    for (let i = 0; i < BURST; i++) {
      p.setXYZ(i, tip.x, tip.y, tip.z);
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = 1.4 + Math.random() * 1.2, q = Math.sqrt(1 - u * u);
      b.vel.set([q * Math.cos(th) * s, u * s, q * Math.sin(th) * s], i * 3);
      const k = Math.random() < 0.7 ? hue : palette[2 + (i % 2)];
      c.setXYZ(i, k.r, k.g, k.b);
    }
    p.needsUpdate = c.needsUpdate = true;
    b.life = 1;
  }

  let ready = false;
  function celebrate() {
    if (!ready) return;
    firework();
    setTimeout(firework, 180);
    sound.play('open');
    gsap.fromTo(castle.position, { y: 0.13 }, { y: 0.32, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out' });
    tiles.forEach((t, i) => gsap.to(t, { spin: t.spin + Math.PI * 2, duration: 0.9, delay: i * 0.06, ease: 'power3.out' }));
    tokens.forEach((m, i) => gsap.fromTo(m.position, { y: m.userData.base }, { y: m.userData.base + 0.35, duration: 0.25, yoyo: true, repeat: 1, delay: 0.05 * i, ease: 'power2.out' }));
    if (hintEl) hintEl.classList.add('gone');
  }
  canvas.addEventListener('pointerdown', celebrate);
  canvas.style.cursor = 'pointer';
  hintEl?.addEventListener('click', celebrate);

  /* Açılış: ekran yanar, sütun yükselir, kale parça parça kurulur */
  const state = { ring: 0 };
  parts.forEach(({ m }) => { m.scale.setScalar(0.001); });
  tokens.forEach(m => m.scale.setScalar(0.001));
  holo.scale.setScalar(0.2); holo.position.y = screenTop.y + 0.1;
  beam.scale.y = 0.001;
  const tl = gsap.timeline({ paused: true, onComplete: () => { ready = true; firework(); } });
  tl.to(screenMat.color, { r: 1, g: 1, b: 1, duration: 0.5, ease: 'power2.out' })
    .to(beamMat.uniforms.uOn, { value: 1, duration: 0.6 }, '<0.2')
    .to(beam.scale, { y: 1, duration: 0.7, ease: 'power3.out' }, '<')
    .to(beam.position, { y: screenTop.y + beamH / 2, duration: 0.7, ease: 'power3.out' }, '<')
    .to(sparks.material, { opacity: 0.9, duration: 0.5 }, '<0.2')
    .to(holo.position, { y: holoY, duration: 0.8, ease: 'back.out(1.4)' }, '<')
    .to(holo.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(1.4)' }, '<');
  parts.forEach(({ m, y }, i) => {
    tl.fromTo(m.position, { y: y + 0.9 }, { y, duration: 0.45, ease: 'bounce.out' }, 1.45 + i * 0.035);
    tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)' }, 1.45 + i * 0.035);
  });
  tl.to(state, { ring: 1, duration: 1.0, ease: 'power3.out' }, '-=0.6');
  tokens.forEach((m, i) => tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2.2)' }, `-=${i ? 0.4 : 0.6}`));
  beam.position.y = screenTop.y;

  if (st.reduce) { tl.progress(1); }
  else new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { tl.play(); ob.disconnect(); } }).observe(canvas);

  const v = new THREE.Vector3();
  onFrame((t, dt) => {
    world.rotation.y = pointer.sx * 0.35 + Math.sin(t * 0.25) * 0.08;
    world.rotation.x = -pointer.sy * 0.1;
    holo.rotation.y = t * 0.22;
    if (ready) holo.position.y = holoY + Math.sin(t * 1.2) * 0.06;
    beamMat.uniforms.uTime.value = t;
    beamLight.intensity = 6 + Math.sin(t * 3) * 1.5;

    // kıvılcımlar
    const p = spGeo.attributes.position;
    spSeed.forEach((s, i) => {
      s.y += dt * s.v / beamH * 1.2; if (s.y > 1) { s.y = 0; s.a = Math.random() * Math.PI * 2; s.r = Math.random(); }
      const rad = (0.7 + 0.55 * s.y) * Math.sqrt(s.r);
      p.setXYZ(i, beam.position.x + Math.cos(s.a + t * 0.4) * rad, screenTop.y + s.y * beamH, beam.position.z + Math.sin(s.a + t * 0.4) * rad);
    });
    p.needsUpdate = true;

    // bayrak
    const fp = flagGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) { const x = flagBase[i * 3]; fp.setZ(i, Math.sin(x * 14 - t * 6) * 0.04 * (x + 0.18) * 3); }
    fp.needsUpdate = true;

    // simgeler
    tiles.forEach((tl2, i) => {
      const a = tl2.a + t * 0.32;
      const r = 2.35 * state.ring;
      // önden geçen simge kalenin önünü değil adanın altını kapatsın
      tl2.g.position.set(Math.cos(a) * r, -Math.sin(a) * 0.75 + Math.sin(t * 1.3 + i) * 0.08, Math.sin(a) * r * 0.8);
      tl2.g.scale.setScalar(Math.max(0.001, state.ring) * (0.82 + (Math.sin(a) + 1) * 0.14));
      tl2.g.lookAt(camera.position);
      tl2.g.rotateZ(Math.sin(t * 0.8 + i) * 0.12);
      tl2.g.rotateY(tl2.spin);
    });

    tokens.forEach((m, i) => {
      if (!gsap.isTweening(m.position)) m.position.y = m.userData.base + Math.sin(t * 1.4 + i * 1.7) * 0.12;
      m.rotation.y += dt * (0.6 + i * 0.15);
    });

    bursts.forEach(b => {
      if (b.life <= 0) return;
      b.life -= dt / 1.5;
      const bp = b.pts.geometry.attributes.position;
      for (let i = 0; i < BURST; i++) {
        b.vel[i * 3 + 1] -= dt * 1.6;
        v.set(bp.getX(i) + b.vel[i * 3] * dt, bp.getY(i) + b.vel[i * 3 + 1] * dt, bp.getZ(i) + b.vel[i * 3 + 2] * dt);
        b.vel[i * 3] *= 0.985; b.vel[i * 3 + 2] *= 0.985;
        bp.setXYZ(i, v.x, v.y, v.z);
      }
      bp.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, Math.min(0.95, b.life * 1.4));
    });
  });
}
