(function () {
  "use strict";

  const CFG = {
    TICK: 1 / 60,
    WALK: 2.35,
    WALK_SLOW: 0.72,
    STRAFE: 2.85,
    RADIUS: 0.38,
    LEAN_K: 0.55,
    SLOSH_K: 18,
    SLOSH_Z: 4.2,
    ACCEL_K: 0.085,
    RIM: 0.62,
    SPILL_RATE: 0.55,
    FAIL_FILL: 0.42,
    BUMP_IMP: 1.65,
    SERVE_HOLD: 0.5,
    SERVE_V: 0.55,
    SERVE_SLOSH: 0.28,
    COUNTDOWN_S: 3,
    ADS_ENABLED: false,
    ADS_CLIENT: "",
    STORE_KEY: "duanWenYibei.v1"
  };

  function R(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }
  function P(x, y, r) { return { x: x, y: y, r: r }; }
  function M(x, y, w, h, xmin, xmax, spd, phase) {
    return { x: x, y: y, w: w, h: h, xmin: xmin, xmax: xmax, spd: spd, phase: phase || 0 };
  }

  const LEVELS = [
    { id: 1, name: "直線送餐", hint: "先練習：不必按鍵也會慢慢走。對準櫃台再停穩。按住一邊不放會撞牆灑掉。",
      par3: 16, par2: 24, time: 30, world: { w: 8, h: 26 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 23.4, w: 2.4, h: 1.8 },
      walls: [R(0, 0, 8, 0.4), R(0, 25.6, 8, 0.4), R(0, 0, 0.4, 26), R(7.6, 0, 0.4, 26)],
      tables: [R(0.6, 8.2, 1.35, 1.2), R(6.05, 14.5, 1.35, 1.2)],
      puddles: [], movers: [],
      path: [{ x: 4, y: 2.2 }, { x: 4, y: 23.4 }] },
    { id: 2, name: "轉角咖啡", hint: "走道會轉兩次。提前輕輕帶一下，不要在轉角猛轉。",
      par3: 18, par2: 26, time: 35, world: { w: 9, h: 30 },
      start: { x: 2.4, y: 2.2 }, goal: { x: 6.6, y: 27.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 9, 0.4), R(0, 29.6, 9, 0.4), R(0, 0, 0.4, 30), R(8.6, 0, 0.4, 30),
              R(3.6, 0.4, 1.5, 10.2), R(0.4, 16.4, 4.2, 1.5), R(3.6, 17.9, 1.5, 7.0)],
      tables: [R(6.6, 8.0, 1.3, 1.15)],
      puddles: [], movers: [],
      path: [{ x: 2.4, y: 2.2 }, { x: 2.4, y: 11.2 }, { x: 6.6, y: 11.6 }, { x: 6.6, y: 27.2 }] },
    { id: 3, name: "人潮桌椅", hint: "桌子變多、走道變窄。擦到桌角杯子會猛晃。",
      par3: 20, par2: 30, time: 38, world: { w: 8, h: 30 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 27.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 8, 0.4), R(0, 29.6, 8, 0.4), R(0, 0, 0.4, 30), R(7.6, 0, 0.4, 30)],
      tables: [R(0.55, 6.4, 2.15, 1.25), R(5.35, 10.6, 2.15, 1.25),
               R(0.55, 15.0, 2.15, 1.25), R(5.35, 19.4, 2.15, 1.25), R(0.55, 23.2, 2.15, 1.25)],
      puddles: [], movers: [],
      path: [{ x: 4, y: 2.2 }, { x: 5.3, y: 7.6 }, { x: 2.7, y: 12.0 }, { x: 5.3, y: 16.6 },
             { x: 2.7, y: 20.8 }, { x: 5.2, y: 24.6 }, { x: 4, y: 27.2 }] },
    { id: 4, name: "濕滑地板", hint: "深色水漬會讓杯子更晃。踩到就放慢，等它回穩。",
      par3: 20, par2: 30, time: 38, world: { w: 8, h: 30 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 27.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 8, 0.4), R(0, 29.6, 8, 0.4), R(0, 0, 0.4, 30), R(7.6, 0, 0.4, 30)],
      tables: [R(0.6, 9.0, 1.5, 1.2), R(5.9, 16.5, 1.5, 1.2)],
      puddles: [P(4.0, 8.2, 0.95), P(3.1, 15.4, 0.9), P(5.0, 21.6, 0.95)],
      movers: [],
      path: [{ x: 4, y: 2.2 }, { x: 5.4, y: 8.2 }, { x: 4.8, y: 15.4 }, { x: 2.9, y: 21.6 }, { x: 4, y: 27.2 }] },
    { id: 5, name: "急轉走廊", hint: "連續 S 彎。轉太急液體會甩出去。",
      par3: 22, par2: 32, time: 42, world: { w: 9, h: 34 },
      start: { x: 2.3, y: 2.2 }, goal: { x: 6.6, y: 31.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 9, 0.4), R(0, 33.6, 9, 0.4), R(0, 0, 0.4, 34), R(8.6, 0, 0.4, 34),
              R(3.7, 0.4, 5.0, 7.6), R(0.4, 12.6, 5.0, 1.6), R(3.7, 19.0, 5.0, 1.6), R(0.4, 25.6, 5.0, 1.6)],
      tables: [], puddles: [], movers: [],
      path: [{ x: 2.3, y: 2.2 }, { x: 2.3, y: 8.7 }, { x: 6.6, y: 11.0 }, { x: 6.6, y: 15.6 },
             { x: 2.3, y: 18.2 }, { x: 2.3, y: 22.4 }, { x: 6.6, y: 24.8 }, { x: 6.6, y: 31.2 }] },
    { id: 6, name: "迎面走來", hint: "有人橫向走動。等對方讓開，不要硬闖。",
      par3: 22, par2: 32, time: 42, world: { w: 8, h: 30 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 27.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 8, 0.4), R(0, 29.6, 8, 0.4), R(0, 0, 0.4, 30), R(7.6, 0, 0.4, 30)],
      tables: [R(0.55, 7.4, 1.5, 1.15), R(5.95, 14.2, 1.5, 1.15)],
      puddles: [],
      movers: [M(2.2, 11.2, 0.85, 0.7, 1.15, 3.7, 1.35, 0), M(2.2, 20.0, 0.85, 0.7, 1.15, 3.7, 1.15, 1.6)],
      path: [{ x: 4, y: 2.2 }, { x: 5.25, y: 6.8 }, { x: 5.25, y: 12.2 }, { x: 3.4, y: 16.4 }, { x: 5.25, y: 20.8 }, { x: 4, y: 27.2 }] },
    { id: 7, name: "尖峰時段", hint: "水漬加上走動的人。放慢，杯子回穩再走。",
      par3: 24, par2: 34, time: 45, world: { w: 8, h: 32 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 29.2, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 8, 0.4), R(0, 31.6, 8, 0.4), R(0, 0, 0.4, 32), R(7.6, 0, 0.4, 32)],
      tables: [R(0.55, 8.6, 2.0, 1.2), R(5.45, 16.4, 2.0, 1.2), R(0.55, 23.2, 2.0, 1.2)],
      puddles: [P(4.8, 12.0, 0.85), P(3.1, 20.4, 0.9)],
      movers: [M(5.4, 12.2, 0.85, 0.7, 4.8, 6.65, 1.2, 0.4), M(2.4, 26.0, 0.85, 0.7, 1.2, 3.6, 1.05, 2.0)],
      path: [{ x: 4, y: 2.2 }, { x: 5.35, y: 6.8 }, { x: 5.35, y: 10.5 }, { x: 2.8, y: 12.6 },
             { x: 2.8, y: 18.0 }, { x: 5.2, y: 19.4 }, { x: 5.2, y: 25.0 }, { x: 4, y: 29.2 }] },
    { id: 8, name: "晚宴終段", hint: "窄彎、水漬、迎面行人。慢慢帶到櫃台再停穩。",
      par3: 26, par2: 36, time: 48, world: { w: 9, h: 36 },
      start: { x: 2.4, y: 2.2 }, goal: { x: 6.5, y: 33.0, w: 2.2, h: 1.8 },
      walls: [R(0, 0, 9, 0.4), R(0, 35.6, 9, 0.4), R(0, 0, 0.4, 36), R(8.6, 0, 0.4, 36),
              R(3.8, 0.4, 4.9, 8.2), R(0.4, 14.0, 4.8, 1.5), R(3.8, 21.6, 4.9, 1.5)],
      tables: [R(0.6, 18.4, 1.3, 1.1)],
      puddles: [P(2.3, 11.2, 0.8), P(6.4, 26.4, 0.85)],
      movers: [M(6.0, 16.6, 0.85, 0.7, 5.3, 6.7, 1.1, 0.2), M(2.6, 29.2, 0.85, 0.7, 1.2, 5.4, 1.15, 1.4)],
      path: [{ x: 2.4, y: 2.2 }, { x: 2.4, y: 9.2 }, { x: 7.35, y: 13.4 }, { x: 7.35, y: 18.3 },
             { x: 2.5, y: 20.6 }, { x: 2.5, y: 27.0 }, { x: 6.5, y: 29.4 }, { x: 6.5, y: 33.0 }] }
  ];

  // ---------- 無限／每日：一段一段往上接的走道，每段盡頭有一個櫃台 ----------
  // 難度 d 由 0 升到 1：桌子變大、走道變窄，接著出現水漬、走動的人，最後出現轉角隔牆。
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  let todayOverride = null;
  function todayStr() { return todayOverride || new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); }
  function dayShift(date, n) {
    const a = date.split("-").map(Number);
    return new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)).toISOString().slice(0, 10);
  }
  function streakAfterPlay(dl, date) {
    const o = Object.assign({}, dl);
    if (o.last === date) return o;
    o.streak = (o.last === dayShift(date, -1)) ? (o.streak || 0) + 1 : 1;
    o.last = date; o.maxStreak = Math.max(o.maxStreak || 0, o.streak);
    return o;
  }
  function streakShown(dl, today) { return (dl.last === today || dl.last === dayShift(today, -1)) ? (dl.streak || 0) : 0; }

  const RW = 8, SEG = 26;
  function segDiff(k) { return Math.min(1, k / 10); }
  function makeRunLevel(seed) {
    const L = {
      id: "run", name: "無限", hint: "", time: Infinity, world: { w: RW, h: 30 },
      start: { x: 4, y: 2.2 }, goal: { x: 4, y: 23.4, w: 2.4, h: 1.8 },
      walls: [R(0, 0, RW, 0.4), R(0, 0, 0.4, 30), R(RW - 0.4, 0, 0.4, 30)],
      tables: [], puddles: [], movers: [], path: [{ x: 4, y: 2.2 }],
      run: { seed: seed, built: 0, goals: [] }
    };
    return L;
  }
  // 第 k 段（k 從 0 起）：y 從 0.4 + k*SEG 起，櫃台在段尾
  function buildSegment(L, k) {
    const Rn = rng((L.run.seed ^ Math.imul(k + 1, 0x85EBCA6B)) >>> 0);
    const d = segDiff(k);
    const y0 = 0.4 + k * SEG;
    const goalY = y0 + SEG - 2.6;
    const pts = [];
    let cx = L.path[L.path.length - 1].x;
    // 轉角隔牆（較後面才出現）
    let corner = null;
    if (d > 0.55 && Rn() < 0.7) {
      const left = Rn() < 0.5; // 隔牆靠左 → 走道在右
      const wy0 = y0 + 9.0;
      if (left) L.walls.push(R(0.4, wy0, 4.3, 1.5));
      else L.walls.push(R(3.3, wy0, 4.3, 1.5));
      corner = { y0: wy0, y1: wy0 + 1.5, pass: left ? 6.1 : 1.9, left: left };
      pts.push({ x: cx, y: wy0 - 4.2 });
      pts.push({ x: corner.pass, y: wy0 - 2.4 });
      pts.push({ x: corner.pass, y: wy0 + 2.8 });
    }
    const inCorner = function (ya, yb) { return corner && yb > corner.y0 - 4.6 && ya < corner.y1 + 3.2; };
    // 桌子：左右交錯；轉角附近不放桌子
    const nT = d < 0.08 ? 1 : 2 + (d > 0.6 ? 1 : 0);
    const tw = 1.3 + 0.9 * d;
    for (let i = 0; i < nT; i++) {
      const ty = y0 + 5.0 + i * ((goalY - y0 - 9) / Math.max(1, nT - 1)) * 0.9;
      if (ty > goalY - 3 || inCorner(ty, ty + 1.2)) continue;
      const leftSide = (i + k) % 2 === 0;
      const t = leftSide ? R(0.4, ty, tw, 1.2) : R(RW - 0.4 - tw, ty, tw, 1.2);
      L.tables.push(t);
      const tx = leftSide ? Math.min(6.6, 0.4 + tw + 0.55 + 1.0) : Math.max(1.4, RW - 0.4 - tw - 0.55 - 1.0);
      pts.push({ x: cx, y: ty - 1.6 });
      pts.push({ x: tx, y: ty + 0.6 });
    }
    if (d > 0.2 && Rn() < 0.35 + 0.5 * d) {
      const py = y0 + 12.5 + Rn() * 4;
      const px = 2.2 + Rn() * 3.6;
      L.puddles.push(P(px, py, 0.8 + 0.15 * d));
    }
    if (d > 0.35 && Rn() < 0.3 + 0.6 * d) {
      const my = y0 + 9 + Rn() * 8;
      const leftSide = Rn() < 0.5;
      const m = leftSide ? M(1.2, my, 0.85, 0.7, 1.15, 3.9, 1.0 + 0.5 * d, Rn() * 3) : M(4.1, my, 0.85, 0.7, 4.1, 6.85, 1.0 + 0.5 * d, Rn() * 3);
      const clash = L.tables.some(function (t) { return my + 1.2 > t.y && my - 1.2 < t.y + t.h; }) || inCorner(my - 1.5, my + 2.2);
      if (!clash && my < goalY - 3) L.movers.push(m);
    }
    // 路徑點依 y 排序，保證一路往前
    pts.sort(function (a, b) { return a.y - b.y; });
    pts.forEach(function (p) { L.path.push(p); });
    cx = pts.length ? pts[pts.length - 1].x : cx;
    const gx = Math.max(2.0, Math.min(6.0, cx + (Rn() - 0.5) * 1.2 * d));
    L.path.push({ x: cx, y: goalY - 2.4 });
    L.path.push({ x: gx, y: goalY });
    L.run.goals.push({ x: gx, y: goalY, w: 2.4 - 0.3 * d, h: 1.8, k: k, d: d });
    L.run.built = k + 1;
    L.world.h = 0.4 + L.run.built * SEG + 0.4;
    L.walls[1].h = L.world.h; L.walls[2].h = L.world.h;
  }
  function extendRun(L, upToY) {
    while (0.4 + L.run.built * SEG < upToY + SEG) buildSegment(L, L.run.built);
  }

  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  const el = {
    hud: document.getElementById("hud"),
    hudTitle: document.getElementById("hudTitle"),
    hudSub: document.getElementById("hudSub"),
    btnMute: document.getElementById("btnMute"),
    btnPause: document.getElementById("btnPause"),
    hintBar: document.getElementById("hintBar"),
    hint: document.getElementById("hint"),
    padZone: document.getElementById("padZone"),
    btnL: document.getElementById("btnL"),
    btnR: document.getElementById("btnR"),
    count: document.getElementById("count"),
    sheet: document.getElementById("sheet"),
    resTitle: document.getElementById("resTitle"),
    resStars: document.getElementById("resStars"),
    resBody: document.getElementById("resBody"),
    btnRetry: document.getElementById("btnRetry"),
    btnNext: document.getElementById("btnNext"),
    btnMenu: document.getElementById("btnMenu"),
    menu: document.getElementById("menu"),
    levels: document.getElementById("levels"),
    modes: document.getElementById("modes")
  };

  let store = loadStore();
  let level = null;
  let state = "menu";
  let tGame = 0;
  let acc = 0;
  let lastTs = 0;
  let hold = 0;
  let result = null;
  let paused = false;
  let muted = !!store.muted;
  let countdown = 0;
  let left = false, right = false;
  let keys = { a: false, d: false, left: false, right: false };
  let bot = null;
  let waiter = null;
  let movers = [];
  let camY = 0;
  let spillDrop = [];
  let mode = "level", actRetry = null, actNext = null, runDate = null, served = 0, goalIdx = 0, serveFlash = 0, runSeed = 0;
  let bumpFlash = 0;
  let audioCtx = null;

  function loadStore() {
    try {
      return JSON.parse(localStorage.getItem(CFG.STORE_KEY) || "{}") || {};
    } catch (e) { return {}; }
  }
  function saveStore() {
    store.muted = muted;
    try { localStorage.setItem(CFG.STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }
  function bestOf(id) {
    const b = (store.best || {})[id];
    return b || { stars: 0, time: null };
  }
  function unlocked(id) {
    if (id === 1) return true;
    return bestOf(id - 1).stars > 0;
  }

  function ensureAudio() {
    if (audioCtx) return;
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  function beep(freq, dur, type, gain) {
    if (muted || !audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.value = gain || 0.04;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.12));
    o.stop(audioCtx.currentTime + (dur || 0.12) + 0.02);
  }

  function cloneMovers(L) {
    return (L.movers || []).map(function (m) {
      return { x: m.x, y: m.y, w: m.w, h: m.h, xmin: m.xmin, xmax: m.xmax, spd: m.spd, phase: m.phase, dir: 1 };
    });
  }

  function resetWaiter(L) {
    waiter = {
      x: L.start.x, y: L.start.y, vx: 0, vy: 0, lean: 0,
      slosh: 0, sloshV: 0, fill: 1, spilled: 0, inPuddle: false
    };
    movers = L.run ? L.movers : cloneMovers(L);
    if (L.run) movers.forEach(function (m) { m.phase0 = m.phase0 == null ? m.phase : m.phase0; m.phase = m.phase0; });
    spillDrop = [];
    bumpFlash = 0;
    hold = 0;
    tGame = 0;
    camY = L.start.y;
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function bodyBox(x, y) {
    const r = CFG.RADIUS;
    return { x: x - r, y: y - r, w: r * 2, h: r * 2 };
  }
  function hitList() {
    const list = level.walls.concat(level.tables || []);
    movers.forEach(function (m) { list.push(m); });
    return list;
  }
  function resolveHits(px, py, vx, vy) {
    let x = px, y = py, hit = false, nx = 0, ny = 0;
    const r = CFG.RADIUS;
    hitList().forEach(function (ob) {
      const b = bodyBox(x, y);
      if (!rectsOverlap(b, ob)) return;
      const ox1 = (x + r) - ob.x;
      const ox2 = (ob.x + ob.w) - (x - r);
      const oy1 = (y + r) - ob.y;
      const oy2 = (ob.y + ob.h) - (y - r);
      const mx = Math.min(ox1, ox2);
      const my = Math.min(oy1, oy2);
      if (mx < my) {
        if (ox1 < ox2) { x = ob.x - r; nx = -1; } else { x = ob.x + ob.w + r; nx = 1; }
      } else {
        if (oy1 < oy2) { y = ob.y - r; ny = -1; } else { y = ob.y + ob.h + r; ny = 1; }
      }
      hit = true;
    });
    return { x: x, y: y, hit: hit, nx: nx, ny: ny, vx: vx, vy: vy };
  }

  function inPuddle(x, y) {
    const ps = level.puddles || [];
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if ((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) <= p.r * p.r) return true;
    }
    return false;
  }

  function inGoal() {
    const g = level.goal;
    return Math.abs(waiter.x - g.x) < g.w * 0.5 - 0.05 &&
      Math.abs(waiter.y - g.y) < g.h * 0.5 - 0.02;
  }

  function starsFor(time) {
    if (time <= level.par3) return 3;
    if (time <= level.par2) return 2;
    return 1;
  }

  function applyInput() {
    const l = !!(left || keys.a || keys.left);
    const r = !!(right || keys.d || keys.right);
    el.btnL.classList.toggle("on", l);
    el.btnR.classList.toggle("on", r);
    let ax = 0;
    if (l && !r) ax = -1;
    else if (r && !l) ax = 1;
    const fast = l || r;
    return { ax: ax, fast: fast };
  }

  function stepMovers(dt) {
    movers.forEach(function (m) {
      const span = Math.max(0.1, m.xmax - m.xmin - m.w);
      const mid = (m.xmin + m.xmax - m.w) * 0.5;
      // harmonic-style patrol
      m.phase += dt;
      m.x = m.xmin + (Math.sin(m.phase * m.spd) * 0.5 + 0.5) * span;
    });
  }

  function step(dt) {
    if (state !== "play") return;
    if (level.run) { extendRun(level, waiter.y + 40); level.goal = level.run.goals[goalIdx]; }
    tGame += dt;
    stepMovers(dt);
    const inp = bot ? applyBot(dt) : applyInput();
    const puddle = inPuddle(waiter.x, waiter.y);
    waiter.inPuddle = puddle;
    const walk = inp.fast ? CFG.WALK * (puddle ? 0.78 : 1) : CFG.WALK_SLOW;
    const strafe = inp.ax * CFG.STRAFE * (puddle ? 1.15 : 1);
    const tvx = strafe;
    const tvy = walk;
    waiter.vx += (tvx - waiter.vx) * 8 * dt;
    waiter.vy += (tvy - waiter.vy) * 8 * dt;
    let nx = waiter.x + waiter.vx * dt;
    let ny = waiter.y + waiter.vy * dt;
    const res = resolveHits(nx, ny, waiter.vx, waiter.vy);
    if (res.hit) {
      const impact = Math.abs(waiter.vx) + Math.abs(waiter.vy);
      waiter.sloshV += (res.nx || (waiter.vx > 0 ? 1 : -1)) * CFG.BUMP_IMP * (0.6 + impact * 0.25);
      waiter.vx *= res.nx ? -0.15 : 0.45;
      waiter.vy *= res.ny ? -0.15 : 0.45;
      bumpFlash = 0.18;
      beep(180, 0.08, "square", 0.05);
    }
    waiter.x = res.x; waiter.y = res.y;
    const accX = (strafe - waiter.vx);
    waiter.lean += (inp.ax * CFG.LEAN_K - waiter.lean) * 8 * dt;
    const target = -waiter.lean * 0.85 - accX * CFG.ACCEL_K - waiter.vx * 0.04;
    const wet = puddle ? 1.55 : 1;
    waiter.sloshV += (target * CFG.SLOSH_K * wet - waiter.slosh * CFG.SLOSH_K - waiter.sloshV * CFG.SLOSH_Z) * dt;
    if (puddle) waiter.sloshV += Math.sin(tGame * 17) * 0.7 * dt;
    waiter.slosh += waiter.sloshV * dt;
    if (Math.abs(waiter.slosh) > CFG.RIM) {
      const over = Math.abs(waiter.slosh) - CFG.RIM;
      const loss = over * CFG.SPILL_RATE * dt * (1 + Math.abs(waiter.sloshV) * 0.25);
      waiter.fill = Math.max(0, waiter.fill - loss);
      waiter.spilled += loss;
      if (Math.random() < 0.5) {
        spillDrop.push({ x: waiter.x, y: waiter.y, life: 0.4, vx: waiter.slosh * 1.2, vy: -0.3 });
      }
    }
    if (waiter.fill < CFG.FAIL_FILL) {
      finish(false, "灑出來了");
      return;
    }
    if (level.run) {
      extendRun(level, waiter.y + 40);
      if (movers !== level.movers) movers = level.movers;
    }
    if (tGame >= level.time) {
      finish(false, "逾時");
      return;
    }
    if (level.run) {
      const goals = level.run.goals;
      const g = goals[goalIdx];
      level.goal = g;
      if (g && Math.abs(waiter.x - g.x) < g.w * 0.5 - 0.05 && Math.abs(waiter.y - g.y) < g.h * 0.5 - 0.02 &&
          Math.abs(waiter.vx) < CFG.SERVE_V && Math.abs(waiter.vy) < CFG.WALK * 0.55 && Math.abs(waiter.slosh) < CFG.SERVE_SLOSH) {
        hold += dt;
        if (hold >= CFG.SERVE_HOLD) {
          served += 1; goalIdx += 1; hold = 0; serveFlash = 1.2;
          recordRunBest();
          beep(620, 0.1, "sine", 0.05);
        }
      } else hold = 0;
      camY += (waiter.y - camY) * 0.14;
      bumpFlash = Math.max(0, bumpFlash - dt);
      serveFlash = Math.max(0, serveFlash - dt);
      spillDrop = spillDrop.filter(function (d) { d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.life > 0; });
      return;
    }
    if (inGoal() && Math.abs(waiter.vx) < CFG.SERVE_V && Math.abs(waiter.vy) < CFG.WALK * 0.55 &&
        Math.abs(waiter.slosh) < CFG.SERVE_SLOSH) {
      hold += dt;
      if (hold >= CFG.SERVE_HOLD) {
        finish(true, "端到了");
        return;
      }
    } else hold = 0;
    camY += (waiter.y - camY) * 0.14;
    bumpFlash = Math.max(0, bumpFlash - dt);
    spillDrop = spillDrop.filter(function (d) {
      d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.life > 0;
    });
  }

  function applyBot(dt) {
    const style = bot.style || "skilled";
    if (style === "full") return { ax: 1, fast: true };
    if (style === "tap") {
      const onL = Math.floor(tGame / 0.18) % 2 === 0;
      return { ax: onL ? -1 : 1, fast: true };
    }
    // skilled / neverBrake: follow discrete waypoints (do not cut corners through walls)
    const path = level.path;
    if (bot.wp == null) bot.wp = 0;
    if (level.run) {
      // 無限／每日：送出一杯後，路徑點已經在身後，直接跳到下一個在前方的路徑點
      while (bot.wp < path.length - 1 && path[bot.wp].y < waiter.y - 0.3) bot.wp += 1;
    }
    while (bot.wp < path.length - 1) {
      const p = path[bot.wp];
      // only advance once actually at/past the waypoint — hypot was turning into walls early
      if (waiter.y >= p.y - 0.08 && Math.abs(waiter.x - p.x) < 0.4) bot.wp += 1;
      else break;
    }
    const tgt = path[Math.min(bot.wp, path.length - 1)];
    // 無限／每日：走動的人擋在正前方時先停下等它走開
    if (style === "skilled" && level.run) {
      for (let i = 0; i < movers.length; i++) {
        const m = movers[i];
        // 人會從側面走過來：只要人的縱向範圍碰到自己（含前方 2.2）就看橫向
        if (m.y + m.h < waiter.y - CFG.RADIUS - 0.1 || m.y > waiter.y + CFG.RADIUS + 2.2) continue;
        // 人會橫向掃過走道：自己站的位置若在它的巡邏範圍內，就先側移到範圍外等
        const r = CFG.RADIUS + 0.2;
        if (waiter.x + r > m.xmin && waiter.x - r < m.xmax) {
          const leftSafe = m.xmin - r - 0.1, rightSafe = m.xmax + r + 0.1;
          const canLeft = leftSafe - CFG.RADIUS > 0.45, canRight = rightSafe + CFG.RADIUS < RW - 0.45;
          let dir;
          if (canLeft && canRight) dir = Math.abs(waiter.x - leftSafe) <= Math.abs(rightSafe - waiter.x) ? -1 : 1;
          else dir = canRight ? 1 : -1;
          const spot = dir < 0 ? leftSafe : rightSafe;
          if (Math.abs(waiter.x - spot) < 0.12) return { ax: 0, fast: false };
          return { ax: dir, fast: false };
        }
      }
    }
    // movers: finish walking past before a lane change so we do not turn into them
    if (style === "skilled") {
      for (let i = 0; i < movers.length; i++) {
        const m = movers[i];
        const yOverlap = waiter.y + CFG.RADIUS + 0.4 > m.y && waiter.y - CFG.RADIUS - 0.25 < m.y + m.h;
        if (!yOverlap) continue;
        const mx0 = m.x, mx1 = m.x + m.w;
        if (tgt.x < mx0 && waiter.x > mx1 - 0.1) return { ax: 0, fast: true };
        if (tgt.x > mx1 && waiter.x < mx0 + 0.1) return { ax: 0, fast: true };
      }
    }
    const err = tgt.x - waiter.x;
    let ax = 0;
    if (err > 0.12) ax = 1;
    else if (err < -0.12) ax = -1;
    if (style === "neverBrake") return { ax: ax, fast: true };
    const sloshHot = Math.abs(waiter.slosh) > 0.30 || Math.abs(waiter.sloshV) > 1.1 || (waiter.inPuddle && Math.abs(waiter.slosh) > 0.18);
    const nearGoal = Math.hypot(level.goal.x - waiter.x, level.goal.y - waiter.y) < 1.8;
    const turning = Math.abs(err) > 0.85;
    if (sloshHot) return { ax: Math.abs(err) > 0.45 ? ax : 0, fast: false };
    if (turning) return { ax: ax, fast: false };
    if (nearGoal) return { ax: Math.abs(err) > 0.16 ? ax : 0, fast: Math.abs(level.goal.y - waiter.y) > 0.7 };
    return { ax: ax, fast: true };
  }

  function runBest() {
    if (mode === "endless") return (store.endless || {}).best || 0;
    const dl = store.daily || {};
    return dl.date === runDate ? dl.best : 0;
  }
  function recordRunBest() {
    if (mode === "endless") {
      store.endless = store.endless || { best: 0, runs: 0 };
      if (served > store.endless.best) { store.endless.best = served; saveStore(); }
    } else if (mode === "daily") {
      store.daily = store.daily || { date: "", best: 0, last: "", streak: 0, maxStreak: 0, runs: 0 };
      const dd = store.daily;
      if (dd.date !== runDate) { dd.date = runDate; dd.best = 0; }
      if (served > dd.best) { dd.best = served; saveStore(); }
    }
  }
  function finishRun(reason) {
    state = "result";
    const score = served;
    const o = { mode: mode, ok: false, score: score, reason: reason, fill: waiter.fill, newBest: false };
    if (mode === "endless") {
      store.endless = store.endless || { best: 0, runs: 0 };
      store.endless.runs = (store.endless.runs || 0) + 1;
      if (score > store.endless.best) { store.endless.best = score; o.newBest = true; }
    } else {
      store.daily = store.daily || { date: "", best: 0, last: "", streak: 0, maxStreak: 0, runs: 0 };
      const dd = store.daily;
      if (dd.date !== runDate) { dd.date = runDate; dd.best = 0; }
      dd.runs = (dd.runs || 0) + 1;
      if (score > dd.best) { dd.best = score; o.newBest = true; }
      store.daily = Object.assign({}, dd, streakAfterPlay(dd, runDate));
    }
    saveStore();
    o.best = runBest();
    result = o;
    beep(140, 0.2, "sawtooth", 0.05);
    showResult();
  }

  function finish(ok, reason) {
    if (mode !== "level") { finishRun(reason); return; }
    state = "result";
    const stars = ok ? starsFor(tGame) : 0;
    result = { ok: ok, reason: reason, time: tGame, stars: stars, fill: waiter.fill, spilled: waiter.spilled };
    if (ok) {
      const prev = bestOf(level.id);
      store.best = store.best || {};
      if (stars > prev.stars || (stars === prev.stars && (prev.time == null || tGame < prev.time))) {
        store.best[level.id] = { stars: stars, time: +tGame.toFixed(2) };
      }
      saveStore();
      beep(520, 0.12, "sine", 0.05);
      setTimeout(function () { beep(680, 0.16, "sine", 0.05); }, 90);
    } else {
      beep(140, 0.2, "sawtooth", 0.05);
    }
    showResult();
  }

  function showResult() {
    el.sheet.classList.add("on");
    el.btnNext.hidden = false;
    el.btnRetry.classList.remove("pri"); el.btnRetry.classList.add("sec");
    el.btnNext.classList.remove("sec"); el.btnNext.classList.add("pri");
    if (mode !== "level") {
      const kind = mode;
      el.resTitle.textContent = "這次端到 " + result.score + " 杯";
      el.resStars.textContent = result.newBest ? "新紀錄！" : "";
      el.resBody.textContent = result.reason + "。" + (kind === "daily"
        ? "今天（" + runDate.slice(5).replace("-", "/") + "）最佳 " + result.best + " 杯，連續玩了 " + streakShown(store.daily, runDate) + " 天。"
        : "最佳 " + result.best + " 杯。") + "按「馬上再端」立刻重來，不用等。";
      el.btnRetry.textContent = "馬上再端";
      el.btnRetry.classList.remove("sec"); el.btnRetry.classList.add("pri");
      actRetry = function () { startRun(kind); };
      el.btnNext.hidden = true; actNext = null;
      el.btnMenu.textContent = "回選單";
      return;
    }
    el.btnMenu.textContent = "關卡選單";
    el.resTitle.textContent = result.ok ? "端到了" : result.reason;
    el.resStars.textContent = result.ok ? "★".repeat(result.stars) + "☆".repeat(3 - result.stars) : "☆☆☆";
    const remain = Math.round(result.fill * 100);
    el.resBody.textContent = result.ok
      ? ("用時 " + result.time.toFixed(2) + " 秒，杯子還剩 " + remain + "%。" + (result.stars === 3 ? " 三顆星。" : ""))
      : (result.reason === "逾時" ? "時間到了，再試一次。按「再端一次」立刻重來。" : "飲料灑出來了。可以立刻再試，不必等廣告。");
    const last = LEVELS[LEVELS.length - 1].id;
    const lid = level.id;
    el.btnNext.hidden = !(result.ok && lid < last);
    el.btnNext.textContent = "下一關";
    el.btnRetry.textContent = "再端一次";
    actRetry = function () { startLevel(lid); };
    actNext = function () { startLevel(lid + 1); };
    if (result.ok && lid === last) {
      // 破完最後一關：主按鈕直接去無限模式
      el.resBody.textContent += "　8 關全部完成，無限模式和每日挑戰解鎖了！";
      el.btnNext.hidden = false;
      el.btnNext.textContent = "挑戰無限模式";
      actNext = function () { startRun("endless"); };
    }
    renderMenuButtons();
  }

  function hideResult() { el.sheet.classList.remove("on"); }

  function startLevel(id, opts) {
    opts = opts || {};
    mode = "level"; runDate = null;
    level = LEVELS.filter(function (L) { return L.id === id; })[0];
    if (!level) return;
    beginLevel(opts, "第 " + level.id + " 關　" + level.name);
  }
  function startRun(kind, opts) {
    opts = opts || {};
    mode = kind;
    let seed;
    if (kind === "daily") {
      runDate = opts.date || todayStr();
      seed = hashStr("duanwen-daily-" + runDate);
    } else {
      runDate = null;
      seed = opts.seed != null ? opts.seed >>> 0 : (Math.random() * 4294967295) >>> 0;
    }
    runSeed = seed;
    served = 0; goalIdx = 0; serveFlash = 0;
    level = makeRunLevel(seed);
    extendRun(level, 40);
    level.goal = level.run.goals[0];
    level.hint = kind === "daily"
      ? "今天每個人的走道都一樣。在櫃台停穩就送出一杯，接著往下一個櫃台走。"
      : "在櫃台停穩就送出一杯，接著往下一個櫃台走。走道會越來越難。";
    beginLevel(opts, kind === "daily" ? "每日挑戰　" + runDate.slice(5).replace("-", "/") : "無限模式");
  }
  function beginLevel(opts, title) {
    bot = opts.bot === true ? { style: opts.driver || "skilled" } : (opts.bot || null);
    resetWaiter(level);
    paused = false;
    hideResult();
    el.menu.hidden = true;
    el.hud.hidden = false;
    el.btnPause.hidden = false;
    el.padZone.classList.add("on");
    el.hintBar.classList.add("on");
    el.hint.textContent = level.hint;
    el.hudTitle.textContent = title;
    if (opts.skipCountdown || bot) {
      countdown = 0;
      state = "play";
      el.count.classList.remove("on");
    } else {
      countdown = CFG.COUNTDOWN_S;
      state = "countdown";
      el.count.classList.add("on");
    }
    updateHud();
  }

  function backToMenu() {
    state = "menu";
    bot = null;
    hideResult();
    el.menu.hidden = false;
    el.hud.hidden = true;
    el.btnPause.hidden = true;
    el.padZone.classList.remove("on");
    el.hintBar.classList.remove("on");
    el.count.classList.remove("on");
    renderMenuButtons();
  }

  function updateHud() {
    if (!level) return;
    const fill = waiter ? Math.round(waiter.fill * 100) : 100;
    if (mode !== "level") {
      el.hudSub.textContent = "已端 " + served + " 杯　" + (mode === "daily" ? "今日最佳 " : "最佳 ") + runBest() + " 杯　杯子 " + fill + "%";
      return;
    }
    const leftT = Math.max(0, level.time - tGame).toFixed(1);
    el.hudSub.textContent = "剩餘 " + leftT + " 秒　杯子 " + fill + "%";
  }

  function campaignDone() { return bestOf(LEVELS.length).stars > 0; }
  function renderModes() {
    if (!el.modes) return;
    store.endless = store.endless || { best: 0, runs: 0 };
    store.daily = store.daily || { date: "", best: 0, last: "", streak: 0, maxStreak: 0, runs: 0 };
    const open = campaignDone(), today = todayStr();
    el.modes.className = open ? "on" : "";
    const dl = store.daily, shown = streakShown(dl, today), played = dl.date === today;
    const lock = "破完 " + LEVELS.length + " 關解鎖";
    const cards = [
      { id: "endless", title: "無限模式", sub: open ? (store.endless.best ? "最佳 " + store.endless.best + " 杯" : "還沒玩過，一個櫃台接一個") : lock,
        go: function () { startRun("endless"); } },
      { id: "daily", title: "每日挑戰　" + today.slice(5).replace("-", "/"),
        sub: open ? (played ? "今日最佳 " + dl.best + " 杯" : "今天還沒玩") + "　連續 " + shown + " 天" : lock,
        go: function () { startRun("daily"); } }
    ];
    el.modes.innerHTML = open ? '<div class="mh">闖關完成，接下來玩這個</div>' : '<div class="mh">闖關之後</div>';
    cards.forEach(function (c, i) {
      const b = document.createElement("button");
      b.id = "mode-" + c.id; b.disabled = !open;
      b.className = open && (i === 0 ? !store.endless.runs : (store.endless.runs > 0 && !played)) ? "go" : "";
      b.innerHTML = '<span class="n">' + c.title + '</span><span class="s">' + c.sub + "</span>";
      b.addEventListener("click", function () { ensureAudio(); c.go(); });
      el.modes.appendChild(b);
    });
  }
  function renderMenuButtons() {
    renderModes();
    el.levels.innerHTML = "";
    LEVELS.forEach(function (L) {
      const b = document.createElement("button");
      const best = bestOf(L.id);
      const open = unlocked(L.id);
      b.disabled = !open;
      b.innerHTML = '<span class="n">第 ' + L.id + " 關</span><span class=\"s\">" + L.name +
        (best.stars ? "　" + "★".repeat(best.stars) : (open ? "　未過關" : "　未解鎖")) + "</span>";
      b.addEventListener("click", function () { ensureAudio(); startLevel(L.id); });
      el.levels.appendChild(b);
    });
  }

  // 3D 場景（render3d.js）載入成功時改用 3D 畫面；失敗或尚未載入時沿用原本的 2D 畫面
  function use3D() {
    const r = window.__RENDER3D__;
    return !!(r && r.status && r.status.ready && !r.status.fallback);
  }
  window.__DUANWEN_VIEW__ = function () {
    return {
      state: state, level: level, waiter: waiter, movers: movers, camY: camY, t: tGame,
      mode: mode, goalIdx: goalIdx, served: served, hold: hold, paused: paused,
      bumpFlash: bumpFlash, serveFlash: serveFlash, result: result
    };
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function worldToScreen(x, y) {
    const W = window.innerWidth, H = window.innerHeight;
    const padB = 148;
    const viewH = (level ? level.world.h : 26) * 0.42;
    const ppm = (H - padB) / Math.max(10, viewH);
    const worldW = level ? level.world.w : 8;
    const ox = (W - worldW * ppm) * 0.5;
    return { x: ox + x * ppm, y: (H - padB) - (y - camY + viewH * 0.28) * ppm, ppm: ppm };
  }

  function drawRect(r, fill, stroke) {
    const a = worldToScreen(r.x, r.y + r.h);
    const b = worldToScreen(r.x + r.w, r.y);
    ctx.fillStyle = fill;
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); }
  }

  function draw() {
    if (use3D()) { if (canvas.style.visibility !== "hidden") canvas.style.visibility = "hidden"; return; }
    if (canvas.style.visibility === "hidden") canvas.style.visibility = "";
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#3a241c";
    ctx.fillRect(0, 0, W, H);
    if (!level) return;
    // floor
    const floor = { x: 0, y: 0, w: level.world.w, h: level.world.h };
    drawRect(floor, "#d7c4a8");
    // floor stripes
    const s0 = worldToScreen(0, 0);
    for (let y = 2; y < level.world.h; y += 2) {
      drawRect({ x: 0.4, y: y, w: level.world.w - 0.8, h: 0.035 }, "rgba(90,70,50,.12)");
    }
    (level.puddles || []).forEach(function (p) {
      const c = worldToScreen(p.x, p.y);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, p.r * c.ppm, p.r * c.ppm * 0.86, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(50,80,110,.38)";
      ctx.fill();
    });
    const drawGoal = function (g, active, label) {
      drawRect({ x: g.x - g.w * 0.5, y: g.y - g.h * 0.5, w: g.w, h: g.h }, active ? (hold > 0 ? "#8fb56a" : "#c4d48a") : "rgba(196,212,138,.45)");
      const gs = worldToScreen(g.x, g.y);
      ctx.fillStyle = "#3a4a28";
      ctx.font = "bold " + Math.floor(12 * (gs.ppm / 28)) + "px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, gs.x, gs.y + 4);
    };
    if (level.run) {
      level.run.goals.forEach(function (g, i) { if (i >= goalIdx && Math.abs(g.y - camY) < 30) drawGoal(g, i === goalIdx, "櫃台 " + (i + 1)); });
    } else {
      drawGoal(level.goal, true, "櫃台");
    }
    if (level.run && serveFlash > 0 && waiter) {
      const p = worldToScreen(waiter.x, waiter.y);
      ctx.globalAlpha = Math.min(1, serveFlash);
      ctx.fillStyle = "#3a4a28"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("送到了！", p.x, p.y - 1.4 * p.ppm);
      ctx.globalAlpha = 1;
    }
    (level.tables || []).forEach(function (t) {
      drawRect(t, "#8a5a3a", "#5a3824");
      drawRect({ x: t.x + 0.12, y: t.y + t.h - 0.22, w: t.w - 0.24, h: 0.12 }, "rgba(244,239,230,.25)");
    });
    movers.forEach(function (m) {
      drawRect(m, "#6a4a68", "#3a2838");
      const p = worldToScreen(m.x + m.w * 0.5, m.y + m.h * 0.7);
      ctx.beginPath();
      ctx.arc(p.x, p.y - m.h * 0.35 * p.ppm, 0.22 * p.ppm, 0, Math.PI * 2);
      ctx.fillStyle = "#e6c8b4";
      ctx.fill();
    });
    level.walls.forEach(function (w) { drawRect(w, "#5c4030", "#3a281c"); });
    spillDrop.forEach(function (d) {
      const p = worldToScreen(d.x, d.y);
      ctx.globalAlpha = Math.max(0, d.life / 0.4);
      ctx.fillStyle = "#7cb7c4";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    if (waiter) drawWaiter();
    if (bumpFlash > 0) {
      ctx.fillStyle = "rgba(196,92,54," + (bumpFlash * 1.4) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawWaiter() {
    const p = worldToScreen(waiter.x, waiter.y);
    const s = p.ppm;
    ctx.save();
    ctx.translate(p.x, p.y);
    // shadow
    ctx.fillStyle = "rgba(40,24,16,.28)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 0.42 * s, 0.16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // body
    ctx.fillStyle = "#2f4a58";
    ctx.fillRect(-0.22 * s, -0.15 * s, 0.44 * s, 0.55 * s);
    ctx.beginPath();
    ctx.arc(0, -0.32 * s, 0.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#e6c8b4";
    ctx.fill();
    // tray + cup, tilted by slosh / lean
    const tilt = waiter.lean * 0.5 + waiter.slosh * 0.7;
    ctx.save();
    ctx.translate(0.28 * s, -0.15 * s);
    ctx.rotate(tilt);
    ctx.fillStyle = "#d8c4a0";
    ctx.fillRect(-0.32 * s, 0, 0.64 * s, 0.08 * s);
    // cup
    ctx.fillStyle = "#f4efe6";
    ctx.beginPath();
    ctx.moveTo(-0.14 * s, 0);
    ctx.lineTo(-0.11 * s, -0.38 * s);
    ctx.lineTo(0.11 * s, -0.38 * s);
    ctx.lineTo(0.14 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a6a50";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // liquid
    const fillH = 0.34 * s * waiter.fill;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-0.12 * s, -fillH, 0.24 * s, fillH);
    ctx.clip();
    ctx.translate(0, -fillH * 0.15);
    ctx.rotate(waiter.slosh * 0.9);
    ctx.fillStyle = Math.abs(waiter.slosh) > CFG.RIM * 0.85 ? "#c45c36" : "#7cb7c4";
    ctx.fillRect(-0.2 * s, -0.12 * s, 0.4 * s, 0.28 * s);
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    let dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (state === "countdown") {
      countdown -= dt;
      const n = Math.ceil(countdown);
      el.count.textContent = n > 0 ? String(n) : "開始";
      if (countdown <= 0) {
        el.count.classList.remove("on");
        state = "play";
      }
    } else if (state === "play" && !paused) {
      acc += dt;
      while (acc >= CFG.TICK) { step(CFG.TICK); acc -= CFG.TICK; }
      updateHud();
    }
    if (state !== "menu") draw();
    else if (use3D()) { if (canvas.style.visibility !== "hidden") canvas.style.visibility = "hidden"; }
    else {
      if (canvas.style.visibility === "hidden") canvas.style.visibility = "";
      ctx.setTransform((window.devicePixelRatio || 1) > 0 ? Math.min(window.devicePixelRatio, 2) : 1, 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0);
      ctx.fillStyle = "#3a241c";
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  // input
  function bindHold(btn, setter) {
    const down = function (e) { e.preventDefault(); ensureAudio(); setter(true); };
    const up = function (e) { e.preventDefault(); setter(false); };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", function (e) { if (e.buttons) setter(false); });
  }
  bindHold(el.btnL, function (v) { left = v; });
  bindHold(el.btnR, function (v) { right = v; });
  window.addEventListener("keydown", function (e) {
    if (e.key === "a" || e.key === "A") keys.a = true;
    if (e.key === "d" || e.key === "D") keys.d = true;
    if (e.key === "ArrowLeft") keys.left = true;
    if (e.key === "ArrowRight") keys.right = true;
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "a" || e.key === "A") keys.a = false;
    if (e.key === "d" || e.key === "D") keys.d = false;
    if (e.key === "ArrowLeft") keys.left = false;
    if (e.key === "ArrowRight") keys.right = false;
  });
  el.btnMute.addEventListener("click", function () {
    muted = !muted; store.muted = muted; saveStore();
    el.btnMute.textContent = muted ? "聲音 關" : "聲音 開";
    el.btnMute.setAttribute("aria-pressed", muted ? "false" : "true");
  });
  el.btnPause.addEventListener("click", function () {
    if (state !== "play" && !(state === "play")) return;
    if (state !== "play") return;
    paused = !paused;
    el.btnPause.textContent = paused ? "繼續" : "暫停";
  });
  el.btnRetry.addEventListener("click", function () { ensureAudio(); if (actRetry) actRetry(); else startLevel(level.id); });
  el.btnNext.addEventListener("click", function () { ensureAudio(); if (actNext) actNext(); else startLevel(level.id + 1); });
  el.btnMenu.addEventListener("click", function () { backToMenu(); });
  window.addEventListener("resize", resize);
  window.addEventListener("pointerdown", ensureAudio, { once: true });

  function adsState() {
    return { enabled: !!CFG.ADS_ENABLED, client: CFG.ADS_CLIENT || "", placed: false };
  }

  function snapshot() {
    return {
      state: state,
      id: level ? level.id : null,
      t: tGame,
      x: waiter ? waiter.x : 0,
      y: waiter ? waiter.y : 0,
      slosh: waiter ? waiter.slosh : 0,
      fill: waiter ? waiter.fill : 1,
      reason: result ? result.reason : null,
      stars: result ? result.stars : 0,
      ok: result ? result.ok : false
    };
  }

  function beatLevel(id, opts) {
    opts = opts || {};
    const style = opts.driver || opts.style || "skilled";
    const limit = opts.limit != null ? opts.limit : (LEVELS.filter(function (L) { return L.id === id; })[0] || { time: 40 }).time + 1;
    startLevel(id, { bot: { style: style }, skipCountdown: true });
    let guard = 0;
    const max = Math.ceil(limit / CFG.TICK) + 4;
    while (state === "play" && guard++ < max) step(CFG.TICK);
    if (state === "play") finish(false, "逾時");
    return {
      id: id, ok: !!(result && result.ok), stars: result ? result.stars : 0,
      time: result ? result.time : tGame, reason: result ? result.reason : "逾時",
      fill: result ? result.fill : (waiter ? waiter.fill : 0),
      spilled: result ? result.spilled : 0, driver: style
    };
  }

  function beatAll(opts) {
    opts = opts || {};
    const style = opts.driver || opts.style || "skilled";
    const rows = LEVELS.map(function (L) { return beatLevel(L.id, { driver: style, limit: opts.limit || L.time + 1 }); });
    const allWin = rows.every(function (r) { return r.ok && (style !== "skilled" || r.stars === 3); });
    const allFail = rows.every(function (r) { return !r.ok; });
    backToMenu();
    return { ok: style === "skilled" ? allWin : allFail, driver: style, rows: rows };
  }

  function traceLevel(id, seconds, opts) {
    opts = opts || {};
    startLevel(id, { bot: { style: opts.driver || "skilled" }, skipCountdown: true });
    const samples = [];
    const stepsN = Math.ceil((seconds || 8) / CFG.TICK);
    for (let i = 0; i < stepsN && state === "play"; i++) {
      step(CFG.TICK);
      if (i % 8 === 0) {
        samples.push({
          t: +tGame.toFixed(2), x: +waiter.x.toFixed(2), y: +waiter.y.toFixed(2),
          slosh: +waiter.slosh.toFixed(2), fill: +waiter.fill.toFixed(2),
          st: state
        });
      }
    }
    return { samples: samples, result: result, state: state };
  }

  el.btnMute.textContent = muted ? "聲音 關" : "聲音 開";
  resize();
  renderMenuButtons();
  requestAnimationFrame(loop);

  function beatRun(kind, opts) {
    opts = opts || {};
    startRun(kind, { bot: { style: opts.driver || "skilled" }, skipCountdown: true, date: opts.date, seed: opts.seed });
    const cap = opts.cap || 20;
    const maxSteps = 60 * (opts.limit || 900);
    let n = 0;
    while (state === "play" && served < cap && n++ < maxSteps) step(CFG.TICK);
    const out = { driver: opts.driver || "skilled", score: served, ended: state === "result", reason: result && state === "result" ? result.reason : null, t: +tGame.toFixed(1), fill: +waiter.fill.toFixed(2) };
    backToMenu();
    return out;
  }
  function dailyHash(date, n) {
    const L = makeRunLevel(hashStr("duanwen-daily-" + date));
    for (let k = 0; k < (n || 8); k++) buildSegment(L, k);
    return { hash: hashStr(JSON.stringify([L.walls, L.tables, L.puddles, L.movers, L.run.goals, L.path])) };
  }
  // 測試用：某一段的難度參數
  function genStage(seed, k) {
    const L = makeRunLevel(seed);
    for (let i = 0; i <= k; i++) buildSegment(L, i);
    const g = L.run.goals[k];
    return { k: k, d: g.d, goalW: g.w, goals: L.run.goals.length };
  }

  window.__DUANWEN__ = {
    CFG: CFG,
    startEndless: function (o) { startRun("endless", o); }, startDaily: function (o) { startRun("daily", o); },
    beatRun: beatRun, genStage: genStage, dailyHash: dailyHash, setToday: function (x) { todayOverride = x || null; renderModes(); }, today: todayStr,
    streakAfterPlay: streakAfterPlay, streakShown: streakShown, dayShift: dayShift, campaignDone: campaignDone,
    store: function () { return JSON.parse(JSON.stringify(store)); },
    stageInfo: function () { return { mode: mode, stageIdx: goalIdx, score: served, st: state, state: state }; },
    _step: function (n) { const s=[]; for (let i=0;i<n && state==="play";i++){ step(CFG.TICK); if(i%15===0) s.push([+tGame.toFixed(1),+waiter.x.toFixed(2),+waiter.y.toFixed(2),+waiter.slosh.toFixed(2),+waiter.fill.toFixed(2),bot&&bot.wp,goalIdx,served,movers.map(m=>[+m.x.toFixed(2),+m.y.toFixed(2)]),!!bot, state]); } return {s:s, state:state, path: level.path, goals: level.run && level.run.goals, tables: level.tables, walls: level.walls, movers: level.movers, puddles: level.puddles}; },
    LEVELS: LEVELS.map(function (L) { return { id: L.id, name: L.name, hint: L.hint, par3: L.par3, par2: L.par2, time: L.time }; }),
    beatLevel: beatLevel,
    beatAll: beatAll,
    traceLevel: traceLevel,
    startLevel: startLevel,
    get: snapshot,
    adsState: adsState
  };
})();
