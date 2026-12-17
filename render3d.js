// 端穩一杯 — Sculta 建模的溫暖粉彩 3D 場景（Three.js）
// 只負責畫面：每一幀讀取 game.js 透過 window.__DUANWEN_VIEW__ 提供的遊戲狀態來擺放 3D 物件。
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_FILES = ["cup", "tray", "cafe-props", "townsfolk"];
const status = { loaded: 0, total: MODEL_FILES.length, failed: [], ready: false, fallback: false, frames: 0 };
window.__MODELS_LOADED__ = status;

const canvas = document.getElementById("gl");
const loading = document.getElementById("loading");

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
} catch (e) {
  status.fallback = true;
  if (loading) loading.classList.add("off");
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const SKY = new THREE.Color("#cfe6ee");
scene.background = SKY;
scene.fog = new THREE.Fog("#d9ebef", 30, 70);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);

scene.add(new THREE.HemisphereLight("#fff6e0", "#d8b894", 1.25));
const sun = new THREE.DirectionalLight("#fff0cf", 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -8; sun.shadow.camera.right = 8;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -8;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
sun.shadow.radius = 5;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.025;
scene.add(sun);
scene.add(sun.target);
const fill = new THREE.DirectionalLight("#ffe6f0", 0.35);
fill.position.set(-5, 4, 6);
scene.add(fill);

const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0 }, extra));

// ---------- canvas textures ----------
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// warm wood planks, 1 tile = 2m x 2m (4 planks)
const woodTex = canvasTex(256, 256, (g, w, h) => {
  const cols = ["#e9c79c", "#e3bd90", "#edcfaa", "#e6c297"];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = cols[i];
    g.fillRect(0, i * 64, w, 64);
    g.fillStyle = "rgba(150,100,60,.28)";
    g.fillRect(0, i * 64, w, 2);
    g.strokeStyle = "rgba(160,110,70,.16)";
    g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      const y = i * 64 + 10 + k * 11;
      g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y);
      g.stroke();
    }
    // plank joints
    g.fillStyle = "rgba(150,100,60,.25)";
    const jx = (i % 2) * 128 + 40;
    g.fillRect(jx, i * 64, 2, 64);
  }
});
// outside: pastel checker tiles
const tileTex = canvasTex(128, 128, (g) => {
  g.fillStyle = "#f6ead6"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#f3d9cf"; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
});
function labelTexture(text, bg, fg) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 96;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  const r = 40;
  g.beginPath();
  g.moveTo(r, 6); g.arcTo(250, 6, 250, 90, r); g.arcTo(250, 90, 6, 90, r); g.arcTo(6, 90, 6, 6, r); g.arcTo(6, 6, 250, 6, r);
  g.closePath(); g.fill();
  g.fillStyle = fg;
  g.font = "bold 52px 'PingFang TC','Noto Sans CJK TC',sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 128, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- load models ----------
const loader = new GLTFLoader();
const load = (name) => new Promise((res) => {
  loader.load("./assets/models/" + name + ".glb", (g) => { status.loaded++; res(g.scene); }, undefined, (err) => {
    status.failed.push(name); console.warn("model load failed", name, err); res(null);
  });
});
const [cupSrc, traySrc, propsSrc, folkSrc] = await Promise.all(MODEL_FILES.map(load));

function prep(o) {
  o.traverse((n) => {
    if (n.isMesh) {
      n.castShadow = true; n.receiveShadow = true;
      if (n.material) { n.material.metalness = 0; }
    }
  });
  return o;
}
function take(root, test, center) {
  const g = new THREE.Group();
  if (!root) return g;
  for (const c of [...root.children]) if (test(c.name)) g.add(c);
  if (center) g.children.forEach((c) => { c.position.x -= center[0]; c.position.z += center[1]; });
  return prep(g);
}

// fallback primitives if a model failed (never a black screen)
function fallbackBox(w, h, d, color) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.y = h / 2; m.castShadow = true; return m;
}

