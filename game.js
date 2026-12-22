(() => {
  "use strict";

  // ==================== CONFIG & CONSTANTS ====================
  const CANVAS_W = 960;
  const CANVAS_H = 620;

  // Perspective lane mapping (wide pin deck + generous slingshot drag room!)
  const HORIZON_Y = 152;      // z = 1.08
  const FOUL_Y = 508;         // z = 0.0
  const LANE_NEAR_HALF_W = 378;
  const LANE_FAR_HALF_W = 224;
  const GUTTER_RATIO = 0.132; // gutter width relative to lane half-width on each side
  const DECK_Z = 1.08;

  const BALL_DEFS = [
    {
      id: "oiia",
      hotkey: "1",
      name: "OIIA 旋转猫球",
      trait: "强弧线 · 狂转散射",
      desc: "oi-i-a 音浪旋转，撞瓶带横向爆飞",
      img: "assets/ball_oiia.png",
      fallbackColor: "#9ca3af",
      mass: 2.9,
      radius: 0.074,
      spinFactor: 1.42,
      bounce: 1.08,
      friction: 0.11,
      trailColor: "rgba(44, 243, 255, 0.7)",
      spinMode: "spin",
      quote: "O-I-I-A-O-I-I-A!",
    },
    {
      id: "chonky",
      hotkey: "2",
      name: "墨镜胖橘球",
      trait: "超重碾压 · 高穿透",
      desc: "重磅吨位不偏航，正面铲飞整排菇猫",
      img: "assets/ball_chonky.png",
      fallbackColor: "#f59e0b",
      mass: 4.8,
      radius: 0.08,
      spinFactor: 0.85,
      bounce: 0.96,
      friction: 0.07,
      trailColor: "rgba(255, 212, 71, 0.75)",
      spinMode: "heavy",
      quote: "墨镜一戴，十只全飞。",
    },
    {
      id: "banana",
      hotkey: "3",
      name: "哭哭香蕉猫球",
      trait: "滑腻弹射 · 连锁补中",
      desc: "边滑边飙眼泪，弹性碰撞制造奇迹",
      img: "assets/ball_banana.png",
      fallbackColor: "#facc15",
      mass: 2.45,
      radius: 0.072,
      spinFactor: 1.25,
      bounce: 1.38,
      friction: 0.08,
      trailColor: "rgba(96, 195, 255, 0.75)",
      spinMode: "tear",
      quote: "呜呜呜我滚过去啦——",
    },
    {
      id: "mushroom",
      hotkey: "4",
      name: "杏鲍菇头槌球",
      trait: "抽象乱撞 · 震屏翻滚",
      desc: "我家也有同款杏鲍菇，亲自上阵滚！",
      img: "assets/pin_ginger.png",
      fallbackColor: "#fb923c",
      mass: 3.2,
      radius: 0.072,
      spinFactor: 1.15,
      bounce: 1.24,
      friction: 0.12,
      trailColor: "rgba(255, 79, 163, 0.75)",
      spinMode: "wobble",
      quote: "我家也有👍 亲自开撞！",
    },
  ];

  const PIN_VARIANTS = [
    { id: "ginger", img: "assets/pin_ginger.png", label: "杏鲍菇橘猫", bubbles: ["我家也有", "喵？", "看我干嘛", "好圆"] },
    { id: "huh", img: "assets/pin_huh.png", label: "Huh 迷惑猫", bubbles: ["HUH?", "哈？", "咋回事", "球来了？"] },
    { id: "scream", img: "assets/pin_scream.png", label: "尖叫白猫", bubbles: ["别过来!", "救命喵!", "啊啊啊", "要飞啦"] },
    { id: "sideeye", img: "assets/pin_sideeye.png", label: "嫌弃狸花", bubbles: ["就这？", "呵", "别洗沟", "淡定"] },
  ];

  // Classic 10-pin layout spaced generously so every cat meme face shines
  const PIN_SETUP = [
    // row 0 (head pin, index 0)
    { x: 0, z: 0.74, v: 0 },
    // row 1
    { x: -0.115, z: 0.80, v: 1 },
    { x: 0.115, z: 0.80, v: 3 },
    // row 2
    { x: -0.23, z: 0.86, v: 2 },
    { x: 0, z: 0.86, v: 0 },
    { x: 0.23, z: 0.86, v: 1 },
    // row 3 (back row)
    { x: -0.345, z: 0.92, v: 3 },
    { x: -0.115, z: 0.92, v: 2 },
    { x: 0.115, z: 0.92, v: 0 },
    { x: 0.345, z: 0.92, v: 2 },
  ];

  const STRIKE_LINES = [
    "我家也有 👍 十只杏鲍菇全员起飞！",
    "Strike! 哈基米保龄球馆屏幕开始抽象！",
    "全中！猫猫们连夜买站票飞出屏幕！",
    "这一球把评论区点赞都撞飞了！",
  ];

  const SPARE_LINES = [
    "惊险补中！剩的猫也没逃掉！",
    "Spare! 这手弧线救场太丝滑了！",
    "干净利落，球道清零！",
  ];

  const GUTTER_LINES = [
    "洗沟啦！嫌弃狸花发出冷笑…",
    "球掉沟里了，杏鲍菇们松了口气。",
    "菜就多练？下球拉一点弧线回来！",
  ];

  const DANMAKU_STRIKE = [
    "我家也有👍",
    "哈基米起飞！！",
    "O-I-I-A-O-I-I-A",
    "太丝滑了！！",
    "保龄球馆屏幕开始发疯了",
    "2406人推荐",
    "STRIKE!!!",
    "杏鲍菇全倒！",
  ];

  // ==================== DOM REFS ====================
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreboardEl = document.getElementById("scoreboard");
  const ballListEl = document.getElementById("ball-list");
  const ballActiveTipEl = document.getElementById("ball-active-tip");
  const pinCountPill = document.getElementById("pin-count-pill");
  const laneHintEl = document.getElementById("lane-hint");
  const throwHudEl = document.getElementById("throw-hud");
  const powerFillEl = document.getElementById("power-fill");
  const powerValEl = document.getElementById("power-val");
  const spinFillEl = document.getElementById("spin-fill");
  const spinValEl = document.getElementById("spin-val");
  const crtScreenEl = document.getElementById("crt-screen");
  const crtTagEl = document.getElementById("crt-tag");
  const crtHeadlineEl = document.getElementById("crt-headline");
  const crtSubEl = document.getElementById("crt-sub");
  const crtMascotEl = document.getElementById("crt-mascot");
  const crtDanmakuEl = document.getElementById("crt-danmaku");
  const dramaBannerEl = document.getElementById("drama-banner");
  const dramaLabelEl = document.getElementById("drama-label");
  const dramaSubEl = document.getElementById("drama-sub");
  const dramaImgEl = document.getElementById("drama-img");
  const modalEl = document.getElementById("gameover-modal");
  const modalTitleEl = document.getElementById("gameover-title");
  const modalSummaryEl = document.getElementById("gameover-summary");
  const modalStatsEl = document.getElementById("gameover-stats");
  const btnMode1p = document.getElementById("btn-mode-1p");
  const btnMode2p = document.getElementById("btn-mode-2p");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const btnPlayAgain = document.getElementById("btn-play-again");

  const audio = new window.MemeAudio();

  // ==================== IMAGE LOADING ====================
  const images = {};
  function preloadImage(src) {
    if (images[src]) return images[src];
    const img = new Image();
    img.src = src;
    images[src] = img;
    return img;
  }
  BALL_DEFS.forEach((b) => preloadImage(b.img));
  PIN_VARIANTS.forEach((v) => preloadImage(v.img));

  // ==================== GAME STATE ====================
  let mode = 1; // 1 = 1P, 2 = 2P
  let players = [];
  let currentPlayerIdx = 0;
  let selectedBallIdx = 0;

  // phase: "aim" | "rolling" | "settling" | "gameover"
  let phase = "aim";
  let settleTimer = 0;
  let hitstopTimer = 0;
  let shakeMag = 0;
  let elapsed = 0;
  let laneFlashTimer = 0;
  let laneFlashColor = "#ffd447";
  let dramaTimeout = null;

  // Ball physics
  const ball = {
    x: 0,
    z: -0.01,
    y: 0,
    vx: 0,
    vz: 0,
    spin: 0,
    rot: 0,
    inGutter: false,
    gutterSide: 0,
    active: false,
    hitAnyPin: false,
    trail: [],
    lastPinHitTime: 0,
    fallOutTimer: 0,
  };

  // Pins array
  let pins = [];
  // Particles & floating comic text
  let particles = [];
  let floatTexts = [];
  let stars = [];

  // Drag / Input state
  let pointerDown = false;
  let dragMode = null; // "throw" | "position"
  let dragStart = { x: 0, y: 0 };
  let dragCurr = { x: 0, y: 0 };
  let aimPreview = { power: 0, vx: 0, vz: 0, spin: 0, valid: false };
  const keys = { left: false, right: false };

  // Init background ceiling lights / sparkles
  for (let i = 0; i < 30; i++) {
    stars.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * HORIZON_Y + 2,
      r: Math.random() * 1.8 + 0.8,
      p: Math.random() * Math.PI * 2,
      c: i % 3 === 0 ? "#2cf3ff" : i % 3 === 1 ? "#ff4fa3" : "#ffd447",
    });
  }

  // ==================== BOWLING SCORING LOGIC ====================
  function createPlayer(name) {
    return {
      name,
      rolls: [],
      strikes: 0,
      spares: 0,
      gutters: 0,
      streak: 0,
      bestStreak: 0,
    };
  }

  function computeFrames(rolls) {
    const frames = [];
    let i = 0;
    let running = 0;
    for (let f = 0; f < 10; f++) {
      if (f < 9) {
        if (i >= rolls.length) {
          frames.push({ num: f + 1, symbols: [], score: null, isCurrent: frames.every((x) => x.done) && f === frames.length });
          continue;
        }
        const r1 = rolls[i];
        if (r1 === 10) {
          const canScore = i + 2 < rolls.length;
          const total = canScore ? running + 10 + rolls[i + 1] + rolls[i + 2] : null;
          if (canScore) running = total;
          frames.push({
            num: f + 1,
            symbols: [{ t: "X", cls: "strike" }],
            score: total,
            done: true,
          });
          i += 1;
        } else if (i + 1 < rolls.length) {
          const r2 = rolls[i + 1];
          const isSpare = r1 + r2 === 10;
          const canScore = isSpare ? i + 2 < rolls.length : true;
          const total = canScore ? running + r1 + r2 + (isSpare ? rolls[i + 2] : 0) : null;
          if (canScore) running = total;
          frames.push({
            num: f + 1,
            symbols: [
              { t: r1 === 0 ? "-" : String(r1), cls: r1 === 0 ? "gutter" : "" },
              { t: isSpare ? "/" : r2 === 0 ? "-" : String(r2), cls: isSpare ? "spare" : r2 === 0 ? "gutter" : "" },
            ],
            score: total,
            done: true,
          });
          i += 2;
        } else {
          frames.push({
            num: f + 1,
            symbols: [{ t: r1 === 0 ? "-" : String(r1), cls: r1 === 0 ? "gutter" : "" }],
            score: null,
            done: false,
            midFrame: true,
          });
          i += 1;
        }
      } else {
        // 10th frame
        const rem = rolls.slice(i);
        if (rem.length === 0) {
          frames.push({ num: 10, symbols: [], score: null, done: false });
          continue;
        }
        const syms = [];
        let sum = 0;
        for (let k = 0; k < rem.length; k++) {
          const v = rem[k];
          sum += v;
          if (k === 0) {
            syms.push({ t: v === 10 ? "X" : v === 0 ? "-" : String(v), cls: v === 10 ? "strike" : v === 0 ? "gutter" : "" });
          } else if (k === 1) {
            if (rem[0] === 10) {
              syms.push({ t: v === 10 ? "X" : v === 0 ? "-" : String(v), cls: v === 10 ? "strike" : v === 0 ? "gutter" : "" });
            } else if (rem[0] + v === 10) {
              syms.push({ t: "/", cls: "spare" });
            } else {
              syms.push({ t: v === 0 ? "-" : String(v), cls: v === 0 ? "gutter" : "" });
            }
          } else {
            const prevWasSpare = rem[0] !== 10 && rem[0] + rem[1] === 10;
            const prevWasSecondStrike = rem[0] === 10 && rem[1] === 10;
            if ((prevWasSpare || prevWasSecondStrike || rem[1] === 0) && v === 10) {
              syms.push({ t: "X", cls: "strike" });
            } else if (rem[0] === 10 && rem[1] !== 10 && rem[1] + v === 10) {
              syms.push({ t: "/", cls: "spare" });
            } else {
              syms.push({ t: v === 0 ? "-" : String(v), cls: v === 0 ? "gutter" : "" });
            }
          }
        }
        let done = false;
        if (rem.length === 2 && rem[0] + rem[1] < 10) done = true;
        if (rem.length === 3) done = true;
        const score = done ? running + sum : null;
        if (done) running = score;
        frames.push({ num: 10, symbols: syms, score, done, tenthRem: rem });
      }
    }

    // Mark current active frame
    let curIdx = frames.findIndex((f) => !f.done);
    if (curIdx >= 0) frames[curIdx].isCurrent = true;
    const totalScore = frames.reduce((acc, f) => (f.score !== null ? f.score : acc), 0);
    const complete = frames.every((f) => f.done);
    return { frames, totalScore, complete, curIdx };
  }

  function getTurnContext(player) {
    const info = computeFrames(player.rolls);
    if (info.complete) return { frameNum: 10, rollInFrame: 0, pinsNeededFresh: true, complete: true };
    const f = info.frames[info.curIdx];
    const rollCount = f.symbols.length;
    if (info.curIdx < 9) {
      return {
        frameNum: info.curIdx + 1,
        rollInFrame: rollCount + 1,
        pinsNeededFresh: rollCount === 0,
        complete: false,
      };
    } else {
      const rem = f.tenthRem || [];
      let fresh = false;
      if (rem.length === 0) fresh = true;
      else if (rem.length === 1 && rem[0] === 10) fresh = true;
      else if (rem.length === 2 && (rem[0] + rem[1] === 10 || (rem[0] === 10 && rem[1] === 10))) fresh = true;
      return {
        frameNum: 10,
        rollInFrame: rem.length + 1,
        pinsNeededFresh: fresh,
        complete: false,
      };
    }
  }

  // ==================== PIN & BALL RESET ====================
  function createPins() {
    return PIN_SETUP.map((s, idx) => ({
      id: idx,
      homeX: s.x,
      homeZ: s.z,
      x: s.x,
      z: s.z,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      radius: 0.044,
      variant: s.v,
      standing: true,
      knocked: false, // counts toward score
      tilt: 0,
      rot: 0,
      angVel: 0,
      wobblePhase: Math.random() * Math.PI * 2,
      fear: 0,
      bubble: null,
      bubbleTimer: 0,
      hitCount: 0,
      opacity: 1,
    }));
  }

  function resetBallPosition(keepX = false) {
    if (!keepX) ball.x = 0;
    ball.z = -0.01;
    ball.y = 0;
    ball.vx = 0;
    ball.vz = 0;
    ball.spin = 0;
    ball.rot = 0;
    ball.inGutter = false;
    ball.gutterSide = 0;
    ball.active = false;
    ball.hitAnyPin = false;
    ball.trail = [];
    ball.fallOutTimer = 0;
    aimPreview.valid = false;
  }

  function countStandingPins() {
    return pins.filter((p) => !p.knocked).length;
  }

  function countStandingBeforeRoll() {
    return pins.length - pins.filter((p) => p.wasDownBeforeRoll).length;
  }

  function updatePinCounter() {
    const alive = countStandingPins();
    pinCountPill.textContent = `球瓶 ${alive}/10`;
  }

  // ==================== PROJECTION ====================
  function worldToScreen(x, z, y = 0) {
    const tRaw = (DECK_Z - z) / DECK_Z; // 1 at foul line, 0 at back deck
    const p = 1.18;
    const perspective = Math.pow(Math.max(0.02, Math.min(1.25, tRaw)), p);
    const syBase = HORIZON_Y + (FOUL_Y - HORIZON_Y) * perspective;
    const halfW = LANE_FAR_HALF_W + (LANE_NEAR_HALF_W - LANE_FAR_HALF_W) * perspective;
    const sx = CANVAS_W * 0.5 + x * halfW;
    const scale = 0.54 + 0.46 * perspective;
    const sy = syBase - y * 150 * scale;
    return { x: sx, y: sy, scale, halfW, perspective };
  }

  function getCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  // ==================== UI RENDERERS ====================
  function renderScoreboard() {
    scoreboardEl.innerHTML = "";
    players.forEach((p, idx) => {
      const info = computeFrames(p.rolls);
      const row = document.createElement("div");
      row.className = "sb-row" + (idx === currentPlayerIdx && phase !== "gameover" ? " active-player" : "");

      const pCell = document.createElement("div");
      pCell.className = "sb-player";
      pCell.textContent = p.name;
      row.appendChild(pCell);

      info.frames.forEach((f) => {
        const fc = document.createElement("div");
        fc.className = "sb-frame" + (f.isCurrent && idx === currentPlayerIdx ? " current" : "");
        const top = document.createElement("div");
        top.className = "sb-top";

        const num = document.createElement("span");
        num.className = "sb-fnum";
        num.textContent = f.num;
        top.appendChild(num);

        const rollsBox = document.createElement("div");
        rollsBox.className = "sb-rolls";
        const slots = f.num === 10 ? 3 : 2;
        for (let s = 0; s < slots; s++) {
          const r = document.createElement("span");
          r.className = "sb-roll";
          if (f.symbols[s]) {
            r.textContent = f.symbols[s].t;
            if (f.symbols[s].cls) r.classList.add(f.symbols[s].cls);
          }
          rollsBox.appendChild(r);
        }
        top.appendChild(rollsBox);
        fc.appendChild(top);

        const sc = document.createElement("div");
        sc.className = "sb-score";
        sc.textContent = f.score !== null ? String(f.score) : "";
        fc.appendChild(sc);
        row.appendChild(fc);
      });

      const tot = document.createElement("div");
      tot.className = "sb-total";
      tot.innerHTML = `<span>TOTAL</span><strong>${info.totalScore}</strong>`;
      row.appendChild(tot);

      scoreboardEl.appendChild(row);
    });
  }

  function renderBallDock() {
    ballListEl.innerHTML = "";
    BALL_DEFS.forEach((b, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = `${b.name} · ${b.trait}：${b.desc}`;
      btn.className = "ball-card" + (idx === selectedBallIdx ? " active" : "");
      btn.innerHTML = `
        <span class="ball-hotkey">${b.hotkey}</span>
        <div class="ball-thumb"><img src="${b.img}" alt="${b.name}" /></div>
        <div class="ball-meta">
          <div class="ball-name">${b.name.replace("球", "")}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (phase === "rolling" || phase === "settling") return;
        selectBall(idx);
      });
      ballListEl.appendChild(btn);
    });
    const cur = BALL_DEFS[selectedBallIdx];
    if (ballActiveTipEl && cur) {
      ballActiveTipEl.textContent = cur.trait;
    }
  }

  function selectBall(idx) {
    selectedBallIdx = idx;
    const def = BALL_DEFS[idx];
    audio.playUiTick();
    renderBallDock();
    setCrtState("idle", `已切换：${def.name}`, def.quote, def.img, `LANE 01 · ${def.trait}`);
  }

  function setCrtState(state, headline, sub, imgSrc = "assets/pin_ginger.png", tag = null) {
    crtScreenEl.className = `crt-screen state-${state}`;
    if (tag) crtTagEl.textContent = tag;
    crtHeadlineEl.textContent = headline;
    crtSubEl.textContent = sub;
    crtMascotEl.src = imgSrc;
  }

  function spawnDanmaku(words) {
    crtDanmakuEl.innerHTML = "";
    words.forEach((txt, i) => {
      const el = document.createElement("div");
      el.className = "danmaku-item";
      el.textContent = txt;
      el.style.top = `${6 + (i % 2) * 18}px`;
      el.style.animationDelay = `${i * 0.22}s`;
      el.style.color = i % 3 === 0 ? "#ffd447" : i % 3 === 1 ? "#2cf3ff" : "#ff82c4";
      crtDanmakuEl.appendChild(el);
    });
  }

  function showDrama(type, label, sub, imgSrc) {
    if (dramaTimeout) clearTimeout(dramaTimeout);
    dramaBannerEl.className = `drama-banner ${type}`;
    dramaLabelEl.textContent = label;
    dramaSubEl.textContent = sub;
    dramaImgEl.src = imgSrc;
    dramaBannerEl.classList.remove("hidden");
    dramaTimeout = setTimeout(() => {
      dramaBannerEl.classList.add("hidden");
    }, 1700);
  }

  // ==================== PARTICLES ====================
  function spawnBurst(sx, sy, count, colors, emojis = []) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 240;
      particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1,
        emoji: emojis.length && i % 4 === 0 ? emojis[i % emojis.length] : null,
      });
    }
  }

  function spawnFloatText(sx, sy, text, color = "#ffd447") {
    floatTexts.push({ x: sx, y: sy, text, color, life: 1.0, maxLife: 1.0 });
  }

  // ==================== GAME INIT & TURN FLOW ====================
  function startNewGame(newMode = mode) {
    mode = newMode;
    btnMode1p.classList.toggle("active", mode === 1);
    btnMode2p.classList.toggle("active", mode === 2);
    players = mode === 1 ? [createPlayer("玩家 1")] : [createPlayer("玩家 1"), createPlayer("玩家 2")];
    currentPlayerIdx = 0;
    pins = createPins();
    resetBallPosition(false);
    particles = [];
    floatTexts = [];
    phase = "aim";
    modalEl.classList.add("hidden");
    dramaBannerEl.classList.add("hidden");
    laneHintEl.style.opacity = "1";
    updatePinCounter();
    renderScoreboard();
    renderBallDock();
    const def = BALL_DEFS[selectedBallIdx];
    setCrtState("idle", "我家也有 👍", `拖住猫球向后拉蓄力发射！当前：${def.name}`, "assets/pin_ginger.png", "FRAME 1 · ROLL 1");
  }

  function launchBall(vx, vz, spin) {
    if (phase !== "aim") return;
    audio.ensure();
    const def = BALL_DEFS[selectedBallIdx];
    ball.vx = vx;
    ball.vz = vz;
    ball.spin = spin * def.spinFactor;
    ball.active = true;
    ball.inGutter = false;
    ball.hitAnyPin = false;
    ball.trail = [];
    pins.forEach((p) => {
      p.wasDownBeforeRoll = p.knocked;
      if (!p.knocked && Math.random() < 0.65) {
        const v = PIN_VARIANTS[p.variant];
        p.bubble = v.bubbles[Math.floor(Math.random() * v.bubbles.length)];
        p.bubbleTimer = 1.6;
      }
    });
    phase = "rolling";
    settleTimer = 0;
    laneHintEl.style.opacity = "0";
    throwHudEl.classList.add("hidden");
    const spdRatio = Math.min(1, vz / 1.15);
    audio.playRelease(spdRatio);
    audio.startRoll(def.id);
    setCrtState("idle", def.id === "oiia" ? "O-I-I-A 发射！" : "冲鸭哈基米！！", def.quote, def.img, "ROLLING...");
  }

  function finishRoll() {
    audio.stopRoll();
    const p = players[currentPlayerIdx];
    const turn = getTurnContext(p);
    const downBefore = pins.filter((pin) => pin.wasDownBeforeRoll).length;
    const downNow = pins.filter((pin) => pin.knocked).length;
    const knockedThisRoll = Math.max(0, downNow - downBefore);
    const standingLeft = 10 - downNow;

    p.rolls.push(knockedThisRoll);

    const isStrike = knockedThisRoll === 10 && turn.pinsNeededFresh;
    const isSpare = !turn.pinsNeededFresh && knockedThisRoll > 0 && standingLeft === 0;
    const isGutter = knockedThisRoll === 0 && (ball.inGutter || !ball.hitAnyPin);

    let delayMs = 1050;

    if (isStrike) {
      p.strikes++;
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      const label = p.streak >= 4 ? "FOUR-BAGGER!" : p.streak === 3 ? "TURKEY! 三连全中" : p.streak === 2 ? "DOUBLE! 双全中" : "STRIKE!";
      const line = STRIKE_LINES[Math.floor(Math.random() * STRIKE_LINES.length)];
      audio.playStrike(p.streak >= 3);
      laneFlashColor = "#ffd447";
      laneFlashTimer = 0.65;
      shakeMag = 16;
      setCrtState("strike", label, line, "assets/pin_ginger.png", `FRAME ${turn.frameNum} · FULL CLEAR`);
      spawnDanmaku(DANMAKU_STRIKE);
      showDrama("strike", label, line, BALL_DEFS[selectedBallIdx].img);
      spawnBurst(CANVAS_W * 0.5, 220, 48, ["#ffd447", "#ff4fa3", "#2cf3ff", "#7bff6b", "#fff"], ["👍", "🐱", "⭐", "💥"]);
      delayMs = 1850;
    } else if (isSpare) {
      p.spares++;
      p.streak = 0;
      const line = SPARE_LINES[Math.floor(Math.random() * SPARE_LINES.length)];
      audio.playSpare();
      laneFlashColor = "#2cf3ff";
      laneFlashTimer = 0.45;
      shakeMag = 8;
      setCrtState("strike", "SPARE! 补中！", line, "assets/pin_huh.png", `FRAME ${turn.frameNum} · SAVED`);
      spawnDanmaku(["稳稳拿下！", "极限补中", "救场之王", "猫猫无处可逃"]);
      showDrama("spare", "SPARE!", line, "assets/pin_huh.png");
      spawnBurst(CANVAS_W * 0.5, 230, 28, ["#2cf3ff", "#7bff6b", "#fff"], ["✨", "👍"]);
      delayMs = 1600;
    } else if (isGutter) {
      p.gutters++;
      p.streak = 0;
      const line = GUTTER_LINES[Math.floor(Math.random() * GUTTER_LINES.length)];
      audio.playGutter();
      setCrtState("gutter", "GUTTER! 洗沟啦", line, "assets/pin_sideeye.png", `FRAME ${turn.frameNum} · OOPS`);
      showDrama("gutter", "GUTTER!", line, "assets/pin_sideeye.png");
      delayMs = 1650;
    } else {
      p.streak = 0;
      const isSplit = standingLeft >= 2 && standingLeft <= 4 && turn.rollInFrame === 1 && !hasAdjacentStanding();
      if (isSplit) {
        setCrtState("idle", `分瓶！打倒 ${knockedThisRoll} 只`, "这怎么补啊喵？试试香蕉猫弹射球！", "assets/pin_scream.png", `LEFT ${standingLeft} PINS`);
      } else {
        setCrtState("idle", `击倒 ${knockedThisRoll} 只杏鲍菇！`, `场上还剩 ${standingLeft} 只在瑟瑟发抖`, "assets/pin_huh.png", `LEFT ${standingLeft} PINS`);
      }
      if (knockedThisRoll >= 7) {
        spawnBurst(CANVAS_W * 0.5, 210, 18, ["#ffd447", "#ff82c4"], ["🐱", "🔥"]);
      }
    }

    renderScoreboard();
    updatePinCounter();

    setTimeout(() => {
      advanceTurn(p, turn);
    }, delayMs);
  }

  function hasAdjacentStanding() {
    const alive = pins.filter((p) => !p.knocked);
    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const dx = alive[i].homeX - alive[j].homeX;
        const dz = alive[i].homeZ - alive[j].homeZ;
        if (Math.hypot(dx, dz) < 0.25) return true;
      }
    }
    return false;
  }

  function advanceTurn(prevPlayer, prevTurn) {
    // Decide if player switched (2P mode) when frame completes
    const nextCtxPrev = getTurnContext(prevPlayer);
    const frameEndedForPrev = nextCtxPrev.complete || nextCtxPrev.frameNum !== prevTurn.frameNum;

    if (mode === 2 && frameEndedForPrev) {
      currentPlayerIdx = (currentPlayerIdx + 1) % players.length;
    }

    // Check overall game over
    const allComplete = players.every((pl) => getTurnContext(pl).complete);
    if (allComplete) {
      showGameOver();
      return;
    }

    const activePlayer = players[currentPlayerIdx];
    const nextTurn = getTurnContext(activePlayer);

    if (nextTurn.pinsNeededFresh) {
      pins = createPins();
    } else {
      // Remove knocked pins cleanly out of sight for second roll
      pins.forEach((pin) => {
        if (pin.knocked) {
          pin.opacity = 0;
          pin.standing = false;
        } else {
          pin.x = pin.homeX;
          pin.z = pin.homeZ;
          pin.y = 0;
          pin.vx = 0;
          pin.vz = 0;
          pin.vy = 0;
          pin.tilt = 0;
          pin.rot = 0;
          pin.angVel = 0;
        }
      });
    }

    resetBallPosition(false);
    phase = "aim";
    renderScoreboard();
    updatePinCounter();
    setCrtState(
      "idle",
      `${activePlayer.name} · 第 ${nextTurn.frameNum} 局`,
      nextTurn.pinsNeededFresh ? "新的一排杏鲍菇就位，瞄准全中！" : `补中机会！还剩 ${countStandingPins()} 只猫猫！`,
      nextTurn.pinsNeededFresh ? "assets/pin_ginger.png" : "assets/pin_scream.png",
      `FRAME ${nextTurn.frameNum} · ROLL ${nextTurn.rollInFrame}`
    );
  }

  function showGameOver() {
    phase = "gameover";
    const results = players.map((pl) => ({ pl, info: computeFrames(pl.rolls) }));
    results.sort((a, b) => b.info.totalScore - a.info.totalScore);
    const best = results[0];

    let title = "继续加油，哈基米！";
    if (best.info.totalScore >= 200) title = "🏆 传说级杏鲍菇宗师！";
    else if (best.info.totalScore >= 140) title = "🔥 哈基米保龄球王！";
    else if (best.info.totalScore >= 90) title = "👍 评论区 2406 人推荐！";

    modalTitleEl.textContent = mode === 2 ? `${best.pl.name} 获胜！` : title;
    modalSummaryEl.textContent =
      mode === 2
        ? `${results[0].pl.name} ${results[0].info.totalScore} 分  vs  ${results[1].pl.name} ${results[1].info.totalScore} 分`
        : `10 局总分 ${best.info.totalScore} 分（满分 300）`;

    modalStatsEl.innerHTML = `
      <div class="stat-box"><strong>${best.pl.strikes}</strong><span>全中 Strike</span></div>
      <div class="stat-box"><strong>${best.pl.spares}</strong><span>补中 Spare</span></div>
      <div class="stat-box"><strong>${best.pl.bestStreak}</strong><span>最高连全中</span></div>
    `;
    modalEl.classList.remove("hidden");
    renderScoreboard();
  }

  // ==================== PHYSICS UPDATE ====================
  function updatePhysics(dt) {
    elapsed += dt;
    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 36);
    if (laneFlashTimer > 0) laneFlashTimer = Math.max(0, laneFlashTimer - dt);

    // Keyboard position adjust while aiming
    if (phase === "aim") {
      const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (move !== 0) {
        ball.x = Math.max(-0.42, Math.min(0.42, ball.x + move * 0.65 * dt));
      }
      // Subtle pin idle bubbles
      pins.forEach((p) => {
        if (!p.knocked && p.bubbleTimer > 0) p.bubbleTimer -= dt;
        else if (!p.knocked && Math.random() < dt * 0.06) {
          const v = PIN_VARIANTS[p.variant];
          p.bubble = v.bubbles[Math.floor(Math.random() * v.bubbles.length)];
          p.bubbleTimer = 1.6;
        }
      });
    }

    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      return;
    }

    const def = BALL_DEFS[selectedBallIdx];

    if (phase === "rolling" || phase === "settling") {
      // Ball integration
      if (ball.active) {
        // Apply curve spin force gradually down the oiled lane
        if (!ball.inGutter && ball.z > 0.14 && ball.z < 0.98) {
          const hookFactor = 0.25 + ball.z * 0.95;
          ball.vx += ball.spin * hookFactor * dt * 0.62;
        }

        // Friction
        const speed = Math.hypot(ball.vx, ball.vz);
        if (speed > 0.001) {
          const decel = ball.inGutter ? 0.14 : def.friction * 0.22;
          const nextSpd = Math.max(0, speed - decel * dt);
          const scale = nextSpd / speed;
          ball.vx *= scale;
          ball.vz *= scale;
        }

        ball.x += ball.vx * dt;
        ball.z += ball.vz * dt;
        ball.rot += (ball.vz * 16 + ball.spin * 14) * dt;

        // Check gutters
        const gutterEdge = 0.505;
        if (!ball.inGutter && Math.abs(ball.x) > gutterEdge && ball.z < 0.99) {
          ball.inGutter = true;
          ball.gutterSide = Math.sign(ball.x);
          ball.vx = 0;
          ball.spin = 0;
          ball.x = ball.gutterSide * (0.575);
          shakeMag = Math.max(shakeMag, 4);
          audio.playTone(130, 0.16, "triangle", 0.14, 70);
          const pt = worldToScreen(ball.x, ball.z);
          spawnFloatText(pt.x, pt.y - 26, "噗通! 洗沟", "#ff6b81");
        }

        if (ball.inGutter) {
          ball.x = ball.gutterSide * 0.575;
        }

        // Trail
        if (ball.z < DECK_Z + 0.08) {
          ball.trail.push({ x: ball.x, z: ball.z, a: 1 });
          if (ball.trail.length > 18) ball.trail.shift();
        }
        ball.trail.forEach((tr) => (tr.a -= dt * 2.2));
        ball.trail = ball.trail.filter((tr) => tr.a > 0);

        // Banana tear particles while rolling
        if (def.spinMode === "tear" && !ball.inGutter && Math.random() < dt * 24) {
          const pt = worldToScreen(ball.x, ball.z);
          particles.push({
            x: pt.x + (Math.random() - 0.5) * 28,
            y: pt.y - 6,
            vx: (Math.random() - 0.5) * 60,
            vy: -40 - Math.random() * 50,
            size: 4,
            color: "#60c3ff",
            life: 0.45,
            maxLife: 0.45,
            emoji: null,
          });
        }

        // Sound update
        audio.updateRoll(Math.min(1, ball.vz / 1.1), def.id, dt);

        // Ball -> Pin collisions
        if (!ball.inGutter && ball.z < DECK_Z + 0.12) {
          for (const pin of pins) {
            if (pin.opacity <= 0.05) continue;
            const dx = pin.x - ball.x;
            const dz = pin.z - ball.z;
            const dist = Math.hypot(dx, dz);
            const minDist = def.radius + pin.radius;
            if (dist < minDist && dist > 0.0001) {
              const nx = dx / dist;
              const nz = dz / dist;
              const overlap = minDist - dist;
              pin.x += nx * overlap * 0.85;
              pin.z += nz * overlap * 0.85;
              ball.x -= nx * overlap * 0.15;
              ball.z -= nz * overlap * 0.15;

              const rvx = pin.vx - ball.vx;
              const rvz = pin.vz - ball.vz;
              const velAlongNormal = rvx * nx + rvz * nz;
              if (velAlongNormal < 0) {
                const pinMass = 1.0;
                const e = Math.min(1.3, 0.72 * def.bounce);
                const j = (-(1 + e) * velAlongNormal) / (1 / pinMass + 1 / def.mass);

                // Extra chaos for OIIA spin cat!
                const spinKick = def.id === "oiia" ? ball.spin * 0.45 : ball.spin * 0.15;
                pin.vx += (j / pinMass) * nx + spinKick;
                pin.vz += (j / pinMass) * nz + (def.id === "chonky" ? 0.18 : 0.06);
                pin.vy = Math.max(pin.vy, 1.3 + Math.min(2.4, Math.abs(j) * 0.9));
                pin.angVel += (Math.random() - 0.5) * 18 + (nx >= 0 ? 10 : -10);

                // Ball deflection (less for chonky heavy cat!)
                const deflect = def.id === "chonky" ? 0.55 : 1.0;
                ball.vx -= (j / def.mass) * nx * deflect;
                ball.vz -= (j / def.mass) * nz * deflect;

                if (!pin.knocked) {
                  pin.knocked = true;
                  pin.standing = false;
                  pin.hitCount++;
                  ball.hitAnyPin = true;

                  const pt = worldToScreen(pin.x, pin.z, pin.y + 0.18);
                  spawnBurst(pt.x, pt.y, 10, ["#ffd447", "#fff", "#ff4fa3", "#2cf3ff"], ["⭐", "💢", "🐾"]);
                  if (pin.id === 0) {
                    hitstopTimer = 0.028;
                    shakeMag = Math.max(shakeMag, 12);
                    spawnFloatText(pt.x, pt.y - 24, def.id === "mushroom" ? "头槌!" : "BOOM!", "#ffd447");
                  } else {
                    shakeMag = Math.max(shakeMag, 6);
                  }
                  const now = performance.now();
                  if (now - ball.lastPinHitTime > 40) {
                    audio.playPinHit(Math.min(1, Math.abs(j) * 0.6), Math.random() < 0.55);
                    ball.lastPinHitTime = now;
                  }
                  updatePinCounter();
                }
              }
            }
          }
        }

        // Ball exited back pit or slowed down on lane
        if (ball.z > DECK_Z + 0.25 || (ball.vz < 0.06 && ball.z > 0.12)) {
          ball.active = false;
          audio.stopRoll();
          if (phase === "rolling") {
            phase = "settling";
            settleTimer = 0;
          }
        }
      }

      // Pin physics & fear reaction
      let anyMoving = false;
      for (const pin of pins) {
        if (pin.opacity <= 0.05) continue;
        if (pin.bubbleTimer > 0) pin.bubbleTimer -= dt;

        // Fear shiver as ball approaches
        if (!pin.knocked && ball.active && !ball.inGutter && ball.z > 0.25) {
          pin.fear = Math.min(1, (ball.z - 0.25) * 1.9);
        } else {
          pin.fear *= 0.85;
        }

        if (pin.knocked) {
          pin.x += pin.vx * dt;
          pin.z += pin.vz * dt;
          pin.y += pin.vy * dt;
          pin.vy -= 7.8 * dt;
          if (pin.y < 0) {
            pin.y = 0;
            if (Math.abs(pin.vy) > 0.55) {
              pin.vy = -pin.vy * 0.36;
              pin.vx *= 0.8;
              pin.vz *= 0.8;
            } else {
              pin.vy = 0;
              pin.vx *= Math.pow(0.08, dt);
              pin.vz *= Math.pow(0.08, dt);
            }
          }
          pin.rot += pin.angVel * dt;
          pin.angVel *= Math.pow(0.25, dt);
          pin.tilt = Math.min(Math.PI * 0.48, pin.tilt + dt * 5.2);

          if (Math.hypot(pin.vx, pin.vz) > 0.05 || pin.y > 0.02) anyMoving = true;

          // Fade out if knocked way off pit
          if (pin.z > DECK_Z + 0.32 || Math.abs(pin.x) > 0.88) {
            pin.opacity = Math.max(0, pin.opacity - dt * 1.8);
          }
        }
      }

      // Pin -> Pin domino collisions
      for (let i = 0; i < pins.length; i++) {
        const a = pins[i];
        if (a.opacity <= 0.05) continue;
        for (let j = i + 1; j < pins.length; j++) {
          const b = pins[j];
          if (b.opacity <= 0.05) continue;
          if (!a.knocked && !b.knocked) continue;
          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const dist = Math.hypot(dx, dz);
          const minDist = a.radius + b.radius + 0.008;
          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const nz = dz / dist;
            const overlap = minDist - dist;
            a.x -= nx * overlap * 0.5;
            a.z -= nz * overlap * 0.5;
            b.x += nx * overlap * 0.5;
            b.z += nz * overlap * 0.5;

            const rvx = b.vx - a.vx;
            const rvz = b.vz - a.vz;
            const vn = rvx * nx + rvz * nz;
            if (vn < 0) {
              const imp = -0.85 * vn;
              a.vx -= imp * nx;
              a.vz -= imp * nz;
              b.vx += imp * nx;
              b.vz += imp * nz;

              const hitSpeed = Math.abs(vn);
              if (hitSpeed > 0.22) {
                [a, b].forEach((p) => {
                  if (!p.knocked) {
                    p.knocked = true;
                    p.standing = false;
                    p.vy = Math.max(p.vy, 0.9 + Math.min(1.6, hitSpeed * 0.7));
                    p.angVel += (Math.random() - 0.5) * 16;
                    const pt = worldToScreen(p.x, p.z, 0.14);
                    spawnBurst(pt.x, pt.y, 7, ["#fff", "#ffd447", "#ff82c4"], ["🐾"]);
                    audio.playPinHit(Math.min(0.85, hitSpeed * 0.45), Math.random() < 0.35);
                    updatePinCounter();
                  }
                });
              }
            }
          }
        }
      }

      if (phase === "settling") {
        settleTimer += dt;
        if ((!anyMoving && settleTimer > 0.45) || settleTimer > 1.7) {
          phase = "between";
          finishRoll();
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 52 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  // ==================== RENDERING ====================
  function drawBackgroundAndLane() {
    // Alley ceiling backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 40);
    sky.addColorStop(0, "#0b0716");
    sky.addColorStop(0.7, "#1e1238");
    sky.addColorStop(1, "#351b4d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle neon alley ceiling lights
    stars.forEach((s) => {
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + s.p));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Pin deck dark recess
    const pFL = worldToScreen(-0.72, DECK_Z);
    const pFR = worldToScreen(0.72, DECK_Z);
    ctx.fillStyle = "#0b0715";
    ctx.beginPath();
    ctx.moveTo(pFL.x - 10, HORIZON_Y - 118);
    ctx.lineTo(pFR.x + 10, HORIZON_Y - 118);
    ctx.lineTo(pFR.x + 14, pFL.y + 4);
    ctx.lineTo(pFL.x - 14, pFL.y + 4);
    ctx.closePath();
    ctx.fill();

    // Neon arch over pin deck
    ctx.strokeStyle = laneFlashTimer > 0 ? laneFlashColor : "#ff4fa3";
    ctx.lineWidth = laneFlashTimer > 0 ? 5 : 3;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(pFL.x - 6, pFL.y);
    ctx.lineTo(pFL.x - 6, HORIZON_Y - 102);
    ctx.lineTo(pFR.x + 6, HORIZON_Y - 102);
    ctx.lineTo(pFR.x + 6, pFR.y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Decorative glowing sign inside deck
    ctx.save();
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 212, 71, 0.72)";
    ctx.fillText("★ 哈基米保龄球馆 · CAT MEME ALLEY ★", CANVAS_W * 0.5, HORIZON_Y - 82);
    ctx.restore();

    // Draw side gutters
    const nGL = worldToScreen(-(0.5 + GUTTER_RATIO), -0.06);
    const nL = worldToScreen(-0.5, -0.06);
    const nR = worldToScreen(0.5, -0.06);
    const nGR = worldToScreen(0.5 + GUTTER_RATIO, -0.06);

    const fGL = worldToScreen(-(0.5 + GUTTER_RATIO), DECK_Z);
    const fL = worldToScreen(-0.5, DECK_Z);
    const fR = worldToScreen(0.5, DECK_Z);
    const fGR = worldToScreen(0.5 + GUTTER_RATIO, DECK_Z);

    // Outer alley walls
    ctx.fillStyle = "#19112b";
    ctx.fillRect(0, HORIZON_Y, CANVAS_W, CANVAS_H - HORIZON_Y);

    // Left & right gutters
    const gutterGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_H);
    gutterGrad.addColorStop(0, "#100c1e");
    gutterGrad.addColorStop(1, "#211938");
    ctx.fillStyle = gutterGrad;
    // Left
    ctx.beginPath();
    ctx.moveTo(fGL.x, fGL.y);
    ctx.lineTo(fL.x, fL.y);
    ctx.lineTo(nL.x, CANVAS_H);
    ctx.lineTo(nGL.x - 45, CANVAS_H);
    ctx.closePath();
    ctx.fill();
    // Right
    ctx.beginPath();
    ctx.moveTo(fR.x, fR.y);
    ctx.lineTo(fGR.x, fGR.y);
    ctx.lineTo(nGR.x + 45, CANVAS_H);
    ctx.lineTo(nR.x, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    // Main wooden lane surface
    const woodGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_H);
    woodGrad.addColorStop(0, "#9c6334");
    woodGrad.addColorStop(0.25, "#c98b4d");
    woodGrad.addColorStop(0.65, "#e0aa69");
    woodGrad.addColorStop(1, "#be7e3e");
    ctx.fillStyle = woodGrad;
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y);
    ctx.lineTo(fR.x, fR.y);
    ctx.lineTo(nR.x + 34, CANVAS_H);
    ctx.lineTo(nL.x - 34, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    // Subtle wooden plank stripes
    const numPlanks = 14;
    for (let i = 1; i < numPlanks; i++) {
      const tx = -0.5 + i / numPlanks;
      const topP = worldToScreen(tx, DECK_Z);
      const botP = worldToScreen(tx, -0.06);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(92, 50, 16, 0.22)" : "rgba(255, 224, 178, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(topP.x, topP.y);
      ctx.lineTo(botP.x, CANVAS_H);
      ctx.stroke();
    }

    // Neon lane bumpers / rails
    const railColor = laneFlashTimer > 0 ? laneFlashColor : "#2cf3ff";
    ctx.strokeStyle = railColor;
    ctx.lineWidth = 4;
    ctx.shadowColor = railColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(fGL.x, fGL.y);
    ctx.lineTo(nGL.x - 45, CANVAS_H);
    ctx.moveTo(fGR.x, fGR.y);
    ctx.lineTo(nGR.x + 45, CANVAS_H);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Foul line
    const flL = worldToScreen(-0.5, 0.04);
    const flR = worldToScreen(0.5, 0.04);
    ctx.strokeStyle = "#3a1b12";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(flL.x, flL.y);
    ctx.lineTo(flR.x, flR.y);
    ctx.stroke();

    // Aim arrows on lane
    const arrowXs = [-0.32, -0.21, -0.105, 0, 0.105, 0.21, 0.32];
    arrowXs.forEach((ax, i) => {
      const zMid = 0.28 + (3 - Math.abs(3 - i)) * 0.025;
      const tip = worldToScreen(ax, zMid + 0.045);
      const bl = worldToScreen(ax - 0.018, zMid);
      const br = worldToScreen(ax + 0.018, zMid);
      ctx.fillStyle = i === 3 ? "rgba(255, 79, 163, 0.72)" : "rgba(62, 32, 12, 0.55)";
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.lineTo(bl.x, bl.y);
      ctx.lineTo(br.x, br.y);
      ctx.closePath();
      ctx.fill();
    });

    // Glossy reflection highlight down center lane
    const gloss = ctx.createLinearGradient(CANVAS_W * 0.36, 0, CANVAS_W * 0.64, 0);
    gloss.addColorStop(0, "rgba(255,255,255,0)");
    gloss.addColorStop(0.5, laneFlashTimer > 0 ? "rgba(255, 212, 71, 0.22)" : "rgba(255,255,255,0.12)");
    gloss.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.moveTo(fL.x, fL.y);
    ctx.lineTo(fR.x, fR.y);
    ctx.lineTo(nR.x, CANVAS_H);
    ctx.lineTo(nL.x, CANVAS_H);
    ctx.closePath();
    ctx.fill();
  }

  function drawAimPreview() {
    if (phase !== "aim") return;

    // Subtle standing guide line & side arrows around ball
    const bp = worldToScreen(ball.x, ball.z);
    if (!pointerDown) {
      ctx.save();
      ctx.fillStyle = "rgba(44, 243, 255, 0.75)";
      const bob = Math.sin(elapsed * 5) * 4;
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("◀", bp.x - 54 - bob, bp.y + 4);
      ctx.fillText("▶", bp.x + 54 + bob, bp.y + 4);
      ctx.restore();
      return;
    }

    if (!aimPreview.valid) return;
    const def = BALL_DEFS[selectedBallIdx];

    // Subtle elastic slingshot drag line for tactile pull-back feedback
    if (dragMode === "throw") {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 212, 71, 0.72)";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(bp.x, bp.y - 26);
      ctx.lineTo(dragCurr.x, Math.min(CANVAS_H - 6, dragCurr.y));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255, 79, 163, 0.85)";
      ctx.beginPath();
      ctx.arc(dragCurr.x, Math.min(CANVAS_H - 6, dragCurr.y), 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    let px = ball.x;
    let pz = ball.z;
    let pvx = aimPreview.vx;
    let pvz = aimPreview.vz;
    const pSpin = aimPreview.spin * def.spinFactor;

    ctx.save();
    const steps = 22;
    const stepDt = 0.042;
    for (let s = 1; s <= steps; s++) {
      if (pz > 0.14 && pz < 0.98) {
        const hookFactor = 0.25 + pz * 0.95;
        pvx += pSpin * hookFactor * stepDt * 0.62;
      }
      px += pvx * stepDt;
      pz += pvz * stepDt;
      if (pz > 0.96) break;
      const sp = worldToScreen(px, pz);
      const alpha = (1 - s / (steps + 3)) * 0.9;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = Math.abs(px) > 0.5 ? "#ff5b6e" : s === steps - 1 ? "#ffd447" : "#2cf3ff";
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(2.5, (1 - s / 26) * 7.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPin(pin) {
    if (pin.opacity <= 0.02) return;
    const sp = worldToScreen(pin.x, pin.z, pin.y);
    const ground = worldToScreen(pin.x, pin.z, 0);
    const h = 132 * sp.scale;
    const w = 96 * sp.scale;

    ctx.save();
    ctx.globalAlpha = pin.opacity;

    // Ground contact shadow
    ctx.fillStyle = "rgba(18, 8, 4, 0.42)";
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y + 2, 24 * ground.scale * Math.max(0.45, 1 - pin.y * 0.45), 7 * ground.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fear shake
    const fearShake = pin.knocked ? 0 : pin.fear * Math.sin(elapsed * 42 + pin.id * 3.1) * 3.2;
    const breathe = pin.knocked ? 1 : 1 + Math.sin(elapsed * 3.2 + pin.wobblePhase) * 0.025;

    ctx.translate(sp.x + fearShake, sp.y);
    if (pin.knocked) {
      ctx.rotate(pin.rot + pin.tilt * 0.8);
      ctx.translate(0, -h * 0.4);
    } else {
      ctx.scale(2 - breathe, breathe);
      ctx.translate(0, -h * 0.5);
    }

    const v = PIN_VARIANTS[pin.variant];
    const img = images[v.img];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    } else {
      // Fallback mushroom pin shape
      ctx.fillStyle = "#f8efe4";
      ctx.beginPath();
      ctx.ellipse(0, h * 0.12, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ea9c58";
      ctx.beginPath();
      ctx.arc(0, -h * 0.22, w * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.fillText("•ω•", -10, -h * 0.2);
    }
    ctx.restore();

    // Funny comic speech bubble above pin
    if (!pin.knocked && pin.bubble && pin.bubbleTimer > 0 && sp.scale > 0.42) {
      ctx.save();
      const bx = sp.x;
      const by = sp.y - h - 10 * sp.scale;
      ctx.font = `900 ${Math.max(10, Math.round(12 * sp.scale))}px "PingFang SC", system-ui, sans-serif`;
      const tw = ctx.measureText(pin.bubble).width + 12;
      const th = Math.max(18, 22 * sp.scale);
      ctx.globalAlpha = Math.min(1, pin.bubbleTimer * 2);
      ctx.fillStyle = "rgba(255, 250, 240, 0.94)";
      ctx.strokeStyle = "#1d1233";
      ctx.lineWidth = 2;
      roundRect(ctx, bx - tw / 2, by - th / 2, tw, th, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1e1233";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pin.bubble, bx, by + 1);
      ctx.restore();
    }
  }

  function drawBall() {
    if (ball.z > DECK_Z + 0.26) return;
    const def = BALL_DEFS[selectedBallIdx];

    // Draw trail
    ball.trail.forEach((tr, idx) => {
      const sp = worldToScreen(tr.x, tr.z);
      const r = 34 * sp.scale * (idx / Math.max(1, ball.trail.length)) * 0.72;
      ctx.save();
      ctx.globalAlpha = tr.a * 0.4;
      ctx.fillStyle = def.trailColor;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - r * 0.5, Math.max(2, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const sp = worldToScreen(ball.x, ball.z, ball.y);
    const radius = 38 * sp.scale * (def.id === "chonky" ? 1.12 : 1.0);

    // Contact shadow
    ctx.save();
    ctx.fillStyle = "rgba(18, 8, 4, 0.48)";
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y + 5 * sp.scale, radius * 0.88, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ball body
    ctx.save();
    ctx.translate(sp.x, sp.y - radius * 0.82);

    // OIIA aura ring when rolling fast
    if (def.spinMode === "spin" && ball.active) {
      ctx.strokeStyle = "rgba(44, 243, 255, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.18, radius * 0.55, Math.sin(elapsed * 20) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (def.spinMode === "wobble") {
      ctx.rotate(ball.rot * 0.85);
    } else if (def.spinMode === "spin") {
      ctx.rotate(ball.rot * 1.5);
    } else {
      ctx.rotate(ball.rot * 0.65);
    }

    const img = images[def.img];
    if (img && img.complete && img.naturalWidth > 0) {
      const sz = def.id === "mushroom" ? radius * 2.3 : radius * 2.15;
      ctx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz);
    } else {
      ctx.fillStyle = def.fallbackColor;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticlesAndTexts() {
    particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.emoji) {
        ctx.font = "20px serif";
        ctx.textAlign = "center";
        ctx.fillText(pt.emoji, pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    floatTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#160a24";
      ctx.lineWidth = 5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function render() {
    ctx.save();
    if (shakeMag > 0.2) {
      const sx = (Math.random() - 0.5) * shakeMag;
      const sy = (Math.random() - 0.5) * shakeMag;
      ctx.translate(sx, sy);
    }

    drawBackgroundAndLane();
    drawAimPreview();

    // Depth-sort pins + ball by z (farthest drawn first)
    const renderList = pins.map((p) => ({ type: "pin", z: p.z, p }));
    renderList.push({ type: "ball", z: ball.z });
    renderList.sort((a, b) => b.z - a.z);

    renderList.forEach((item) => {
      if (item.type === "pin") drawPin(item.p);
      else drawBall();
    });

    drawParticlesAndTexts();
    ctx.restore();
  }

  // ==================== LOOP ====================
  let lastTs = performance.now();
  function tick(ts) {
    const dt = Math.min(0.04, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    updatePhysics(dt);
    render();
    requestAnimationFrame(tick);
  }

  // ==================== INPUT HANDLING ====================
  function computeAimFromDrag() {
    const dx = dragCurr.x - dragStart.x;
    const dy = dragCurr.y - dragStart.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) {
      aimPreview.valid = false;
      throwHudEl.classList.add("hidden");
      return;
    }

    // Support both slingshot (drag down) and swipe-forward (drag up)
    let dirX, dirY;
    if (dy >= 0) {
      // Slingshot pulled backward
      dirX = -dx;
      dirY = dy;
    } else {
      // Swiped upward toward pins
      dirX = dx;
      dirY = -dy;
    }

    if (dirY < 10) {
      aimPreview.valid = false;
      throwHudEl.classList.add("hidden");
      return;
    }

    const power = Math.min(1, Math.max(0.28, dist / 185));
    const speed = 0.62 + power * 0.72;
    const angle = Math.max(-0.56, Math.min(0.56, Math.atan2(dirX, dirY)));

    // Gentle intuitive spin based on horizontal swipe offset
    const spin = Math.max(-0.48, Math.min(0.48, (dx / 170) * (dy >= 0 ? -0.45 : 0.45)));

    aimPreview = {
      valid: true,
      power,
      vx: Math.sin(angle) * speed * 0.78,
      vz: Math.cos(angle) * speed,
      spin,
    };

    // Update mini gauge HUD
    throwHudEl.classList.remove("hidden");
    const pct = Math.round(power * 100);
    powerFillEl.style.width = `${pct}%`;
    powerValEl.textContent = `${pct}%`;
    const spinPct = Math.round(Math.abs(spin) / 0.48 * 50);
    spinFillEl.style.left = spin >= 0 ? "50%" : `${50 - spinPct}%`;
    spinFillEl.style.width = `${spinPct}%`;
    spinValEl.textContent = spin === 0 ? "0" : spin > 0 ? `右${spinPct}` : `左${spinPct}`;
  }

  function onPointerDown(ev) {
    if (phase !== "aim") return;
    audio.ensure();
    const pos = getCanvasCoords(ev);
    const bp = worldToScreen(ball.x, ball.z);
    const distBall = Math.hypot(pos.x - bp.x, pos.y - (bp.y - 26));

    pointerDown = true;
    dragStart = pos;
    dragCurr = pos;

    if (distBall <= 135 || pos.y < bp.y - 40) {
      dragMode = "throw";
      computeAimFromDrag();
    } else {
      dragMode = "position";
      // Move ball horizontally right away
      const laneX = (pos.x - CANVAS_W * 0.5) / LANE_NEAR_HALF_W;
      ball.x = Math.max(-0.42, Math.min(0.42, laneX));
    }
    ev.preventDefault();
  }

  function onPointerMove(ev) {
    if (!pointerDown || phase !== "aim") return;
    dragCurr = getCanvasCoords(ev);
    if (dragMode === "position") {
      const laneX = (dragCurr.x - CANVAS_W * 0.5) / LANE_NEAR_HALF_W;
      ball.x = Math.max(-0.42, Math.min(0.42, laneX));
    } else if (dragMode === "throw") {
      computeAimFromDrag();
    }
    ev.preventDefault();
  }

  function onPointerUp() {
    if (!pointerDown) return;
    pointerDown = false;
    if (dragMode === "throw" && aimPreview.valid && phase === "aim") {
      launchBall(aimPreview.vx, aimPreview.vz, aimPreview.spin);
    } else {
      throwHudEl.classList.add("hidden");
      aimPreview.valid = false;
    }
    dragMode = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft" || ev.key.toLowerCase() === "a") keys.left = true;
    if (ev.key === "ArrowRight" || ev.key.toLowerCase() === "d") keys.right = true;
    if (["1", "2", "3", "4"].includes(ev.key) && phase === "aim") {
      selectBall(Number(ev.key) - 1);
    }
    if (ev.key.toLowerCase() === "r") startNewGame(mode);
    if (ev.key.toLowerCase() === "m") toggleMute();
    if (ev.code === "Space" && phase === "aim") {
      // Quick power throw shortcut for testing / keyboard play
      ev.preventDefault();
      launchBall(0, 1.12, 0);
    }
  });

  window.addEventListener("keyup", (ev) => {
    if (ev.key === "ArrowLeft" || ev.key.toLowerCase() === "a") keys.left = false;
    if (ev.key === "ArrowRight" || ev.key.toLowerCase() === "d") keys.right = false;
  });

  function toggleMute() {
    audio.setMuted(!audio.muted);
    btnMute.textContent = audio.muted ? "🔇" : "🔊";
  }

  btnMute.addEventListener("click", toggleMute);
  btnRestart.addEventListener("click", () => startNewGame(mode));
  btnPlayAgain.addEventListener("click", () => startNewGame(mode));
  btnMode1p.addEventListener("click", () => startNewGame(1));
  btnMode2p.addEventListener("click", () => startNewGame(2));

  // ==================== BOOT ====================
  startNewGame(1);
  requestAnimationFrame(tick);
})();
