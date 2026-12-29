/**
 * NODUX - Auto en 3D
 * Mejora progresiva: la página funciona con las fotos de assets/<id>-<color>.webp y,
 * cuando el modelo 3D (assets/<id>.glb) termina de cargar, este módulo lo pone encima.
 * Sin WebGL, sin red o con ahorro de datos, se quedan las fotos.
 *
 * Los .glb miden metros, miran hacia +Z y traen materiales con nombre ("paint" es la carrocería).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const RAD = Math.PI / 180;
const FRAME = [1038, 535];                  // encuadre de las fotos y de los SVG
const PAD = { x: 0.16, top: 0.42, bottom: 0.3 }; // aire extra para que el auto gire sin cortarse
const YAW = [-52, -80, -58, -34, -18, -50, -128]; // giro del auto en cada escena

// Placas [alto delante, alto detrás], rótulo de la parrilla y puerto de carga [x, y, z]
const EXTRAS = {
  nx7: { plates: [0.5, 0.62], port: [0.93, 0.98, -1.55] },
  tk9: { plates: [0.66, 0.6], port: [0.98, 1.12, -1.6], badge: [0.955, 0.62] },
  ln6: { plates: [0.43, 0.78], port: [0.88, 0.86, -1.72] },
  ur3: { plates: [0.47, 0.52], port: [0, 0.98, 1.42], portYaw: -40 },
  vr1: { plates: [0.3, 0.36], port: [0.9, 0.72, -1.5] }
};

const stage = document.querySelector('.stage');
const carBtn = document.querySelector('.car-btn');
const cable = document.querySelector('.cable path');
const dims = document.querySelector('.dims');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'car-3d';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight('#fff4e0', 1.6);
  key.position.set(-3, 6, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(18, FRAME[0] / FRAME[1], 1, 60);
  const pivot = new THREE.Group(); // gira
  scene.add(pivot);

  // ---------- Modelos ----------
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cars = {};
  const load = id => (cars[id] ??= loader.loadAsync(`assets/${id}.glb`).then(gltf => dress(id, gltf.scene)).catch(err => {
    delete cars[id];
    throw err;
  }));

  function dress(id, root) {
    const info = MODELS.find(m => m.id === id);
    const extra = EXTRAS[id];
    const car = new THREE.Group();
    car.add(root);
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
    let paint = null;
    let lamp = null;
    root.traverse(o => {
      if (!o.isMesh) return;
      const name = o.material.name;
      if (name === 'paint') {
        paint = o.material = new THREE.MeshPhysicalMaterial({ metalness: 0.35, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide });
      } else if (name === 'lamp') {
        lamp = o.material;
        lamp.emissive.set('#fff3d6');
      } else if (name === 'glass' || name === 'clear') {
        o.material.depthWrite = false;
        if (id === 'nx7' && name === 'glass') o.material.opacity = 0.92; // su interior es muy simple
        o.renderOrder = 1;
      }
    });

    // Placas con el nombre del modelo, apoyadas sobre la carrocería
    root.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const stick = (y, front, width, height, texture, clear) => {
      const s = front ? 1 : -1;
      // Varios rayos: la placa se apoya en lo que más sobresale y no se hunde en los huecos
      let out = 0;
      for (const dx of [-0.45, 0.004, 0.45]) {
        for (const dy of [-0.45, 0, 0.45]) {
          ray.set(new THREE.Vector3(dx * width, y + dy * height, s * 6), new THREE.Vector3(0, 0, -s));
          const hit = ray.intersectObject(root, true)[0];
          if (hit) out = Math.max(out, s * hit.point.z);
        }
      }
      if (!out) return;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.5, transparent: Boolean(clear), polygonOffset: true, polygonOffsetFactor: -2 }));
      mesh.position.set(0, y, s * (out + 0.012));
      if (!front) mesh.rotation.y = Math.PI;
      car.add(mesh);
    };
    const plate = label(info.name, true);
    stick(extra.plates[0], true, 0.44, 0.145, plate);
    stick(extra.plates[1], false, 0.44, 0.145, plate);
    if (extra.badge) stick(extra.badge[0], true, extra.badge[1], extra.badge[1] * 0.33, label(info.name, false), true);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.5, size.z * 1.12), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    shadow.renderOrder = -1;
    car.add(shadow);

    // Todos ocupan un ancho parecido en la pose principal; `fit` hace más chicos a los chicos
    const a = -YAW[0] * RAD;
    car.scale.setScalar(4.75 * info.fit / (size.z * Math.sin(a) + size.x * Math.cos(a)));
    return { id, car, size, paint, lamp, shadow, port: new THREE.Vector3(...extra.port), portYaw: extra.portYaw };
  }

  // ---------- Estado y dibujo ----------
  let car = null;
  let chapter = Number(stage.dataset.ch);
  let yaw = YAW[0] * RAD;
  let goal = yaw;
  let pitch = 0;
  let pitchGoal = 0;
  let speed = 0;      // inercia al soltar
  let grip = null;    // arrastre en curso
  let spin = null;    // vuelta completa { from, turns, start, time }
  let tint = null;    // cambio de color { from, to, start }
  let frame = 0;
  let last = 0;
  let onScreen = true;

  const sceneYaw = () => (chapter === 6 && car?.portYaw ? car.portYaw : YAW[chapter]) * RAD;
  // Va al ángulo pedido por el camino corto, aunque la persona haya dado varias vueltas
  const nearest = target => target + Math.round((yaw - target) / (2 * Math.PI)) * 2 * Math.PI;

  function resize() {
    const w = carBtn.clientWidth;
    if (!w) return;
    const h = w * FRAME[1] / FRAME[0];
    const full = [w * (1 + PAD.x * 2), h * (1 + PAD.top + PAD.bottom)];
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.75 : 2));
    renderer.setSize(...full, false);
    camera.setViewOffset(w, h, -w * PAD.x, -h * PAD.top, ...full);
    wake();
  }

  function aim() {
    const up = 7 * RAD + pitch;
    const far = 8.8;
    camera.position.set(0, 0.78 + Math.sin(up) * far, Math.cos(up) * far);
    camera.lookAt(0, 0.78, 0);
    pivot.rotation.y = yaw;
    pivot.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
  }

  // Punto del auto (en metros) → coordenadas de los SVG
  const lens = new THREE.PerspectiveCamera(camera.fov, camera.aspect, 1, 60);
  function toSvg(x, y, z) {
    lens.position.copy(camera.position);
    lens.quaternion.copy(camera.quaternion);
    lens.updateMatrixWorld(true);
    const p = car.car.localToWorld(new THREE.Vector3(x, y, z)).project(lens);
    return [(p.x + 1) / 2 * FRAME[0], (1 - p.y) / 2 * FRAME[1]];
  }

  function drawGuides() {
    if (chapter === 6) {
      const [x, y] = toSvg(...car.port).map(Math.round);
      const side = x > FRAME[0] / 2 ? 1 : -1;
      cable.setAttribute('d', `M${x} ${y} C${x + side * 120} ${y - 10} ${x + side * 165} ${y + 130} ${x + side * 105} ${y + 232} S${x + side * 40} ${y + 400} ${x + side * 212} ${y + 442}`);
    }
    if (chapter === 5) {
      const { x: w, y: h, z: l } = car.size;
      const [px, pz] = [w / 2 + 0.16, l / 2 + 0.16];
      const top = toSvg(-px, h, pz);
      const a = toSvg(-px, 0, pz);
      const b = toSvg(px, 0, pz);
      const c = toSvg(px, 0, -pz);
      const line = (p, q) => `M${p.map(Math.round)}L${q.map(Math.round)}`;
      [line(top, a), line(a, b), line(b, c)].forEach((d, i) => dims.children[i].setAttribute('d', d));
      const put = (el, p, q, dx, dy) => { el.setAttribute('x', (p[0] + q[0]) / 2 + dx); el.setAttribute('y', (p[1] + q[1]) / 2 + dy); };
      put(dims.children[3], top, a, -16, 8);
      put(dims.children[4], a, b, -14, 48);
      put(dims.children[5], b, c, 14, 48);
    }
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    let busy = Boolean(grip);

    if (spin) {
      const t = Math.min((now - spin.start) / spin.time, 1);
      yaw = spin.from + (spin.to - spin.from) * (1 - (1 - t) ** 3);
      if (t === 1) { spin = null; goal = yaw; }
      busy = true;
    } else if (!grip) {
      goal += speed * dt;
      speed *= Math.exp(-3.2 * dt);
      if (Math.abs(speed) < 0.02) speed = 0;
    }
    if (!spin) yaw += (goal - yaw) * (1 - Math.exp(-(grip ? 24 : 6) * dt));
    pitch += (pitchGoal - pitch) * (1 - Math.exp(-9 * dt));
    if (speed || Math.abs(goal - yaw) > 0.0006 || Math.abs(pitchGoal - pitch) > 0.0006) busy = true;

    if (tint) {
      const t = Math.min(Math.max((now - tint.start) / 380, 0), 1);
      car.paint.color.lerpColors(tint.from, tint.to, t);
      if (t === 1) tint = null; else busy = true;
    }

    aim();
    drawGuides();
    renderer.render(scene, camera);
    if (busy) wake();
  }
  function wake() {
    if (frame || !car || !onScreen) return;
    frame = requestAnimationFrame(now => { if (now - last > 200) last = now - 16; tick(now); });
  }

  function turn(turns, time) {
    if (still) return;
    speed = 0;
    const home = grip ? yaw : goal;
    spin = { from: yaw, to: home + turns * 2 * Math.PI, start: performance.now(), time };
  }

  // ---------- Lo que usa app.js ----------
  let wanted = '';
  const api = {
    canvas,
    get active() { return stage.classList.contains('is-3d'); },
    load,
    // Pone el modelo y su color. Mientras carga queda la foto
    async show(id, hex) {
      wanted = id;
      if (car?.id !== id) stage.classList.remove('is-3d');
      const next = await load(id).catch(() => null);
      if (!next || wanted !== id) return;
      const isFirst = !car;
      if (car) pivot.remove(car.car);
      car = next;
      tint = null;
      car.paint.color.set(hex);
      pivot.add(car.car);
      yaw = goal = sceneYaw();
      pitchGoal = 0;
      api.world(stage.dataset.world);
      resize();
      stage.classList.add('is-3d');
      if (isFirst) turn(-1, 2600); // una vuelta de saludo: se entiende que gira
      wake();
    },
    paint(hex) {
      if (!car) return;
      tint = { from: car.paint.color.clone(), to: new THREE.Color(hex), start: performance.now() + (still ? 0 : 160) };
      turn(-1, 1100);
      wake();
    },
    scene(i) {
      chapter = i;
      speed = 0;
      spin = null;
      pitchGoal = 0;
      goal = nearest(sceneYaw());
      if (still) yaw = goal;
      wake();
    },
    world(name) {
      if (car?.lamp) car.lamp.emissiveIntensity = ['ink', 'sport', 'forest'].includes(name) ? 1.6 : 0.25;
      wake();
    },
    // Foto con el encuadre de assets/<id>-<color>.webp. Sirve para regenerarlas desde la consola
    async snapshot(id, hex, width = 1100) {
      const shot = await load(id);
      const old = car;
      if (old) pivot.remove(old.car);
      car = shot;
      pivot.add(car.car);
      car.paint.color.set(hex);
      if (car.lamp) car.lamp.emissiveIntensity = 0.8;
      yaw = goal = YAW[0] * RAD;
      pitch = 0;
      spin = null;
      camera.clearViewOffset();
      renderer.setPixelRatio(1);
      renderer.setSize(width, Math.round(width * FRAME[1] / FRAME[0]), false);
      aim();
      car.shadow.visible = false; // la página ya pone su propia sombra bajo la foto
      renderer.render(scene, camera);
      const blob = await new Promise(done => canvas.toBlob(done, 'image/webp', 0.9));
      car.shadow.visible = true;
      pivot.remove(car.car);
      car = old;
      if (car) pivot.add(car.car);
      resize();
      return blob;
    }
  };

  // ---------- Gestos ----------
  carBtn.addEventListener('pointerdown', e => {
    if (!api.active || e.button) return;
    spin = null;
    speed = 0;
    grip = { x: e.clientX, y: e.clientY, yaw, pitch, t: e.timeStamp, moved: 0, id: e.pointerId };
    goal = yaw;
  });
  addEventListener('pointermove', e => {
    if (!grip || e.pointerId !== grip.id) return;
    const next = grip.yaw + (e.clientX - grip.x) * (Math.PI * 1.5 / Math.max(carBtn.clientWidth, 320));
    const dt = (e.timeStamp - grip.t) / 1000;
    if (dt > 0) speed = speed * 0.6 + (next - goal) / dt * 0.4;
    grip.t = e.timeStamp;
    goal = next;
    if (e.pointerType === 'mouse') pitchGoal = Math.min(Math.max(grip.pitch + (e.clientY - grip.y) * 0.002, -4 * RAD), 28 * RAD);
    if (Math.abs(e.clientX - grip.x) > 6) stage.classList.add('is-turning', 'was-turned');
    wake();
  });
  const release = e => {
    if (!grip || e.pointerId !== grip.id) return;
    if (e.timeStamp - grip.t > 90 || still) speed = 0;
    speed = Math.min(Math.max(speed, -9), 9);
    grip = null;
    stage.classList.remove('is-turning');
    wake();
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  carBtn.addEventListener('keydown', e => {
    if (!api.active || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    spin = null;
    goal += (e.key === 'ArrowRight' ? 1 : -1) * 20 * RAD;
    stage.classList.add('was-turned');
    wake();
  });

  new ResizeObserver(resize).observe(carBtn);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; wake(); }).observe(stage);
  canvas.addEventListener('webglcontextlost', () => { stage.classList.remove('is-3d'); });
  document.querySelector('.car-body').append(canvas);
  return api;
}

// Estudio fotográfico: paredes tenues y cajas de luz largas, que dibujan reflejos limpios
function studio(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#4a4a4c');
  const box = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box('#ffffff', 9, 9, 3.2, 0, 7, 1);
  box('#fff2dc', 6, 2.2, 6, -8, 3, 3);
  box('#e6efff', 5, 2.2, 6, 8, 3, 2);
  box('#ffffff', 2.6, 12, 1.6, 0, 2.4, 9);
  box('#ffffff', 3, 10, 2, 0, 4, -9);
  box('#17171a', 1, 30, 30, 0, -4, 0);
  const maker = new THREE.PMREMGenerator(renderer);
  const texture = maker.fromScene(room, 0.03).texture;
  maker.dispose();
  return texture;
}

function label(text, isPlate) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 168;
  const x = c.getContext('2d');
  if (isPlate) {
    x.fillStyle = '#101114';
    x.fillRect(0, 0, 512, 168);
    x.strokeStyle = '#ffc12e';
    x.lineWidth = 8;
    x.strokeRect(12, 12, 488, 144);
  }
  x.fillStyle = isPlate ? '#fff' : '#d9dcdf';
  x.font = '900 112px Archivo, Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 92);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

let shadowMap = null;
function shadowTexture() {
  if (shadowMap) return shadowMap;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const data = c.getContext('2d').createImageData(128, 256);
  const fade = v => { const t = Math.min(Math.max(v, 0), 1); return t * t * (3 - 2 * t); };
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const ex = fade((1 - Math.abs(x / 63.5 - 1)) / 0.5);
      const ey = fade((1 - Math.abs(y / 127.5 - 1)) / 0.28);
      data.data[(y * 128 + x) * 4 + 3] = 185 * ex * ey;
    }
  }
  c.getContext('2d').putImageData(data, 0, 0);
  shadowMap = new THREE.CanvasTexture(c);
  return shadowMap;
}

if (!navigator.connection?.saveData) {
  try {
    window.car3d = start();
    document.dispatchEvent(new Event('car3d'));
  } catch (err) {
    console.info('Sin 3D: se usan las fotos.', err.message);
  }
}