const tpl = {};
if (cupSrc) {
  tpl.cup = take(cupSrc, (n) => !n.startsWith("liquid"));
  tpl.liquid = take(cupSrc, (n) => n.startsWith("liquid"));
  tpl.liquid.traverse((n) => { if (n.isMesh) n.castShadow = false; });
}
if (traySrc) tpl.tray = take(traySrc, () => true);
if (propsSrc) {
  tpl.table = take(propsSrc, (n) => n.startsWith("table_"), [0, 0]);
  tpl.stool = take(propsSrc, (n) => n.startsWith("stool_"), [2.0, 0]);
  tpl.counter = take(propsSrc, (n) => n.startsWith("counter_"), [4.5, 0]);
  tpl.plant = take(propsSrc, (n) => n.startsWith("plant_"), [7.0, 0]);
  tpl.puddle = take(propsSrc, (n) => n.startsWith("puddle"), [9.0, 0]);
  tpl.puddle.traverse((n) => { if (n.isMesh) { n.castShadow = false; n.material = n.material.clone(); n.material.transparent = true; n.material.opacity = 0.82; } });
}
if (folkSrc) {
  tpl.bear = take(folkSrc, (n) => n.startsWith("bear_"), [0, 0]);
  tpl.kid = take(folkSrc, (n) => n.startsWith("kid_"), [1.3, 0]);
}
const use = (k, fb) => (tpl[k] && tpl[k].children.length ? tpl[k].clone(true) : fb());

// ---------- static level geometry ----------
const levelGroup = new THREE.Group();
scene.add(levelGroup);
let builtLevel = null, builtSig = "";

const wallMat = mat("#f8ecd8", 0.9);
const wallCapMat = mat("#e7b98c", 0.82);
const baseMat = mat("#d9a878", 0.85);
const skirtMat = mat("#bfe0c8", 0.9);

function roundedBox(w, h, d, r, material) {
  // rounded rectangle footprint extruded vertically, with soft top edge
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  r = Math.min(r, w / 2 - 0.001, d / 2 - 0.001);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: 6 });
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function addWall(w) {
  const H = 1.15;
  const body = roundedBox(w.w + 0.04, H, w.h + 0.04, 0.12, wallMat);
  body.position.set(w.x + w.w / 2, 0, -(w.y + w.h / 2));
  levelGroup.add(body);
  const cap = roundedBox(w.w + 0.12, 0.09, w.h + 0.12, 0.14, wallCapMat);
  cap.position.set(w.x + w.w / 2, H, -(w.y + w.h / 2));
  levelGroup.add(cap);
  const base = roundedBox(w.w + 0.08, 0.16, w.h + 0.08, 0.12, baseMat);
  base.position.set(w.x + w.w / 2, 0, -(w.y + w.h / 2));
  levelGroup.add(base);
}

function overlapsWalls(level, x0, y0, x1, y1) {
  return level.walls.some((w) => x0 < w.x + w.w && x1 > w.x && y0 < w.y + w.h && y1 > w.y);
}

