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
    levels: document.getElementById("levels")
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
    movers = cloneMovers(L);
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
    if (tGame >= level.time) {
      finish(false, "逾時");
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
    while (bot.wp < path.length - 1) {
      const p = path[bot.wp];
      // only advance once actually at/past the waypoint — hypot was turning into walls early
      if (waiter.y >= p.y - 0.08 && Math.abs(waiter.x - p.x) < 0.4) bot.wp += 1;
      else break;
    }
    const tgt = path[Math.min(bot.wp, path.length - 1)];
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

  function finish(ok, reason) {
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
    el.resTitle.textContent = result.ok ? "端到了" : result.reason;
    el.resStars.textContent = result.ok ? "★".repeat(result.stars) + "☆".repeat(3 - result.stars) : "☆☆☆";
    const remain = Math.round(result.fill * 100);
    el.resBody.textContent = result.ok
      ? ("用時 " + result.time.toFixed(2) + " 秒，杯子還剩 " + remain + "%。" + (result.stars === 3 ? " 三顆星。" : ""))
      : (result.reason === "逾時" ? "時間到了，再試一次。按「再端一次」立刻重來。" : "飲料灑出來了。可以立刻再試，不必等廣告。");
    const last = LEVELS[LEVELS.length - 1].id;
    el.btnNext.hidden = !(result.ok && level.id < last);
    renderMenuButtons();
  }

  function hideResult() { el.sheet.classList.remove("on"); }

  function startLevel(id, opts) {
    opts = opts || {};
    level = LEVELS.filter(function (L) { return L.id === id; })[0];
    if (!level) return;
    bot = opts.bot || null;
    resetWaiter(level);
    paused = false;
    hideResult();
    el.menu.hidden = true;
    el.hud.hidden = false;
    el.btnPause.hidden = false;
    el.padZone.classList.add("on");
    el.hintBar.classList.add("on");
    el.hint.textContent = level.hint;
    el.hudTitle.textContent = "第 " + level.id + " 關　" + level.name;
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
    const leftT = Math.max(0, level.time - tGame).toFixed(1);
    const fill = waiter ? Math.round(waiter.fill * 100) : 100;
    el.hudSub.textContent = "剩餘 " + leftT + " 秒　杯子 " + fill + "%";
  }

  function renderMenuButtons() {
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
    const g = level.goal;
    drawRect({ x: g.x - g.w * 0.5, y: g.y - g.h * 0.5, w: g.w, h: g.h }, hold > 0 ? "#8fb56a" : "#c4d48a");
    const gs = worldToScreen(g.x, g.y);
    ctx.fillStyle = "#3a4a28";
    ctx.font = "bold " + Math.floor(12 * (gs.ppm / 28)) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("櫃台", gs.x, gs.y + 4);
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
    else {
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
  el.btnRetry.addEventListener("click", function () { ensureAudio(); startLevel(level.id); });
  el.btnNext.addEventListener("click", function () { ensureAudio(); startLevel(level.id + 1); });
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

  window.__DUANWEN__ = {
    CFG: CFG,
    LEVELS: LEVELS.map(function (L) { return { id: L.id, name: L.name, hint: L.hint, par3: L.par3, par2: L.par2, time: L.time }; }),
    beatLevel: beatLevel,
    beatAll: beatAll,
    traceLevel: traceLevel,
    startLevel: startLevel,
    get: snapshot,
    adsState: adsState
  };
})();