function buildLevel(level) {
  while (levelGroup.children.length) {
    const c = levelGroup.children.pop();
    c.traverse?.((n) => { if (n.isMesh && n.userData.own) { n.geometry.dispose(); } });
  }
  const W = level.world.w, H = level.world.h;
  // outside ground
  const out = new THREE.Mesh(new THREE.PlaneGeometry(W + 60, H + 80), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.95 }));
  tileTex.repeat.set((W + 60) / 1.2, (H + 80) / 1.2);
  out.rotation.x = -Math.PI / 2; out.position.set(W / 2, -0.03, -H / 2 + 0);
  out.receiveShadow = true;
  levelGroup.add(out);
  // wood floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 }));
  woodTex.repeat.set((W - 0.1) / 2, (H - 0.1) / 2);
  woodTex.offset.set(0.0, 0);
  floor.rotation.x = -Math.PI / 2; floor.position.set(W / 2, 0.0, -H / 2);
  floor.receiveShadow = true;
  levelGroup.add(floor);

  level.walls.forEach(addWall);

  // tables + a stool tucked beside each table
  (level.tables || []).forEach((t, i) => {
    const tb = use("table", () => fallbackBox(t.w, 0.74, t.h, "#fbf3e6"));
    tb.scale.set(t.w / 1.3, 1, t.h / 1.2);
    tb.position.set(t.x + t.w / 2, 0, -(t.y + t.h / 2));
    levelGroup.add(tb);
    // stool on the wall side of the table if there is room
    const leftSide = t.x + t.w / 2 < W / 2;
    const sx = leftSide ? t.x - 0.02 : t.x + t.w + 0.02;
    const st = use("stool", () => fallbackBox(0.4, 0.45, 0.4, "#f5b3b8"));
    st.position.set(sx, 0, -(t.y + t.h / 2) + (i % 2 ? 0.25 : -0.25));
    levelGroup.add(st);
  });

  (level.puddles || []).forEach((p) => {
    const pd = use("puddle", () => { const m = new THREE.Mesh(new THREE.CircleGeometry(p.r, 32), mat("#8cc2dc", 0.15, { transparent: true, opacity: 0.8 })); m.rotation.x = -Math.PI / 2; return m; });
    pd.scale.set(p.r / 0.9, 1, p.r / 0.9);
    pd.position.set(p.x, 0.004, -p.y);
    levelGroup.add(pd);
  });

  // goals / counters
  const goals = level.run ? level.run.goals : [level.goal];
  goals.forEach((g, i) => placeCounter(level, g, i, goals.length));

  // decor: potted plants along the outside of the side walls, and inside corners of big partition walls
  const plantSpots = [];
  for (let y = 3; y < H - 1; y += 5.5) {
    plantSpots.push([-0.55, y + (Math.round(y) % 2) * 0.6]);
    plantSpots.push([W + 0.55, y + 2.6]);
  }
  plantSpots.forEach(([x, y], i) => {
    const p = use("plant", () => fallbackBox(0.4, 0.9, 0.4, "#85c26b"));
    p.position.set(x, -0.03, -y);
    p.rotation.y = i * 1.3;
    p.scale.setScalar(0.95 + (i % 3) * 0.08);
    levelGroup.add(p);
  });
  // plants behind the end wall
  [[W * 0.25, H + 0.7], [W * 0.75, H + 0.7]].forEach(([x, y], i) => {
    const p = use("plant", () => fallbackBox(0.4, 0.9, 0.4, "#85c26b"));
    p.position.set(x, -0.03, -y); p.rotation.y = i;
    levelGroup.add(p);
  });
  builtLevel = level;
  builtSig = sig(level);
}

function sig(level) {
  return [level.id, level.world.h, level.walls.length, (level.tables || []).length, (level.puddles || []).length, level.run ? level.run.goals.length : 0].join("|");
}

const counterLabels = [];
function placeCounter(level, g, i, n) {
  const c = use("counter", () => fallbackBox(g.w, 1.0, 0.9, "#8fc476"));
  const s = g.w / 2.2;
  c.scale.set(s, 1, 1);
  // put the counter just behind the goal zone
  c.position.set(g.x, 0, -(g.y + g.h / 2 + 0.5));
  levelGroup.add(c);
  // goal zone mat on the floor (where you must stop)
  const zone = new THREE.Mesh(new THREE.PlaneGeometry(g.w, g.h), new THREE.MeshStandardMaterial({ color: "#b9dc8e", roughness: 0.9, transparent: true, opacity: 0.85 }));
  zone.rotation.x = -Math.PI / 2;
  zone.position.set(g.x, 0.006, -g.y);
  zone.receiveShadow = true;
  zone.userData.goalIndex = i;
  levelGroup.add(zone);
  const border = new THREE.Mesh(new THREE.RingGeometry(0.0, 0, 4), mat("#ffffff"));
  levelGroup.remove(border);
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(g.w + 0.12, g.h + 0.12), new THREE.MeshStandardMaterial({ color: "#7fb35e", roughness: 0.9 }));
  frame.rotation.x = -Math.PI / 2; frame.position.set(g.x, 0.004, -g.y);
  levelGroup.add(frame);
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(level.run ? "櫃台 " + (i + 1) : "櫃台", "#fff6e4", "#4f7a3a"), transparent: true, depthWrite: false }));
  lab.scale.set(0.9, 0.34, 1);
  lab.position.set(g.x, 1.62, -(g.y + g.h / 2 + 0.5));
  lab.userData.goalIndex = i;
  levelGroup.add(lab);
  counterLabels.push(lab);
}

// ---------- dynamic objects ----------
const moversGroup = new THREE.Group();
scene.add(moversGroup);
let moverObjs = [];
let moverLevel = null;

function syncMovers(level, movers) {
  if (moverLevel !== level || moverObjs.length !== movers.length) {
    while (moversGroup.children.length) moversGroup.remove(moversGroup.children[0]);
    moverObjs = movers.map((m, i) => {
      const o = use(i % 2 ? "kid" : "bear", () => fallbackBox(0.6, 1.1, 0.6, "#8fb9e6"));
      o.scale.setScalar(0.92);
      moversGroup.add(o);
      return o;
    });
    moverLevel = level;
  }
  movers.forEach((m, i) => {
    const o = moverObjs[i];
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    o.position.set(cx, Math.abs(Math.sin(m.phase * m.spd * 2)) * 0.04, -cy);
    const dir = Math.cos(m.phase * m.spd) >= 0 ? 1 : -1;
    o.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    o.rotation.z = Math.sin(m.phase * m.spd * 2) * 0.05;
  });
}

// player: tray + cup + liquid
const player = new THREE.Group();
scene.add(player);
const trayTilt = new THREE.Group();
player.add(trayTilt);
const tray = use("tray", () => fallbackBox(0.92, 0.08, 0.62, "#cca066"));
tray.scale.setScalar(1.0);
tray.rotation.y = Math.PI;
trayTilt.add(tray);
const cupPivot = new THREE.Group();
cupPivot.position.set(0, 0.05, 0.02);
trayTilt.add(cupPivot);
const cup = use("cup", () => fallbackBox(0.42, 0.35, 0.42, "#fbf3e6"));
cup.scale.setScalar(1.25);
cupPivot.add(cup);
const liquidPivot = new THREE.Group();
cupPivot.add(liquidPivot);
const liquid = use("liquid", () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), mat("#cc854d", 0.25)); m.position.y = -0.025; return m; });
liquid.scale.setScalar(1.25);
liquidPivot.add(liquid);
// blob shadow under the player
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ color: "#6b4a30", transparent: true, opacity: 0.18, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.scale.set(1, 0.8, 1);
scene.add(blob);

// droplets
const dropGeo = new THREE.SphereGeometry(0.035, 10, 8);
const dropMat = mat("#c98a55", 0.25);
const drops = [];
for (let i = 0; i < 40; i++) {
  const d = new THREE.Mesh(dropGeo, dropMat);
  d.visible = false;
  scene.add(d);
  drops.push({ m: d, life: 0, vx: 0, vy: 0, vz: 0 });
}
function spawnDrop(x, y, z, side, big) {
  const d = drops.find((q) => q.life <= 0);
  if (!d) return;
  d.life = 0.55 + Math.random() * 0.2;
  d.m.visible = true;
  d.m.position.set(x + side * 0.2, y, z + (Math.random() - 0.5) * 0.15);
  d.vx = side * (0.6 + Math.random() * 0.8);
  d.vy = 0.9 + Math.random() * 0.8;
  d.vz = (Math.random() - 0.5) * 0.5;
  d.m.scale.setScalar(big ? 1.4 : 0.7 + Math.random() * 0.6);
}

// menu showcase
const menuGroup = new THREE.Group();
scene.add(menuGroup);
let menuBuilt = false;
function buildMenu() {
  if (menuBuilt) return;
  menuBuilt = true;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.45, 0.22, 64), mat("#f3dcc0", 0.9));
  disc.position.y = -0.11; disc.receiveShadow = true;
  menuGroup.add(disc);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.28, 2.3, 0.04, 64), new THREE.MeshStandardMaterial({ map: woodTex.clone(), roughness: 0.8 }));
  top.material.map.repeat.set(2.2, 2.2);
  top.position.y = 0.0; top.receiveShadow = true;
  menuGroup.add(top);
  const t = use("tray", () => fallbackBox(0.92, 0.08, 0.62, "#cca066"));
  t.scale.setScalar(1.7); t.position.set(0, 0.02, 0.2);
  menuGroup.add(t);
  const c = use("cup", () => fallbackBox(0.42, 0.35, 0.42, "#fbf3e6"));
  c.scale.setScalar(2.3); c.position.set(0, 0.1, 0.2); c.rotation.y = 0.25;
  menuGroup.add(c);
  const lq = use("liquid", () => new THREE.Group());
  lq.scale.setScalar(2.3); lq.position.set(0, 0.1 + 0.29 * 2.3, 0.2);
  menuGroup.add(lq);
  const tb = use("table", () => new THREE.Group());
  tb.position.set(-1.45, 0.02, -0.9); tb.scale.setScalar(0.8); tb.rotation.y = 0.4;
  menuGroup.add(tb);
  const st = use("stool", () => new THREE.Group());
  st.position.set(1.35, 0.02, -0.7);
  menuGroup.add(st);
  const p1 = use("plant", () => new THREE.Group());
  p1.position.set(1.55, 0.02, 0.55); menuGroup.add(p1);
  const p2 = use("plant", () => new THREE.Group());
  p2.position.set(-1.5, 0.02, 0.9); p2.scale.setScalar(0.8); menuGroup.add(p2);
  const bear = use("bear", () => new THREE.Group());
  bear.position.set(-0.95, 0.02, 1.15); bear.rotation.y = 0.5; bear.scale.setScalar(0.95);
  menuGroup.add(bear);
  const kid = use("kid", () => new THREE.Group());
  kid.position.set(0.95, 0.02, 1.25); kid.rotation.y = -0.5; kid.scale.setScalar(0.95);
  menuGroup.add(kid);
  menuGroup.position.set(0, 0, 0);
}

// ---------- sizing ----------
let VW = 1, VH = 1;
function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(VW, VH, false);
  camera.aspect = VW / VH;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

// slosh meter (2D overlay canvas)
const meter = document.getElementById("sloshMeter");
const mctx = meter ? meter.getContext("2d") : null;
function drawMeter(v, fill) {
  if (!mctx) return;
  const w = meter.width, h = meter.height;
  mctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.92, R = w * 0.42;
  mctx.lineCap = "round";
  mctx.lineWidth = 14;
  // zones
  const a0 = Math.PI * 1.12, a1 = Math.PI * 1.88;
  const rim = 0.62;
  const frac = (s) => (s + 1) / 2;
  const zone = (s0, s1, col) => {
    mctx.strokeStyle = col;
    mctx.beginPath();
    mctx.arc(cx, cy, R, a0 + (a1 - a0) * frac(s0), a0 + (a1 - a0) * frac(s1));
    mctx.stroke();
  };
  zone(-1, -rim, "#f08a7a"); zone(-rim, -rim * 0.6, "#f6cf6b"); zone(-rim * 0.6, rim * 0.6, "#9fd18a"); zone(rim * 0.6, rim, "#f6cf6b"); zone(rim, 1, "#f08a7a");
  // needle
  const s = Math.max(-1, Math.min(1, v.slosh / rim * 0.62));
  const a = a0 + (a1 - a0) * frac(s);
  mctx.strokeStyle = "#6b4a36"; mctx.lineWidth = 6;
  mctx.beginPath(); mctx.moveTo(cx, cy); mctx.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); mctx.stroke();
  mctx.fillStyle = "#6b4a36"; mctx.beginPath(); mctx.arc(cx, cy, 8, 0, Math.PI * 2); mctx.fill();
}

// ---------- frame ----------
const clock = new THREE.Clock();
let camX = 4, camYaw = 0;
let lastFill = 1, lastT = 0, spillSide = 1;
let menuAngle = 0;
const lookTarget = new THREE.Vector3();

function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  const V = window.__DUANWEN_VIEW__ ? window.__DUANWEN_VIEW__() : null;
  status.frames++;
  if (!V) { renderer.render(scene, camera); return; }
  const inMenu = V.state === "menu" || !V.level;

  if (inMenu) {
    buildMenu();
    menuGroup.visible = true; levelGroup.visible = false; moversGroup.visible = false; player.visible = false; blob.visible = false;
    drops.forEach((d) => { d.m.visible = false; });
    menuAngle += dt * 0.25;
    const portrait = VH > VW;
    const dist = portrait ? 6.0 : 6.2;
    camera.fov = portrait ? 45 : 40;
    camera.updateProjectionMatrix();
    camera.position.set(Math.sin(menuAngle) * dist, portrait ? 4.4 : 3.6, Math.cos(menuAngle) * dist);
    camera.lookAt(0, portrait ? -2.1 : 0.5, 0);
    sun.position.set(4, 8, 3); sun.target.position.set(0, 0, 0);
    scene.fog.near = 16; scene.fog.far = 34;
    renderer.render(scene, camera);
    return;
  }

  menuGroup.visible = false; levelGroup.visible = true; moversGroup.visible = true; player.visible = true; blob.visible = true;
  const L = V.level;
  if (builtLevel !== L || builtSig !== sig(L)) { counterLabels.length = 0; buildLevel(L); }
  // goal mats: dim served/future counters in runs
  if (L.run) {
    levelGroup.children.forEach((c) => {
      if (c.userData.goalIndex != null && c.isMesh) c.visible = c.userData.goalIndex >= V.goalIdx;
      if (c.userData.goalIndex != null && c.isSprite) c.visible = c.userData.goalIndex >= V.goalIdx;
    });
  }

  const w = V.waiter;
  syncMovers(L, V.movers);

  // player placement: tray carried in front of the body
  const px = w.x, pz = -w.y;
  player.position.set(px, 0.78 + Math.sin(V.t * 7) * 0.012 * Math.min(1, Math.abs(w.vy)), pz - 0.42);
  blob.position.set(px, 0.008, pz + 0.05);
  const tiltTray = w.lean * 0.35 + w.slosh * 0.25;
  trayTilt.rotation.z = tiltTray;
  trayTilt.rotation.x = 0;
  const spilling = Math.abs(w.slosh) > 0.62;
  cupPivot.rotation.z = w.slosh * 0.22 + w.lean * 0.2;
  // liquid: height by fill, tilt by slosh (rotation about z = left/right tilt), small wobble from slosh velocity
  const surf = 0.075 + 0.225 * Math.max(0.05, w.fill);
  liquidPivot.position.y = surf * 1.25;
  liquidPivot.rotation.z = w.slosh * 0.62;
  liquidPivot.rotation.x = Math.sin(V.t * 9) * 0.02 * Math.min(1, Math.abs(w.sloshV));
  const hot = Math.abs(w.slosh) > 0.62 * 0.85;
  liquid.traverse((n) => { if (n.isMesh && n.name === "liquid_top") { if (!n.userData.m) { n.material = n.material.clone(); n.userData.m = true; } n.material.color.set(hot ? "#f2a07a" : "#f7e6c7"); } });

  // spill droplets from the cup rim
  if (V.state === "play" && spilling && Math.random() < 0.7) {
    spillSide = w.slosh > 0 ? -1 : 1;
    spawnDrop(player.position.x, player.position.y + 0.42, player.position.z, spillSide, true);
  }
  drops.forEach((d) => {
    if (d.life <= 0) return;
    d.life -= dt;
    d.vy -= 4.5 * dt;
    d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
    if (d.life <= 0 || d.m.position.y < 0.02) { d.life = 0; d.m.visible = false; }
  });

  // camera: behind and above, looking forward (+y = -z)
  const portrait = VH > VW;
  camX += (w.x - camX) * Math.min(1, dt * 6.0);
  camX = Math.max(w.x - 0.7, Math.min(w.x + 0.7, camX));
  const back = portrait ? 4.0 : 4.6;
  const camH = portrait ? 3.7 : 4.2;
  camera.fov = portrait ? 56 : 46;
  camera.updateProjectionMatrix();
  camera.position.set(camX * 0.85 + (L.world.w / 2) * 0.15, camH, pz + back);
  // aim so the cup sits in the lower-middle of the screen, above the buttons
  const fwd = portrait ? 5.0 : 4.0;
  lookTarget.set(camX * 0.85 + (L.world.w / 2) * 0.15, 0.55, pz - fwd);
  camera.lookAt(lookTarget);

  sun.position.set(px + 4.5, 9, pz + 3.5);
  sun.target.position.set(px, 0, pz - 3);

  drawMeter(w, w.fill);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);

status.ready = true;
window.__RENDER3D__ = { scene, camera, renderer, status, THREE };
if (loading) loading.classList.add("off");
