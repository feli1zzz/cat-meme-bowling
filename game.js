(() => {
  "use strict";

  // ==================== CONFIG & CONSTANTS ====================
  let CANVAS_W = 960;
  let CANVAS_H = 620;

  // Dynamic perspective lane mapping — always fills 100% of container!
  let HORIZON_Y = 152;        // z = 1.08
  let FOUL_Y = 508;           // z = 0.0
  let LANE_NEAR_HALF_W = 422;
  let LANE_FAR_HALF_W = 264;
  let VIEW_SCALE = 1.0;
  const GUTTER_RATIO = 0.125; // gutter width relative to lane half-width on each side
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
      ultName: "🌪️ 鬼畜旋风场",
      ultShort: "旋风吸瓶",
      ultDesc: "滚到瓶阵前吸附周围猫猫并旋风爆飞！",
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
      ultName: "👑 霸道三倍裂变",
      ultShort: "三球破甲",
      ultDesc: "中路裂变 3 颗重磅橘球，双倍破甲碾压！",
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
      ultName: "🌊 泪崩洪水冲锋",
      ultShort: "全道浪潮",
      ultDesc: "全宽眼泪海浪无视风力，推倒并削弱护甲！",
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
      ultName: "💥 陨石轰炸",
      ultShort: "天降核爆",
      ultDesc: "跃空重砸球阵中心，造成巨额范围破甲爆震！",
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
    { x: 0, z: 0.74, v: 0 },
    { x: -0.115, z: 0.80, v: 1 },
    { x: 0.115, z: 0.80, v: 3 },
    { x: -0.23, z: 0.86, v: 2 },
    { x: 0, z: 0.86, v: 0 },
    { x: 0.23, z: 0.86, v: 1 },
    { x: -0.345, z: 0.92, v: 3 },
    { x: -0.115, z: 0.92, v: 2 },
    { x: 0.115, z: 0.92, v: 0 },
    { x: 0.345, z: 0.92, v: 2 },
  ];

  // 12 Creative & Hilarious Cat Meme Stages!
  const STAGES = [
    {
      id: 1,
      name: "杏鲍菇入门",
      shots: 2,
      wind: 0,
      startEnergy: 50,
      tip: "评论区 2406 人推荐：先练弧线，顺便攒满 Q 必杀！",
      bumpers: [],
      boxes: [],
      boosts: [],
      pins: PIN_SETUP.map((s) => ({ ...s, hp: 1 })),
    },
    {
      id: 2,
      name: "护法档板阵",
      shots: 3,
      wind: 0,
      startEnergy: 60,
      tip: "直球撞桩反弹！拐个优雅的弧线绕后偷袭！",
      bumpers: [
        { x: -0.18, z: 0.56, r: 0.055 },
        { x: 0.18, z: 0.56, r: 0.055 },
      ],
      boxes: [],
      boosts: [],
      pins: PIN_SETUP.map((s) => ({ ...s, hp: 1 })),
    },
    {
      id: 3,
      name: "科目三漂移",
      shots: 3,
      wind: 0,
      startEnergy: 65,
      tip: "猫猫在跳科目三？抓准节奏砸过去！",
      bumpers: [],
      boxes: [],
      boosts: [],
      pins: [
        { x: 0, z: 0.72, v: 1, hp: 1, moveAmp: 0.22, moveSpeed: 1.9, phase: 0 },
        { x: -0.16, z: 0.80, v: 2, hp: 1, moveAmp: 0.12, moveSpeed: 1.45, phase: 1.2 },
        { x: 0.16, z: 0.80, v: 3, hp: 1, moveAmp: 0.12, moveSpeed: 1.45, phase: 1.2 },
        { x: -0.30, z: 0.88, v: 0, hp: 1, moveAmp: 0.08, moveSpeed: 1.15, phase: 2.4 },
        { x: -0.10, z: 0.88, v: 1, hp: 1, moveAmp: 0.08, moveSpeed: 1.15, phase: 2.4 },
        { x: 0.10, z: 0.88, v: 2, hp: 1, moveAmp: 0.08, moveSpeed: 1.15, phase: 2.4 },
        { x: 0.30, z: 0.88, v: 0, hp: 1, moveAmp: 0.08, moveSpeed: 1.15, phase: 2.4 },
        { x: -0.22, z: 0.94, v: 3, hp: 1 },
        { x: 0, z: 0.94, v: 0, hp: 1 },
        { x: 0.22, z: 0.94, v: 3, hp: 1 },
      ],
    },
    {
      id: 4,
      name: "铁头护甲猫",
      shots: 3,
      wind: 0,
      startEnergy: 75,
      tip: "刚偷吃完罐头头变铁了！用墨镜胖橘或必杀破盾！",
      bumpers: [{ x: 0, z: 0.50, r: 0.05 }],
      boxes: [],
      boosts: [],
      pins: [
        { x: 0, z: 0.74, v: 3, hp: 2 },
        { x: -0.15, z: 0.80, v: 0, hp: 2 },
        { x: 0.15, z: 0.80, v: 0, hp: 2 },
        { x: -0.28, z: 0.87, v: 1, hp: 1 },
        { x: -0.09, z: 0.87, v: 2, hp: 2 },
        { x: 0.09, z: 0.87, v: 2, hp: 2 },
        { x: 0.28, z: 0.87, v: 1, hp: 1 },
        { x: -0.34, z: 0.93, v: 3, hp: 1 },
        { x: 0, z: 0.93, v: 0, hp: 2 },
        { x: 0.34, z: 0.93, v: 3, hp: 1 },
      ],
    },
    {
      id: 5,
      name: "午夜猫薄荷",
      shots: 3,
      wind: 0,
      startEnergy: 70,
      tip: "凌晨三点吸了猫薄荷！滚上绿带触发跑酷加速！",
      bumpers: [{ x: -0.24, z: 0.58, r: 0.05 }],
      boxes: [],
      boosts: [{ x: 0.12, z: 0.44, w: 0.24, h: 0.14 }],
      pins: [
        { x: 0.05, z: 0.74, v: 2, hp: 2 },
        { x: -0.14, z: 0.81, v: 0, hp: 2 },
        { x: 0.18, z: 0.81, v: 1, hp: 2 },
        { x: -0.32, z: 0.88, v: 3, hp: 1 },
        { x: -0.08, z: 0.88, v: 2, hp: 1 },
        { x: 0.12, z: 0.88, v: 0, hp: 1 },
        { x: 0.34, z: 0.88, v: 2, hp: 1 },
        { x: -0.20, z: 0.94, v: 1, hp: 2 },
        { x: 0.22, z: 0.94, v: 3, hp: 2 },
      ],
    },
    {
      id: 6,
      name: "快递纸箱阵",
      shots: 3,
      wind: 0,
      startEnergy: 75,
      tip: "买一箱猫粮送十只哈基米！撞爆抖动纸箱涨能量！",
      bumpers: [],
      boxes: [
        { x: -0.19, z: 0.54, r: 0.068 },
        { x: 0.19, z: 0.54, r: 0.068 },
      ],
      boosts: [],
      pins: [
        { x: 0, z: 0.74, v: 1, hp: 2 },
        { x: -0.22, z: 0.81, v: 2, hp: 1 },
        { x: 0, z: 0.81, v: 0, hp: 1 },
        { x: 0.22, z: 0.81, v: 2, hp: 1 },
        { x: -0.34, z: 0.89, v: 3, hp: 2 },
        { x: -0.12, z: 0.89, v: 0, hp: 1 },
        { x: 0.12, z: 0.89, v: 0, hp: 1 },
        { x: 0.34, z: 0.89, v: 3, hp: 2 },
      ],
    },
    {
      id: 7,
      name: "绝望大分瓶",
      shots: 4,
      wind: 0,
      startEnergy: 80,
      tip: "地狱级左右大分瓶！试试香蕉猫弹射或必杀清场！",
      bumpers: [{ x: 0, z: 0.58, r: 0.056 }],
      boxes: [{ x: 0, z: 0.74, r: 0.065 }],
      boosts: [{ x: -0.26, z: 0.42, w: 0.22, h: 0.13 }],
      pins: [
        { x: -0.36, z: 0.78, v: 2, hp: 2 },
        { x: -0.26, z: 0.88, v: 1, hp: 1 },
        { x: -0.38, z: 0.94, v: 3, hp: 1 },
        { x: 0.36, z: 0.78, v: 2, hp: 2 },
        { x: 0.26, z: 0.88, v: 1, hp: 1 },
        { x: 0.38, z: 0.94, v: 3, hp: 1 },
      ],
    },
    {
      id: 8,
      name: "空调外机风",
      shots: 4,
      wind: 0.40,
      startEnergy: 80,
      tip: "16 级横风狂吹！逆风瞄左或放香蕉海浪无视风力！",
      bumpers: [
        { x: -0.20, z: 0.44, r: 0.052 },
        { x: 0.16, z: 0.60, r: 0.052 },
      ],
      boxes: [],
      boosts: [],
      pins: [
        { x: 0, z: 0.74, v: 2, hp: 2 },
        { x: -0.16, z: 0.80, v: 3, hp: 2 },
        { x: 0.16, z: 0.80, v: 1, hp: 1 },
        { x: -0.28, z: 0.87, v: 0, hp: 1, moveAmp: 0.09, moveSpeed: 1.6, phase: 0 },
        { x: 0, z: 0.87, v: 0, hp: 2, moveAmp: 0.09, moveSpeed: 1.6, phase: 0 },
        { x: 0.28, z: 0.87, v: 2, hp: 1, moveAmp: 0.09, moveSpeed: 1.6, phase: 0 },
        { x: -0.32, z: 0.93, v: 1, hp: 1 },
        { x: -0.11, z: 0.93, v: 3, hp: 2 },
        { x: 0.11, z: 0.93, v: 3, hp: 2 },
        { x: 0.32, z: 0.93, v: 1, hp: 1 },
      ],
    },
    {
      id: 9,
      name: "黄瓜惊吓阵",
      shots: 4,
      wind: 0,
      startEnergy: 85,
      tip: "猫猫看见黄瓜会集体吓飞跳起！撞黄瓜有奇效！",
      bumpers: [
        { x: -0.22, z: 0.56, r: 0.054, kind: "cucumber" },
        { x: 0.22, z: 0.56, r: 0.054, kind: "cucumber" },
      ],
      boxes: [{ x: 0, z: 0.44, r: 0.062 }],
      boosts: [],
      pins: [
        { x: 0, z: 0.74, v: 2, hp: 2 },
        { x: -0.18, z: 0.81, v: 2, hp: 1, moveAmp: 0.1, moveSpeed: 1.7, phase: 0 },
        { x: 0.18, z: 0.81, v: 2, hp: 1, moveAmp: 0.1, moveSpeed: 1.7, phase: Math.PI },
        { x: -0.32, z: 0.89, v: 1, hp: 2 },
        { x: 0, z: 0.89, v: 3, hp: 2 },
        { x: 0.32, z: 0.89, v: 1, hp: 2 },
        { x: -0.16, z: 0.94, v: 0, hp: 1 },
        { x: 0.16, z: 0.94, v: 0, hp: 1 },
      ],
    },
    {
      id: 10,
      name: "旋转吧OIIA",
      shots: 4,
      wind: -0.24,
      startEnergy: 90,
      tip: "整个球道都在 O-I-I-A，谁先晕算谁输！",
      bumpers: [
        { x: -0.24, z: 0.50, r: 0.05, moveAmp: 0.12, moveSpeed: 1.8, phase: 0 },
        { x: 0.24, z: 0.50, r: 0.05, moveAmp: 0.12, moveSpeed: 1.8, phase: Math.PI },
      ],
      boxes: [],
      boosts: [{ x: 0, z: 0.36, w: 0.26, h: 0.12 }],
      pins: [
        { x: 0, z: 0.73, v: 1, hp: 2, moveAmp: 0.18, moveSpeed: 2.1, phase: 0 },
        { x: -0.18, z: 0.81, v: 0, hp: 2, moveAmp: 0.14, moveSpeed: 1.7, phase: 1.5 },
        { x: 0.18, z: 0.81, v: 0, hp: 2, moveAmp: 0.14, moveSpeed: 1.7, phase: 1.5 },
        { x: -0.32, z: 0.90, v: 3, hp: 1, moveAmp: 0.08, moveSpeed: 1.5, phase: 3.0 },
        { x: 0, z: 0.90, v: 2, hp: 2, moveAmp: 0.08, moveSpeed: 1.5, phase: 3.0 },
        { x: 0.32, z: 0.90, v: 3, hp: 1, moveAmp: 0.08, moveSpeed: 1.5, phase: 3.0 },
      ],
    },
    {
      id: 11,
      name: "橘座压球道",
      shots: 4,
      wind: 0.28,
      startEnergy: 95,
      tip: "十只橘猫九只胖，还有一只 3 HP 小队长压塌球道！",
      bumpers: [{ x: 0.2, z: 0.52, r: 0.052, kind: "cucumber" }],
      boxes: [{ x: -0.22, z: 0.50, r: 0.068 }],
      boosts: [{ x: 0, z: 0.38, w: 0.26, h: 0.13 }],
      pins: [
        { x: 0, z: 0.76, v: 0, hp: 3 },
        { x: -0.22, z: 0.80, v: 0, hp: 2 },
        { x: 0.22, z: 0.80, v: 0, hp: 2 },
        { x: -0.34, z: 0.89, v: 3, hp: 2 },
        { x: -0.11, z: 0.91, v: 1, hp: 2 },
        { x: 0.11, z: 0.91, v: 1, hp: 2 },
        { x: 0.34, z: 0.89, v: 3, hp: 2 },
      ],
    },
    {
      id: 12,
      name: "杏鲍菇魔王",
      shots: 5,
      wind: -0.32,
      startEnergy: 100,
      tip: "终极 BOSS 战！5 HP 魔王猫，满能量开局给我轰！",
      bumpers: [
        { x: -0.26, z: 0.56, r: 0.052, moveAmp: 0.11, moveSpeed: 1.5, phase: 0 },
        { x: 0.26, z: 0.56, r: 0.052, moveAmp: 0.11, moveSpeed: 1.5, phase: Math.PI },
      ],
      boxes: [{ x: 0, z: 0.44, r: 0.062 }],
      boosts: [{ x: 0.0, z: 0.28, w: 0.24, h: 0.11 }],
      pins: [
        { x: 0, z: 0.82, v: 0, hp: 5, isBoss: true },
        { x: -0.25, z: 0.78, v: 2, hp: 2 },
        { x: 0.25, z: 0.78, v: 2, hp: 2 },
        { x: -0.36, z: 0.89, v: 3, hp: 2 },
        { x: -0.19, z: 0.92, v: 1, hp: 2 },
        { x: 0.19, z: 0.92, v: 1, hp: 2 },
        { x: 0.36, z: 0.89, v: 3, hp: 2 },
      ],
    },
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
  const stageBarEl = document.getElementById("stage-bar");
  const stagePillsEl = document.getElementById("stage-pills");
  const stageShotsPillEl = document.getElementById("stage-shots-pill");
  const stageWindPillEl = document.getElementById("stage-wind-pill");
  const ultBtnEl = document.getElementById("btn-ultimate");
  const ultFillEl = document.getElementById("ult-fill");
  const ultLabelEl = document.getElementById("ult-label");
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
  const modalBadgeEl = document.getElementById("modal-badge");
  const modalTitleEl = document.getElementById("gameover-title");
  const modalSummaryEl = document.getElementById("gameover-summary");
  const modalStatsEl = document.getElementById("gameover-stats");
  const btnModeStage = document.getElementById("btn-mode-stage");
  const btnMode1p = document.getElementById("btn-mode-1p");
  const btnMode2p = document.getElementById("btn-mode-2p");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnModalSecondary = document.getElementById("btn-modal-secondary");
  const posSliderEl = document.getElementById("pos-slider");
  const btnMoveLeft = document.getElementById("btn-move-left");
  const btnMoveRight = document.getElementById("btn-move-right");

  const isTouchDevice = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 760;
  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch {}
    }
  }
  function syncPosSlider() {
    if (posSliderEl) posSliderEl.value = String(Math.round(ball.x * 100));
  }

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
  let mode = "stage"; // "stage" | 1 | 2
  let currentStageIdx = 0;
  let stageShotsLeft = 2;
  let stageShotsUsed = 0;
  let stageStars = {};
  try {
    stageStars = JSON.parse(localStorage.getItem("cat_meme_bowling_stars_v1") || "{}") || {};
  } catch {
    stageStars = {};
  }
  let currentWind = 0;
  let bumpers = [];
  let boxes = [];
  let boosts = [];
  let pawPrints = [];
  let speedLineTimer = 0;
  let extraBalls = [];
  let shockwaves = [];
  let waveEffect = null;

  // Ultimate skill state
  let ultEnergy = 50;
  let ultArmed = false;
  let activeUlt = null; // { id, fired }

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

  // Init background ceiling lights / sparkles (normalized coords so they always fill full width)
  for (let i = 0; i < 36; i++) {
    stars.push({
      nx: Math.random(),
      ny: Math.random(),
      r: Math.random() * 1.8 + 0.8,
      p: Math.random() * Math.PI * 2,
      c: i % 3 === 0 ? "#2cf3ff" : i % 3 === 1 ? "#ff4fa3" : "#ffd447",
    });
  }

  function resizeCanvas() {
    const container = canvas.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    CANVAS_W = w;
    CANVAS_H = h;
    HORIZON_Y = Math.round(h * 0.25);
    FOUL_Y = Math.round(h * 0.81);
    LANE_NEAR_HALF_W = w * 0.445;
    LANE_FAR_HALF_W = Math.min(w * 0.35, Math.max(w * 0.24, h * 0.48));
    VIEW_SCALE = Math.min(1.22, Math.max(0.62, Math.min(w / 820, h / 500)));
    if (laneHintEl) {
      laneHintEl.innerHTML = isTouchDevice()
        ? '<span>单指按住拖拉蓄力松手发射</span><span class="dot">•</span><span>下方滑块调站位</span>'
        : '<span>← / → 调站位</span><span class="dot">•</span><span>拖住球向后拉并松手发射</span><span class="dot">•</span><span>左右偏拉打出弧线</span>';
    }
  }

  if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
    new ResizeObserver(() => resizeCanvas()).observe(canvas.parentElement);
  }
  window.addEventListener("resize", resizeCanvas);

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
  function createPins(defs = PIN_SETUP) {
    return defs.map((s, idx) => ({
      id: idx,
      homeX: s.x,
      homeZ: s.z,
      x: s.x,
      z: s.z,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      radius: s.isBoss ? 0.088 : 0.044,
      variant: s.v,
      hp: s.hp || 1,
      maxHp: s.hp || 1,
      isBoss: !!s.isBoss,
      moveAmp: s.moveAmp || 0,
      moveSpeed: s.moveSpeed || 0,
      movePhase: s.phase || 0,
      hitFlash: 0,
      standing: true,
      knocked: false,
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

  function createBumpers(defs = []) {
    return defs.map((b) => ({
      homeX: b.x,
      x: b.x,
      z: b.z,
      r: b.r || 0.052,
      kind: b.kind || "cone",
      moveAmp: b.moveAmp || 0,
      moveSpeed: b.moveSpeed || 0,
      movePhase: b.phase || 0,
      bounceAnim: 0,
    }));
  }

  function createBoxes(defs = []) {
    return defs.map((b) => ({
      x: b.x,
      z: b.z,
      r: b.r || 0.066,
      open: false,
      shakePhase: Math.random() * Math.PI * 2,
    }));
  }

  function createBoosts(defs = []) {
    return defs.map((b) => ({
      x: b.x,
      z: b.z,
      w: b.w || 0.24,
      h: b.h || 0.13,
      triggered: false,
    }));
  }

  function addUltEnergy(amount) {
    const prev = ultEnergy;
    ultEnergy = Math.min(100, ultEnergy + amount);
    if (prev < 100 && ultEnergy >= 100) {
      audio.playUiTick();
      spawnFloatText(CANVAS_W * 0.5, 118, "⚡ 必杀技就绪！(按 Q)", "#ffd447");
    }
    updateUltHud();
  }

  function updateUltHud() {
    if (!ultBtnEl) return;
    const def = BALL_DEFS[selectedBallIdx];
    const pct = Math.round(ultEnergy);
    ultFillEl.style.width = `${pct}%`;
    ultBtnEl.classList.toggle("ready", ultEnergy >= 100 && !ultArmed);
    ultBtnEl.classList.toggle("armed", ultArmed);
    if (ultArmed) {
      ultLabelEl.textContent = `已就绪: ${def.ultShort}!`;
    } else if (ultEnergy >= 100) {
      ultLabelEl.textContent = `⚡ ${def.ultShort} (Q)`;
    } else {
      ultLabelEl.textContent = `⚡ 能量 ${pct}%`;
    }
  }

  function toggleArmUltimate() {
    if (phase !== "aim") return;
    if (ultEnergy < 100 && !ultArmed) {
      audio.playTone(180, 0.09, "square", 0.06, 120);
      spawnFloatText(CANVAS_W * 0.5, 420, `能量不足 (${Math.round(ultEnergy)}%)`, "#ff82c4");
      return;
    }
    ultArmed = !ultArmed;
    const def = BALL_DEFS[selectedBallIdx];
    if (ultArmed) {
      audio.playUltimateActivate();
      audio.playPurr();
      shakeMag = Math.max(shakeMag, 6);
      setCrtState("strike", `必杀技已装填：${def.ultName}`, `${def.ultDesc} 立刻投球释放！`, def.img, "ULTIMATE ARMED!");
    } else {
      audio.playUiTick();
      setCrtState("idle", "已取消装填", "保留能量，下次随时按 Q 释放！", def.img, "ENERGY SAVED");
    }
    updateUltHud();
  }

  function renderStageBar() {
    if (mode !== "stage") return;
    stagePillsEl.innerHTML = "";
    STAGES.forEach((st, idx) => {
      const btn = document.createElement("button");
      const stars = stageStars[st.id] || 0;
      btn.type = "button";
      btn.className = "stage-pill" + (idx === currentStageIdx ? " active" : "") + (stars > 0 ? " cleared" : "");
      btn.innerHTML = `<span>${st.id}.${st.name}</span>${stars > 0 ? `<span class="st-stars">${"★".repeat(stars)}</span>` : ""}`;
      btn.addEventListener("click", () => {
        if (phase === "rolling" || phase === "settling") return;
        startStage(idx);
      });
      stagePillsEl.appendChild(btn);
      if (idx === currentStageIdx && btn.scrollIntoView) {
        setTimeout(() => btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }), 0);
      }
    });
    stageShotsPillEl.textContent = `剩余 ${stageShotsLeft} 球`;
    if (Math.abs(currentWind) > 0.01) {
      stageWindPillEl.classList.remove("hidden");
      stageWindPillEl.textContent = `风力 ${currentWind > 0 ? "→→" : "←←"} ${Math.round(Math.abs(currentWind) * 100)}`;
    } else {
      stageWindPillEl.classList.add("hidden");
    }
  }

  function damagePin(pin, dmg, knockVx, knockVz, knockVy, sourceTag = "") {
    if (pin.knocked) return false;
    pin.hp -= dmg;
    pin.hitFlash = 0.22;
    pin.hitCount++;
    ball.hitAnyPin = true;

    const pt = worldToScreen(pin.x, pin.z, pin.y + (pin.isBoss ? 0.28 : 0.16));
    if (pin.hp > 0) {
      audio.playArmorClink();
      if (pin.isBoss) {
        audio.playMeowVariant("angry");
      }
      addUltEnergy(12);
      shakeMag = Math.max(shakeMag, pin.isBoss ? 9 : 6);
      pin.bubble = pin.isBoss ? `HP ${pin.hp}/${pin.maxHp}` : "挡住了!";
      pin.bubbleTimer = 1.2;
      spawnBurst(pt.x, pt.y, 10, ["#ffd447", "#fff", "#ff9933"], ["🛡️", "✨"]);
      spawnFloatText(pt.x, pt.y - 26, pin.isBoss ? `-${dmg} HP (${pin.hp})` : "破盾!", "#ffd447");
      return false;
    }

    pin.hp = 0;
    pin.knocked = true;
    pin.standing = false;
    pin.vx = knockVx;
    pin.vz = knockVz;
    pin.vy = Math.max(pin.vy, knockVy);
    pin.angVel += (Math.random() - 0.5) * 18 + (knockVx >= 0 ? 10 : -10);

    addUltEnergy(pin.isBoss ? 36 : 16);
    spawnBurst(
      pt.x,
      pt.y,
      pin.isBoss ? 36 : 10,
      pin.isBoss ? ["#ffd447", "#ff4fa3", "#2cf3ff", "#7bff6b", "#fff"] : ["#ffd447", "#fff", "#ff4fa3", "#2cf3ff"],
      pin.isBoss ? ["👑", "💥", "👍", "🐱"] : ["⭐", "💢", "🐾"]
    );
    if (pin.isBoss) {
      hitstopTimer = 0.06;
      shakeMag = Math.max(shakeMag, 20);
      shockwaves.push({ x: pin.x, z: pin.z, r: 0.05, maxR: 0.58, life: 0.55, maxLife: 0.55, color: "#ffd447" });
      spawnFloatText(pt.x, pt.y - 36, "魔王击破！", "#ffd447");
      audio.playPinHit(1.0, true);
    } else if (sourceTag) {
      spawnFloatText(pt.x, pt.y - 22, sourceTag, "#2cf3ff");
    }
    updatePinCounter();
    return true;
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
    syncPosSlider();
  }

  function countStandingPins() {
    return pins.filter((p) => !p.knocked).length;
  }

  function updatePinCounter() {
    const alive = countStandingPins();
    const total = pins.length || 10;
    pinCountPill.textContent = `球瓶 ${alive}/${total}`;
  }

  // ==================== PROJECTION ====================
  function worldToScreen(x, z, y = 0) {
    const tRaw = (DECK_Z - z) / DECK_Z; // 1 at foul line, 0 at back deck
    const p = 1.18;
    const perspective = Math.pow(Math.max(0.02, Math.min(1.25, tRaw)), p);
    const syBase = HORIZON_Y + (FOUL_Y - HORIZON_Y) * perspective;
    const halfW = LANE_FAR_HALF_W + (LANE_NEAR_HALF_W - LANE_FAR_HALF_W) * perspective;
    const sx = CANVAS_W * 0.5 + x * halfW;
    const scale = (0.54 + 0.46 * perspective) * VIEW_SCALE;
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
    audio.playBallMemeSound(def.id);
    // Cute pop feedback on the ball on lane
    if (phase === "aim") {
      const bp = worldToScreen(ball.x, ball.z, 0.14);
      spawnBurst(bp.x, bp.y, 6, [def.trailColor, "#ffd447", "#fff"], ["🎵"]);
    }
    renderBallDock();
    updateUltHud();
    if (ultArmed) {
      setCrtState("strike", `已切换必杀：${def.ultName}`, def.ultDesc, def.img, "ULTIMATE ARMED!");
    } else {
      setCrtState("idle", `已切换：${def.name}`, `${def.ultName} · ${def.quote}`, def.img, `LANE 01 · ${def.trait}`);
    }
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
  function startStage(stageIdx) {
    mode = "stage";
    currentStageIdx = Math.max(0, Math.min(STAGES.length - 1, stageIdx));
    const st = STAGES[currentStageIdx];
    btnModeStage.classList.add("active");
    btnMode1p.classList.remove("active");
    btnMode2p.classList.remove("active");
    stageBarEl.classList.remove("hidden");
    scoreboardEl.classList.add("hidden");

    stageShotsLeft = st.shots;
    stageShotsUsed = 0;
    currentWind = st.wind || 0;
    bumpers = createBumpers(st.bumpers || []);
    boxes = createBoxes(st.boxes || []);
    boosts = createBoosts(st.boosts || []);
    pawPrints = [];
    speedLineTimer = 0;
    pins = createPins(st.pins);
    extraBalls = [];
    shockwaves = [];
    waveEffect = null;
    activeUlt = null;
    ultArmed = false;
    ultEnergy = st.startEnergy ?? 50;

    resetBallPosition(false);
    particles = [];
    floatTexts = [];
    phase = "aim";
    modalEl.classList.add("hidden");
    dramaBannerEl.classList.add("hidden");
    laneHintEl.style.opacity = "1";
    renderStageBar();
    renderBallDock();
    updateUltHud();
    updatePinCounter();
    setCrtState("idle", `第 ${st.id} 关 · ${st.name}`, st.tip, st.pins.some((p) => p.isBoss) ? "assets/pin_scream.png" : "assets/pin_ginger.png", `STAGE ${st.id}/${STAGES.length} · ${st.shots} SHOTS`);
  }

  function startNewGame(newMode = mode) {
    if (newMode === "stage") {
      startStage(currentStageIdx);
      return;
    }
    mode = newMode;
    btnModeStage.classList.remove("active");
    btnMode1p.classList.toggle("active", mode === 1);
    btnMode2p.classList.toggle("active", mode === 2);
    stageBarEl.classList.add("hidden");
    scoreboardEl.classList.remove("hidden");

    currentWind = 0;
    bumpers = [];
    boxes = [];
    boosts = [];
    pawPrints = [];
    speedLineTimer = 0;
    extraBalls = [];
    shockwaves = [];
    waveEffect = null;
    activeUlt = null;
    ultArmed = false;
    ultEnergy = 50;

    players = mode === 1 ? [createPlayer("玩家 1")] : [createPlayer("玩家 1"), createPlayer("玩家 2")];
    currentPlayerIdx = 0;
    pins = createPins(PIN_SETUP);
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
    updateUltHud();
    const def = BALL_DEFS[selectedBallIdx];
    setCrtState("idle", "我家也有 👍", `拖住猫球向后拉蓄力！当前：${def.name}`, "assets/pin_ginger.png", "FRAME 1 · ROLL 1");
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
    extraBalls = [];
    waveEffect = null;
    if (ultArmed) {
      activeUlt = { id: def.id, fired: false, armedSpin: true };
      ultArmed = false;
      ultEnergy = 0;
      updateUltHud();
      audio.playUltimateActivate();
      if (def.id === "banana") {
        // Unleash tidal wave immediately!
        waveEffect = { z: -0.02, speed: 1.08, hitIds: new Set() };
        activeUlt.fired = true;
        audio.playUltimateBoom("wave");
        showDrama("spare", "泪崩海浪!", "全宽眼泪冲锋，无视风力！", def.img);
      }
    } else {
      activeUlt = null;
    }

    if (mode === "stage") {
      stageShotsLeft = Math.max(0, stageShotsLeft - 1);
      stageShotsUsed++;
      renderStageBar();
    }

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
    if (activeUlt) {
      speedLineTimer = 0.65;
      setCrtState("strike", `必杀技释放：${def.ultName}`, def.ultDesc, def.img, "ULTIMATE!");
    } else {
      setCrtState("idle", def.id === "oiia" ? "O-I-I-A 发射！" : "冲鸭哈基米！！", def.quote, def.img, "ROLLING...");
    }
  }

  function finishRoll() {
    audio.stopRoll();
    activeUlt = null;
    extraBalls = [];
    waveEffect = null;

    if (mode === "stage") {
      const st = STAGES[currentStageIdx];
      const standingLeft = countStandingPins();
      const downBefore = pins.filter((pin) => pin.wasDownBeforeRoll).length;
      const downNow = pins.length - standingLeft;
      const knockedThisRoll = Math.max(0, downNow - downBefore);

      if (standingLeft === 0) {
        const stars = stageShotsUsed === 1 ? 3 : stageShotsLeft >= 1 ? 2 : 1;
        stageStars[st.id] = Math.max(stageStars[st.id] || 0, stars);
        try {
          localStorage.setItem("cat_meme_bowling_stars_v1", JSON.stringify(stageStars));
        } catch {}
        audio.playStageClear();
        audio.playPurr();
        laneFlashColor = "#7bff6b";
        laneFlashTimer = 0.7;
        shakeMag = 14;
        spawnBurst(CANVAS_W * 0.5, 220, 46, ["#ffd447", "#7bff6b", "#2cf3ff", "#ff4fa3"], ["⭐", "👑", "👍", "🐱"]);
        showDrama("strike", "STAGE CLEAR!", `第 ${st.id} 关通关！${"★".repeat(stars)}`, BALL_DEFS[selectedBallIdx].img);
        setCrtState("strike", `第 ${st.id} 关通关！${"★".repeat(stars)}`, `用时 ${stageShotsUsed} 球清场，漂亮！`, BALL_DEFS[selectedBallIdx].img, `STAGE ${st.id} CLEAR`);
        renderStageBar();
        setTimeout(() => showStageResult(true, stars), 1450);
        return;
      }

      if (stageShotsLeft <= 0) {
        audio.playGutter();
        audio.playMeowVariant("angry");
        setCrtState("gutter", `挑战失败 · 还剩 ${standingLeft} 只`, "试试拉弧线避开档板，或攒满 Q 必杀技一发清屏！", "assets/pin_sideeye.png", `STAGE ${st.id} FAILED`);
        setTimeout(() => showStageResult(false, 0), 1150);
        return;
      }

      // Bonus small energy catch-up if missed
      if (knockedThisRoll === 0) addUltEnergy(14);
      setCrtState("idle", `还剩 ${standingLeft} 只！剩余 ${stageShotsLeft} 球`, ultEnergy >= 100 ? "⚡ 必杀技已满，按 Q 终结它们！" : "调整站位补刀，或者换墨镜橘球破甲！", "assets/pin_scream.png", `STAGE ${st.id} · ${stageShotsLeft} LEFT`);

      setTimeout(() => {
        pins.forEach((pin) => {
          if (pin.knocked) {
            pin.opacity = 0;
            pin.standing = false;
          } else {
            pin.y = 0;
            pin.vx = 0;
            pin.vz = 0;
            pin.vy = 0;
            pin.tilt = 0;
            pin.rot = 0;
            pin.angVel = 0;
          }
        });
        resetBallPosition(false);
        phase = "aim";
        renderStageBar();
        updatePinCounter();
      }, 950);
      return;
    }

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
      addUltEnergy(25);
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
      addUltEnergy(18);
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
      addUltEnergy(12);
      const line = GUTTER_LINES[Math.floor(Math.random() * GUTTER_LINES.length)];
      audio.playGutter();
      setCrtState("gutter", "GUTTER! 洗沟啦", line, "assets/pin_sideeye.png", `FRAME ${turn.frameNum} · OOPS`);
      showDrama("gutter", "GUTTER!", line, "assets/pin_sideeye.png");
      delayMs = 1650;
    } else {
      p.streak = 0;
      const isSplit = standingLeft >= 2 && standingLeft <= 4 && turn.rollInFrame === 1 && !hasAdjacentStanding();
      if (isSplit) {
        setCrtState("idle", `分瓶！打倒 ${knockedThisRoll} 只`, "这怎么补啊喵？试试香蕉猫弹射球或按 Q 必杀！", "assets/pin_scream.png", `LEFT ${standingLeft} PINS`);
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

  function showStageResult(cleared, stars) {
    phase = "gameover";
    const st = STAGES[currentStageIdx];
    const hasNext = currentStageIdx < STAGES.length - 1;
    btnModalSecondary.classList.remove("hidden");
    btnModalSecondary.textContent = "重试本关";

    if (cleared) {
      modalBadgeEl.textContent = `STAGE CLEAR · 第 ${st.id} 关通关`;
      modalTitleEl.textContent = hasNext ? `第 ${st.id} 关通关！${"★".repeat(stars)}` : `👑 全部 ${STAGES.length} 关制霸！`;
      modalSummaryEl.textContent = hasNext
        ? `用时 ${stageShotsUsed} 球清场！下一关：${STAGES[currentStageIdx + 1].name}`
        : "你已击败巨型杏鲍菇魔王，成为哈基米保龄球传说！";
      btnPlayAgain.textContent = hasNext ? "挑战下一关 →" : "再战魔王关";
    } else {
      modalBadgeEl.textContent = `TRY AGAIN · 第 ${st.id} 关未通关`;
      modalTitleEl.textContent = `差点就过啦！`;
      modalSummaryEl.textContent = `场上还剩 ${countStandingPins()} 只猫猫，试试用必杀技 (Q) 或换球突破！`;
      btnPlayAgain.textContent = "立即重战";
      btnModalSecondary.classList.add("hidden");
    }

    modalStatsEl.innerHTML = `
      <div class="stat-box"><strong>${st.id}/${STAGES.length}</strong><span>当前关卡</span></div>
      <div class="stat-box"><strong>${stageShotsUsed}</strong><span>使用球数</span></div>
      <div class="stat-box"><strong>${cleared ? "★".repeat(stars) : countStandingPins() + "剩"}</strong><span>${cleared ? "星级评价" : "剩余目标"}</span></div>
    `;
    modalEl.classList.remove("hidden");
    renderStageBar();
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
    modalBadgeEl.textContent = "GAME OVER · 10 局结算";
    btnModalSecondary.classList.add("hidden");
    btnPlayAgain.textContent = "再来一局！";
    modalEl.classList.remove("hidden");
    renderScoreboard();
  }

  // ==================== PHYSICS UPDATE ====================
  function updatePhysics(dt) {
    elapsed += dt;
    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 36);
    if (laneFlashTimer > 0) laneFlashTimer = Math.max(0, laneFlashTimer - dt);
    if (speedLineTimer > 0) speedLineTimer = Math.max(0, speedLineTimer - dt);
    if (ballPokeBounce > 0) ballPokeBounce = Math.max(0, ballPokeBounce - dt * 1.1);
    for (let i = pawPrints.length - 1; i >= 0; i--) {
      pawPrints[i].life -= dt;
      if (pawPrints[i].life <= 0) pawPrints.splice(i, 1);
    }

    // Keyboard position adjust while aiming
    if (phase === "aim") {
      const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (move !== 0) {
        ball.x = Math.max(-0.42, Math.min(0.42, ball.x + move * 0.65 * dt));
        syncPosSlider();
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

    // Update moving bumpers & moving standing pins across all active phases
    for (const b of bumpers) {
      if (b.bounceAnim > 0) b.bounceAnim = Math.max(0, b.bounceAnim - dt * 5);
      if (b.moveAmp > 0) {
        b.x = b.homeX + Math.sin(elapsed * b.moveSpeed + b.movePhase) * b.moveAmp;
      }
    }
    for (const pin of pins) {
      if (pin.hitFlash > 0) pin.hitFlash = Math.max(0, pin.hitFlash - dt);
      if (pin.hopY > 0) {
        pin.hopY = Math.max(0, pin.hopY - dt * 0.9);
      }
      if (!pin.knocked && pin.opacity > 0.05 && pin.moveAmp > 0) {
        pin.x = pin.homeX + Math.sin(elapsed * pin.moveSpeed + pin.movePhase) * pin.moveAmp;
      }
    }

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      const p = 1 - sw.life / sw.maxLife;
      sw.r = 0.04 + (sw.maxR - 0.04) * p;
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    if (phase === "rolling" || phase === "settling") {
      // Helper to collide a ball (main or split clone) with bumpers & pins
      const collideBallObj = (bo, radius, mass, dmg, isClone = false) => {
        if (bo.inGutter || bo.z >= DECK_Z + 0.14) return;
        // Bumper collisions
        for (const bmp of bumpers) {
          const dx = bo.x - bmp.x;
          const dz = bo.z - bmp.z;
          const dist = Math.hypot(dx, dz);
          const minD = radius + bmp.r;
          if (dist < minD && dist > 0.0001) {
            const nx = dx / dist;
            const nz = dz / dist;
            bo.x = bmp.x + nx * minD;
            bo.z = bmp.z + nz * minD;
            if (isClone && dmg >= 2) {
              // Heavy split balls plow past gently
              bo.vx += nx * 0.25;
            } else {
              const vn = bo.vx * nx + bo.vz * nz;
              if (vn < 0) {
                bo.vx -= 1.65 * vn * nx;
                bo.vz -= 1.45 * vn * nz;
                // Ensure forward momentum isn't stuck bouncing backward forever
                if (bo.vz < 0.28) bo.vz = 0.35;
              }
            }
            bmp.bounceAnim = 1.0;
            if (bmp.kind === "cucumber") {
              audio.playMeowVariant("scared");
              // Scare nearby standing cats into a hilarious vertical hop!
              pins.forEach((p) => {
                if (!p.knocked) {
                  p.hopY = 0.28 + Math.random() * 0.14;
                  p.bubble = "黄瓜?!";
                  p.bubbleTimer = 1.0;
                }
              });
              spawnFloatText(worldToScreen(bmp.x, bmp.z, 0.18).x, worldToScreen(bmp.x, bmp.z, 0.18).y - 24, "吓飞啦!", "#7bff6b");
            } else {
              audio.playBumperBoing();
            }
            addUltEnergy(6);
            shakeMag = Math.max(shakeMag, 5);
            const pt = worldToScreen(bmp.x, bmp.z, 0.12);
            spawnBurst(pt.x, pt.y, 7, bmp.kind === "cucumber" ? ["#7bff6b", "#fff", "#ffd447"] : ["#ff4fa3", "#2cf3ff", "#ffd447"], [bmp.kind === "cucumber" ? "🥒" : "BOING!"]);
          }
        }

        // Cardboard box traps (smash to pop open for energy & confetti!)
        for (const box of boxes) {
          if (box.open) continue;
          const dx = bo.x - box.x;
          const dz = bo.z - box.z;
          if (Math.hypot(dx, dz) < radius + box.r) {
            box.open = true;
            audio.playBoxPop();
            addUltEnergy(12);
            shakeMag = Math.max(shakeMag, 8);
            const pt = worldToScreen(box.x, box.z, 0.12);
            spawnBurst(pt.x, pt.y, 18, ["#f5b971", "#ffd447", "#ff4fa3", "#fff"], ["📦", "🐱", "✨"]);
            spawnFloatText(pt.x, pt.y - 26, "拆箱! +12%", "#ffd447");
          }
        }

        // Catnip boost pads (zoomies!)
        for (const pad of boosts) {
          if (pad.triggered) continue;
          if (Math.abs(bo.x - pad.x) < pad.w * 0.55 && Math.abs(bo.z - pad.z) < pad.h * 0.65) {
            pad.triggered = true;
            bo.vz = Math.min(1.85, bo.vz * 1.48);
            bo.vx *= 1.18;
            speedLineTimer = 0.72;
            laneFlashColor = "#7bff6b";
            laneFlashTimer = 0.4;
            audio.playCatnipZoom();
            addUltEnergy(10);
            const pt = worldToScreen(pad.x, pad.z, 0.08);
            spawnBurst(pt.x, pt.y, 16, ["#7bff6b", "#2cf3ff", "#ffd447"], ["🌿", "⚡"]);
            spawnFloatText(pt.x, pt.y - 26, "跑酷加速!", "#7bff6b");
          }
        }

        // Pin collisions
        for (const pin of pins) {
          if (pin.opacity <= 0.05) continue;
          const dx = pin.x - bo.x;
          const dz = pin.z - bo.z;
          const dist = Math.hypot(dx, dz);
          const minDist = radius + pin.radius;
          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const nz = dz / dist;
            const overlap = minDist - dist;
            if (!pin.knocked && !pin.isBoss) {
              pin.x += nx * overlap * 0.72;
              pin.z += nz * overlap * 0.72;
            }
            bo.x -= nx * overlap * 0.28;
            bo.z -= nz * overlap * 0.28;

            const rvx = pin.vx - bo.vx;
            const rvz = pin.vz - bo.vz;
            const velAlongNormal = rvx * nx + rvz * nz;
            if (velAlongNormal < 0) {
              const pinMass = pin.isBoss ? 2.6 : 1.0;
              const e = Math.min(1.3, 0.72 * def.bounce);
              const j = (-(1 + e) * velAlongNormal) / (1 / pinMass + 1 / mass);

              const spinKick = def.id === "oiia" ? bo.spin * 0.45 : bo.spin * 0.15;
              const kvx = (j / pinMass) * nx + spinKick;
              const kvz = (j / pinMass) * nz + (def.id === "chonky" ? 0.2 : 0.08);
              const kvy = 1.3 + Math.min(2.4, Math.abs(j) * 0.9);

              // Ball deflection (less for heavy chonky cat)
              const deflect = def.id === "chonky" ? 0.5 : 1.0;
              bo.vx -= (j / mass) * nx * deflect;
              bo.vz -= (j / mass) * nz * deflect;

              if (!pin.knocked) {
                const broke = damagePin(pin, dmg, kvx, kvz, kvy, isClone ? "裂变!" : "");
                if (broke) {
                  if (pin.id === 0) {
                    hitstopTimer = 0.028;
                    shakeMag = Math.max(shakeMag, 12);
                    spawnFloatText(worldToScreen(pin.x, pin.z, 0.2).x, worldToScreen(pin.x, pin.z, 0.2).y - 24, def.id === "mushroom" ? "头槌!" : "BOOM!", "#ffd447");
                  } else {
                    shakeMag = Math.max(shakeMag, 6);
                  }
                }
                const now = performance.now();
                if (now - ball.lastPinHitTime > 40) {
                  audio.playPinHit(Math.min(1, Math.abs(j) * 0.6), Math.random() < 0.55);
                  ball.lastPinHitTime = now;
                }
              }
            }
          }
        }
      };

      // Ball integration
      if (ball.active) {
        // Apply curve spin force gradually down the oiled lane
        if (!ball.inGutter && ball.z > 0.14 && ball.z < 0.98) {
          const hookFactor = 0.25 + ball.z * 0.95;
          ball.vx += ball.spin * hookFactor * dt * 0.62;
          // Cross-wind interference (ignored by Banana tidal wave!)
          if (currentWind !== 0 && !(activeUlt && activeUlt.id === "banana")) {
            ball.vx += currentWind * dt * 0.52;
          }
        }

        // Handle active ultimate skills
        if (activeUlt) {
          if (activeUlt.id === "oiia" && !ball.inGutter && ball.z > 0.42 && ball.z < 0.96) {
            // Pull nearby pins inward into the spinning vortex
            pins.forEach((p) => {
              if (!p.knocked && p.opacity > 0.05) {
                const dx = ball.x - p.x;
                const dz = ball.z - p.z;
                const d = Math.hypot(dx, dz);
                if (d < 0.46 && d > 0.02) {
                  p.x += (dx / d) * dt * 0.48;
                  p.z += (dz / d) * dt * 0.34;
                }
              }
            });
            if (!activeUlt.fired && ball.z >= 0.78) {
              activeUlt.fired = true;
              audio.playUltimateBoom("tornado");
              shakeMag = Math.max(shakeMag, 16);
              shockwaves.push({ x: ball.x, z: ball.z, r: 0.05, maxR: 0.55, life: 0.5, maxLife: 0.5, color: "#2cf3ff" });
              pins.forEach((p) => {
                if (!p.knocked && Math.hypot(p.x - ball.x, p.z - ball.z) < 0.48) {
                  const ang = Math.atan2(p.z - ball.z, p.x - ball.x);
                  damagePin(p, 2, Math.cos(ang) * 1.4, Math.sin(ang) * 1.2 + 0.5, 2.5, "旋风!");
                }
              });
            }
          } else if (activeUlt.id === "chonky" && !activeUlt.fired && ball.z >= 0.36) {
            activeUlt.fired = true;
            audio.playUltimateBoom("split");
            shakeMag = Math.max(shakeMag, 10);
            spawnFloatText(worldToScreen(ball.x, ball.z, 0.1).x, worldToScreen(ball.x, ball.z, 0.1).y - 36, "三倍裂变！", "#ffd447");
            [-0.36, 0.36].forEach((dvx) => {
              extraBalls.push({
                x: ball.x,
                z: ball.z,
                vx: ball.vx + dvx,
                vz: Math.max(0.86, ball.vz * 1.05),
                spin: 0,
                rot: 0,
                radius: def.radius * 0.9,
                inGutter: false,
                active: true,
              });
            });
          } else if (activeUlt.id === "mushroom" && !activeUlt.fired) {
            // Parabolic leap into the pin deck then massive meteor slam!
            if (ball.z >= 0.42 && ball.z < 0.80) {
              const t = (ball.z - 0.42) / 0.38;
              ball.y = Math.sin(t * Math.PI) * 1.15;
            } else if (ball.z >= 0.80) {
              ball.y = 0;
              activeUlt.fired = true;
              audio.playUltimateBoom("meteor");
              hitstopTimer = 0.065;
              shakeMag = 24;
              laneFlashColor = "#ff4fa3";
              laneFlashTimer = 0.55;
              shockwaves.push({ x: ball.x, z: ball.z, r: 0.06, maxR: 0.64, life: 0.6, maxLife: 0.6, color: "#ff4fa3" });
              spawnBurst(worldToScreen(ball.x, ball.z, 0.15).x, worldToScreen(ball.x, ball.z, 0.15).y, 44, ["#ff4fa3", "#ffd447", "#fff", "#2cf3ff"], ["💥", "👍", "🍄"]);
              spawnFloatText(worldToScreen(ball.x, ball.z, 0.25).x, worldToScreen(ball.x, ball.z, 0.25).y - 34, "陨石轰炸！", "#ff4fa3");
              pins.forEach((p) => {
                if (!p.knocked && Math.hypot(p.x - ball.x, p.z - ball.z) < 0.54) {
                  const ang = Math.atan2(p.z - ball.z, p.x - ball.x);
                  damagePin(p, 2, Math.cos(ang) * 1.5, Math.sin(ang) * 1.2 + 0.5, 2.7, "震飞!");
                }
              });
            }
          }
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
        if (!ball.inGutter && Math.abs(ball.x) > gutterEdge && ball.z < 0.99 && !(activeUlt && activeUlt.id === "mushroom" && ball.y > 0.2)) {
          ball.inGutter = true;
          ball.gutterSide = Math.sign(ball.x);
          ball.vx = 0;
          ball.spin = 0;
          ball.x = ball.gutterSide * 0.575;
          shakeMag = Math.max(shakeMag, 4);
          audio.playTone(130, 0.16, "triangle", 0.14, 70);
          const pt = worldToScreen(ball.x, ball.z);
          spawnFloatText(pt.x, pt.y - 26, "噗通! 洗沟", "#ff6b81");
        }
        if (ball.inGutter) ball.x = ball.gutterSide * 0.575;

        // Trail + cute glowing cat paw prints stamped along the lane
        if (ball.z < DECK_Z + 0.08) {
          ball.trail.push({ x: ball.x, z: ball.z, a: 1 });
          if (ball.trail.length > 18) ball.trail.shift();
          if (!ball.inGutter && Math.random() < dt * 16 && pawPrints.length < 30) {
            pawPrints.push({
              x: ball.x + (Math.random() - 0.5) * 0.04,
              z: ball.z,
              life: 1.15,
              maxLife: 1.15,
              rot: (Math.random() - 0.5) * 0.5,
            });
          }
        }
        ball.trail.forEach((tr) => (tr.a -= dt * 2.2));
        ball.trail = ball.trail.filter((tr) => tr.a > 0);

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

        audio.updateRoll(Math.min(1, ball.vz / 1.1), def.id, dt);

        // Collide main ball (skip mid-air mushroom leap)
        if (!(activeUlt && activeUlt.id === "mushroom" && ball.y > 0.25)) {
          const dmg = activeUlt && activeUlt.id === "chonky" ? 2 : def.id === "chonky" ? 2 : 1;
          collideBallObj(ball, def.radius, def.mass, dmg, false);
        }

        if (ball.z > DECK_Z + 0.25 || (ball.vz < 0.06 && ball.z > 0.12)) {
          ball.active = false;
          audio.stopRoll();
          if (phase === "rolling") {
            phase = "settling";
            settleTimer = 0;
          }
        }
      }

      // Update Banana tidal wave
      if (waveEffect) {
        waveEffect.z += waveEffect.speed * dt;
        pins.forEach((p) => {
          if (!p.knocked && !waveEffect.hitIds.has(p.id) && Math.abs(p.z - waveEffect.z) < 0.08) {
            waveEffect.hitIds.add(p.id);
            damagePin(p, 1, (Math.random() - 0.5) * 0.5, 1.35, 1.9, "冲飞!");
          }
        });
        if (waveEffect.z > DECK_Z + 0.2) waveEffect = null;
      }

      // Update Chonky split clones
      for (const cb of extraBalls) {
        if (!cb.active) continue;
        cb.x += cb.vx * dt;
        cb.z += cb.vz * dt;
        cb.rot += cb.vz * 14 * dt;
        if (Math.abs(cb.x) > 0.54) {
          cb.vx = -cb.vx * 0.7;
          cb.x = Math.sign(cb.x) * 0.53;
        }
        collideBallObj(cb, cb.radius, def.mass * 0.85, 2, true);
        if (cb.z > DECK_Z + 0.25) cb.active = false;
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
                  if (!p.knocked && !p.isBoss) {
                    damagePin(p, 1, p.vx, p.vz, 0.9 + Math.min(1.6, hitSpeed * 0.7), "");
                    audio.playPinHit(Math.min(0.85, hitSpeed * 0.45), Math.random() < 0.35);
                  }
                });
              }
            }
          }
        }
      }

      if (phase === "settling") {
        settleTimer += dt;
        const extrasActive = extraBalls.some((cb) => cb.active) || !!waveEffect;
        if ((!anyMoving && !extrasActive && settleTimer > 0.45) || settleTimer > 1.85) {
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
      ctx.arc(s.nx * CANVAS_W, s.ny * HORIZON_Y + 2, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Pin deck dark recess
    const pFL = worldToScreen(-0.72, DECK_Z);
    const pFR = worldToScreen(0.72, DECK_Z);
    const archH = Math.min(HORIZON_Y - 10, Math.max(66, Math.round(CANVAS_H * 0.19)));
    ctx.fillStyle = "#0b0715";
    ctx.beginPath();
    ctx.moveTo(pFL.x - 10, HORIZON_Y - archH - 8);
    ctx.lineTo(pFR.x + 10, HORIZON_Y - archH - 8);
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
    ctx.lineTo(pFL.x - 6, HORIZON_Y - archH);
    ctx.lineTo(pFR.x + 6, HORIZON_Y - archH);
    ctx.lineTo(pFR.x + 6, pFR.y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Decorative glowing sign inside deck (hidden when Boss is active; Boss HUD draws on top layer!)
    const activeBoss = pins.find((p) => p.isBoss && !p.knocked && p.opacity > 0.05);
    if (!activeBoss) {
      ctx.save();
      const signY = HORIZON_Y - archH + 22;
      ctx.font = `900 ${Math.max(11, Math.round(14 * VIEW_SCALE))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255, 212, 71, 0.72)";
      ctx.fillText("★ 哈基米保龄球馆 · CAT MEME ALLEY ★", CANVAS_W * 0.5, signY + 2);
      ctx.restore();
    }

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
        if (currentWind !== 0 && !(ultArmed && def.id === "banana")) {
          pvx += currentWind * stepDt * 0.52;
        }
      }
      px += pvx * stepDt;
      pz += pvz * stepDt;
      if (pz > 0.96) break;
      const sp = worldToScreen(px, pz);
      const alpha = (1 - s / (steps + 3)) * 0.9;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = Math.abs(px) > 0.5 ? "#ff5b6e" : ultArmed ? "#ffd447" : s === steps - 1 ? "#ffd447" : "#2cf3ff";
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(2.5, (1 - s / 26) * (ultArmed ? 9.5 : 7.5)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWindStreaks() {
    if (Math.abs(currentWind) < 0.01) return;
    const dir = Math.sign(currentWind);
    ctx.save();
    ctx.strokeStyle = "rgba(44, 243, 255, 0.36)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const z = 0.22 + i * 0.09;
      const prog = ((elapsed * (0.9 + Math.abs(currentWind) * 1.4) + i * 0.23) % 1);
      const x = dir > 0 ? -0.52 + prog * 1.04 : 0.52 - prog * 1.04;
      const p1 = worldToScreen(x, z, 0.08);
      const p2 = worldToScreen(x + dir * 0.14, z, 0.08);
      ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.7;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      // Tiny arrow head
      ctx.beginPath();
      ctx.moveTo(p2.x, p2.y);
      ctx.lineTo(p2.x - dir * 8, p2.y - 4);
      ctx.moveTo(p2.x, p2.y);
      ctx.lineTo(p2.x - dir * 8, p2.y + 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBumper(bmp) {
    const sp = worldToScreen(bmp.x, bmp.z, 0);
    const rx = (34 + bmp.bounceAnim * 12) * sp.scale;
    const h = (44 + bmp.bounceAnim * 10) * sp.scale;
    ctx.save();
    // Contact shadow
    ctx.fillStyle = "rgba(10, 4, 20, 0.5)";
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y + 4, rx * 0.9, rx * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing neon cone bumper
    const g = ctx.createRadialGradient(sp.x - rx * 0.2, sp.y - h * 0.6, 2, sp.x, sp.y - h * 0.3, rx);
    if (bmp.kind === "cucumber") {
      g.addColorStop(0, "#d8ffbd");
      g.addColorStop(0.4, bmp.bounceAnim > 0.1 ? "#ffd447" : "#44c759");
      g.addColorStop(1, "#135224");
    } else {
      g.addColorStop(0, "#fff");
      g.addColorStop(0.35, bmp.bounceAnim > 0.1 ? "#ffd447" : "#ff4fa3");
      g.addColorStop(1, "#3b0a4f");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y - h * 0.38, rx * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = bmp.kind === "cucumber" ? "#7bff6b" : "#2cf3ff";
    ctx.lineWidth = 3 * sp.scale;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${Math.round(16 * sp.scale)}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(bmp.kind === "cucumber" ? "🥒" : "⛔", sp.x, sp.y - h * 0.38);
    ctx.restore();
  }

  function drawBoostPads() {
    boosts.forEach((pad) => {
      const pTL = worldToScreen(pad.x - pad.w * 0.5, pad.z + pad.h * 0.5);
      const pTR = worldToScreen(pad.x + pad.w * 0.5, pad.z + pad.h * 0.5);
      const pBR = worldToScreen(pad.x + pad.w * 0.5, pad.z - pad.h * 0.5);
      const pBL = worldToScreen(pad.x - pad.w * 0.5, pad.z - pad.h * 0.5);
      ctx.save();
      ctx.fillStyle = pad.triggered ? "rgba(123, 255, 107, 0.58)" : "rgba(44, 243, 140, 0.34)";
      ctx.strokeStyle = "#7bff6b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Animated chevrons pointing forward
      const mid = worldToScreen(pad.x, pad.z + Math.sin(elapsed * 10) * 0.015);
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${Math.max(12, Math.round(16 * mid.scale))}px system-ui`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🌿 ▲▲", mid.x, mid.y);
      ctx.restore();
    });
  }

  function drawBox(box) {
    if (box.open) return;
    const sp = worldToScreen(box.x, box.z, 0);
    const sz = 54 * sp.scale;
    const wobble = Math.sin(elapsed * 11 + box.shakePhase) * 2.2;
    ctx.save();
    ctx.fillStyle = "rgba(10, 4, 20, 0.48)";
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y + 4, sz * 0.58, sz * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(sp.x + wobble, sp.y - sz * 0.44);
    ctx.fillStyle = "#d99b52";
    ctx.strokeStyle = "#6e4214";
    ctx.lineWidth = 2.5;
    roundRect(ctx, -sz * 0.48, -sz * 0.44, sz * 0.96, sz * 0.88, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2c98a";
    ctx.fillRect(-sz * 0.14, -sz * 0.44, sz * 0.28, sz * 0.88);
    ctx.font = `${Math.round(24 * sp.scale)}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("📦", 0, 2);
    ctx.restore();
  }

  function drawPawPrints() {
    pawPrints.forEach((pf) => {
      const sp = worldToScreen(pf.x, pf.z, 0);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (pf.life / pf.maxLife) * 0.65);
      ctx.translate(sp.x, sp.y);
      ctx.rotate(pf.rot);
      ctx.font = `${Math.max(10, Math.round(16 * sp.scale))}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🐾", 0, 0);
      ctx.restore();
    });
  }

  function drawSpeedLines() {
    if (speedLineTimer <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(0.65, speedLineTimer * 0.9);
    ctx.strokeStyle = laneFlashColor === "#7bff6b" ? "#7bff6b" : "#ffd447";
    ctx.lineWidth = 2.5;
    const cx = CANVAS_W * 0.5;
    const cy = CANVAS_H * 0.42;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + elapsed * 4;
      const r1 = Math.min(CANVAS_W, CANVAS_H) * 0.36;
      const r2 = Math.max(CANVAS_W, CANVAS_H) * 0.72;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShockwaves() {
    shockwaves.forEach((sw) => {
      const sp = worldToScreen(sw.x, sw.z, 0.02);
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6 * alpha + 2;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sw.r * sp.halfW * 1.4, sw.r * sp.halfW * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawWaveEffect() {
    if (!waveEffect) return;
    const pL = worldToScreen(-0.56, waveEffect.z, 0);
    const pR = worldToScreen(0.56, waveEffect.z, 0);
    const h = 48 * pL.scale;
    ctx.save();
    const g = ctx.createLinearGradient(0, pL.y - h, 0, pL.y + 18);
    g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    g.addColorStop(0.35, "rgba(44, 243, 255, 0.78)");
    g.addColorStop(1, "rgba(0, 120, 255, 0.2)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pL.x, pL.y + 18);
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const wx = pL.x + (pR.x - pL.x) * t;
      const wy = pL.y - h + Math.sin(elapsed * 18 + i * 0.9) * 10 * pL.scale;
      ctx.lineTo(wx, wy);
    }
    ctx.lineTo(pR.x, pR.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawExtraBalls() {
    const def = BALL_DEFS[selectedBallIdx];
    extraBalls.forEach((cb) => {
      if (!cb.active || cb.z > DECK_Z + 0.24) return;
      const sp = worldToScreen(cb.x, cb.z, 0);
      const r = 34 * sp.scale;
      ctx.save();
      ctx.translate(sp.x, sp.y - r * 0.8);
      ctx.strokeStyle = "#ffd447";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(cb.rot);
      const img = images[def.img];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -r, -r, r * 2, r * 2);
      }
      ctx.restore();
    });
  }

  function drawPin(pin) {
    if (pin.opacity <= 0.02) return;
    const sp = worldToScreen(pin.x, pin.z, pin.y + (pin.hopY || 0));
    const ground = worldToScreen(pin.x, pin.z, 0);
    const bossMul = pin.isBoss ? 1.72 : 1.0;
    const h = 132 * sp.scale * bossMul;
    const w = 96 * sp.scale * bossMul;

    ctx.save();
    ctx.globalAlpha = pin.opacity;

    // Ground contact shadow
    ctx.fillStyle = "rgba(18, 8, 4, 0.42)";
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y + 2, 24 * bossMul * ground.scale * Math.max(0.45, 1 - pin.y * 0.45), 7 * bossMul * ground.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Armor golden halo ring at base
    if (!pin.knocked && pin.hp >= 2 && !pin.isBoss) {
      ctx.strokeStyle = "#ffd447";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y + 1, 28 * ground.scale, 9 * ground.scale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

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
      ctx.fillStyle = "#f8efe4";
      ctx.beginPath();
      ctx.ellipse(0, h * 0.12, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (pin.hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${pin.hitFlash * 2.5})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.45, h * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crown or armor helmet badge
    if (!pin.knocked && pin.isBoss) {
      ctx.font = `${Math.round(34 * sp.scale)}px serif`;
      ctx.textAlign = "center";
      ctx.fillText("👑", 0, -h * 0.48);
    } else if (!pin.knocked && pin.hp >= 2) {
      ctx.font = `${Math.round(20 * sp.scale)}px serif`;
      ctx.textAlign = "center";
      ctx.fillText("🛡️", w * 0.3, -h * 0.28);
    }
    ctx.restore();

    // Skip floating speech bubbles for normal pins sitting next to the Boss so Boss stays spotless
    const bossAlive = pins.some((p) => p.isBoss && !p.knocked);
    if (!pin.knocked && !pin.isBoss && !bossAlive && pin.bubble && pin.bubbleTimer > 0 && sp.scale > 0.42) {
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

    const sp = worldToScreen(ball.x, ball.z, ball.y + ballPokeBounce);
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

    // Armed / Ultimate active neon aura ring
    if (ultArmed || activeUlt) {
      ctx.strokeStyle = activeUlt && activeUlt.id === "oiia" ? "#2cf3ff" : "#ffd447";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (1.28 + Math.sin(elapsed * 16) * 0.1), 0, Math.PI * 2);
      ctx.stroke();
    }

    // OIIA aura / tornado vortex when rolling
    if (def.spinMode === "spin" && ball.active) {
      const isTornado = activeUlt && activeUlt.id === "oiia";
      ctx.strokeStyle = isTornado ? "rgba(44, 243, 255, 0.92)" : "rgba(44, 243, 255, 0.75)";
      ctx.lineWidth = isTornado ? 5 : 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (isTornado ? 2.4 : 1.18), radius * (isTornado ? 0.9 : 0.55), Math.sin(elapsed * 20) * 0.2, 0, Math.PI * 2);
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
    drawBoostPads();
    drawPawPrints();
    drawWindStreaks();
    drawShockwaves();
    drawAimPreview();

    // Depth-sort pins + bumpers + cardboard boxes + ball by z (farthest drawn first)
    const renderList = pins.map((p) => ({ type: "pin", z: p.z, p }));
    bumpers.forEach((b) => renderList.push({ type: "bumper", z: b.z, b }));
    boxes.forEach((bx) => renderList.push({ type: "box", z: bx.z, bx }));
    renderList.push({ type: "ball", z: ball.z });
    renderList.sort((a, b) => b.z - a.z);

    renderList.forEach((item) => {
      if (item.type === "pin") drawPin(item.p);
      else if (item.type === "bumper") drawBumper(item.b);
      else if (item.type === "box") drawBox(item.bx);
      else drawBall();
    });

    drawExtraBalls();
    drawWaveEffect();
    drawSpeedLines();
    drawParticlesAndTexts();

    // Always draw Boss HP HUD on top layer so the giant Boss cat never covers it
    const hudBoss = pins.find((p) => p.isBoss && !p.knocked && p.opacity > 0.05);
    if (hudBoss) {
      const bw = Math.min(260, Math.max(168, CANVAS_W * 0.28));
      const bh = 12;
      const bx = CANVAS_W * 0.5 - bw * 0.5;
      const by = 28;
      ctx.save();
      ctx.font = `900 ${Math.max(12, Math.round(13 * VIEW_SCALE))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#160a24";
      ctx.fillText(`👑 杏鲍菇魔王 · HP ${hudBoss.hp}/${hudBoss.maxHp}`, CANVAS_W * 0.5 + 1, by - 6);
      ctx.fillStyle = "#ffd447";
      ctx.fillText(`👑 杏鲍菇魔王 · HP ${hudBoss.hp}/${hudBoss.maxHp}`, CANVAS_W * 0.5, by - 7);
      ctx.fillStyle = "rgba(15, 8, 28, 0.92)";
      roundRect(ctx, bx - 3, by - 3, bw + 6, bh + 6, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 212, 71, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#ff4fa3";
      roundRect(ctx, bx, by, bw * Math.max(0, hudBoss.hp / hudBoss.maxHp), bh, 5);
      ctx.fill();
      ctx.restore();
    }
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
  let dragStartTarget = null; // "ball" | "pin" | null
  let pokedPinRef = null;
  let ballPokeBounce = 0;

  function hitTestPin(pos) {
    // Check nearest-to-camera standing pins first so clicking a cat face always picks the front one
    const candidates = pins
      .filter((p) => !p.knocked && p.opacity > 0.1)
      .slice()
      .sort((a, b) => a.z - b.z);
    for (const p of candidates) {
      const sp = worldToScreen(p.x, p.z, p.y + (p.hopY || 0));
      const bossMul = p.isBoss ? 1.72 : 1.0;
      const w = 96 * sp.scale * bossMul;
      const h = 132 * sp.scale * bossMul;
      if (Math.abs(pos.x - sp.x) <= w * 0.48 && pos.y >= sp.y - h && pos.y <= sp.y + 8) {
        return p;
      }
    }
    return null;
  }

  function pokePin(pin) {
    audio.playPinMemeSound(pin.variant, pin.isBoss);
    vibrate(10);
    pin.hopY = pin.isBoss ? 0.18 : 0.24;
    pin.hitFlash = 0.14;
    const v = PIN_VARIANTS[pin.variant];
    const pokeQuotes = pin.isBoss
      ? ["吼呜!", "别戳本王!", "哈——!"]
      : pin.variant === 1
      ? ["HUH?!", "哈？", "咋戳我?"]
      : pin.variant === 2
      ? ["咪呀!", "别戳!", "救命喵!"]
      : pin.variant === 3
      ? ["呵…", "别碰我", "就这？"]
      : ["喵？", "我家也有", "戳啥?"];
    pin.bubble = pokeQuotes[Math.floor(Math.random() * pokeQuotes.length)];
    pin.bubbleTimer = 1.4;
    const sp = worldToScreen(pin.x, pin.z, 0.22);
    spawnBurst(sp.x, sp.y - 24 * sp.scale, 6, ["#ffd447", "#2cf3ff", "#ff4fa3", "#fff"], ["🎵", "🐾"]);
    if (pin.isBoss) {
      shakeMag = Math.max(shakeMag, 4);
      setCrtState("idle", "吼呜——！别戳杏鲍菇魔王！", "魔王正在生气！用 Q 必杀轰它！", v.img, "BOSS POKED!");
    }
  }

  function pokeBall() {
    const def = BALL_DEFS[selectedBallIdx];
    audio.playBallMemeSound(def.id);
    vibrate(10);
    ballPokeBounce = 0.22;
    const bp = worldToScreen(ball.x, ball.z, 0.18);
    spawnBurst(bp.x, bp.y - 18, 8, [def.trailColor, "#ffd447", "#fff"], ["🎵", "🐾"]);
    setCrtState("idle", `${def.name}：${def.quote}`, "拖住向后拉蓄力发射！", def.img, def.trait);
  }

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

    if (isTouchDevice()) {
      laneHintEl.innerHTML = '<span>单指按住拖拉蓄力松手发射</span><span class="dot">•</span><span>下方滑块调站位</span>';
    }
    const powerDiv = isTouchDevice() ? 140 : 185;
    const power = Math.min(1, Math.max(0.3, dist / powerDiv));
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

    // Check if the player poked a standing cat meme pin
    const hitPin = hitTestPin(pos);
    pokedPinRef = hitPin;
    dragStartTarget = hitPin ? "pin" : distBall <= 72 ? "ball" : null;

    if (hitPin) {
      pokePin(hitPin);
    }

    pointerDown = true;
    dragStart = pos;
    dragCurr = pos;
    if (canvas.setPointerCapture && ev.pointerId !== undefined) {
      try { canvas.setPointerCapture(ev.pointerId); } catch {}
    }

    // On phones & touchscreens, dragging almost anywhere aims & throws smoothly;
    // touching the far bottom left/right corners still slides standing position.
    const edgePositionTap = pos.y > bp.y - 30 && Math.abs(pos.x - bp.x) > 135;
    if (!edgePositionTap || distBall <= 150) {
      dragMode = "throw";
      computeAimFromDrag();
    } else {
      dragMode = "position";
      const laneX = (pos.x - CANVAS_W * 0.5) / LANE_NEAR_HALF_W;
      ball.x = Math.max(-0.42, Math.min(0.42, laneX));
      syncPosSlider();
    }
    ev.preventDefault();
  }

  function onPointerMove(ev) {
    if (!pointerDown || phase !== "aim") return;
    dragCurr = getCanvasCoords(ev);
    if (dragMode === "position") {
      const laneX = (dragCurr.x - CANVAS_W * 0.5) / LANE_NEAR_HALF_W;
      ball.x = Math.max(-0.42, Math.min(0.42, laneX));
      syncPosSlider();
    } else if (dragMode === "throw") {
      computeAimFromDrag();
    }
    ev.preventDefault();
  }

  function onPointerUp() {
    if (!pointerDown) return;
    pointerDown = false;
    const moved = Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y);
    if (dragMode === "throw" && aimPreview.valid && phase === "aim") {
      vibrate(14);
      launchBall(aimPreview.vx, aimPreview.vz, aimPreview.spin);
    } else {
      if (moved < 16 && dragStartTarget === "ball" && phase === "aim") {
        pokeBall();
      }
      throwHudEl.classList.add("hidden");
      aimPreview.valid = false;
    }
    dragMode = null;
    dragStartTarget = null;
    pokedPinRef = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
  window.addEventListener("pointermove", onPointerMove, { passive: false });
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  // Mobile position slider & hold buttons
  if (posSliderEl) {
    posSliderEl.addEventListener("input", () => {
      if (phase !== "aim") return;
      ball.x = Math.max(-0.42, Math.min(0.42, Number(posSliderEl.value) / 100));
    });
  }
  const bindHold = (btn, dir) => {
    if (!btn) return;
    const on = (e) => {
      e.preventDefault();
      if (phase === "aim") {
        ball.x = Math.max(-0.42, Math.min(0.42, ball.x + (dir === "left" ? -0.05 : 0.05)));
        syncPosSlider();
      }
      keys[dir] = true;
      vibrate(8);
    };
    const off = () => { keys[dir] = false; };
    btn.addEventListener("pointerdown", on, { passive: false });
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  };
  bindHold(btnMoveLeft, "left");
  bindHold(btnMoveRight, "right");

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft" || ev.key.toLowerCase() === "a") keys.left = true;
    if (ev.key === "ArrowRight" || ev.key.toLowerCase() === "d") keys.right = true;
    if (["1", "2", "3", "4"].includes(ev.key) && phase === "aim") {
      selectBall(Number(ev.key) - 1);
    }
    if ((ev.key.toLowerCase() === "q" || ev.key.toLowerCase() === "e") && phase === "aim") {
      toggleArmUltimate();
    }
    if (ev.key.toLowerCase() === "r") startNewGame(mode);
    if (ev.key.toLowerCase() === "m") toggleMute();
    if (ev.code === "Space" && phase === "aim") {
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
    btnMute.classList.toggle("off", audio.muted);
  }

  ultBtnEl.addEventListener("click", toggleArmUltimate);
  btnMute.addEventListener("click", toggleMute);
  btnRestart.addEventListener("click", () => startNewGame(mode));
  btnModalSecondary.addEventListener("click", () => startStage(currentStageIdx));
  btnPlayAgain.addEventListener("click", () => {
    if (mode === "stage") {
      const won = countStandingPins() === 0;
      if (won && currentStageIdx < STAGES.length - 1) startStage(currentStageIdx + 1);
      else startStage(currentStageIdx);
    } else {
      startNewGame(mode);
    }
  });
  btnModeStage.addEventListener("click", () => startStage(currentStageIdx));
  btnMode1p.addEventListener("click", () => startNewGame(1));
  btnMode2p.addEventListener("click", () => startNewGame(2));

  // ==================== BOOT ====================
  if (isTouchDevice()) {
    laneHintEl.innerHTML = '<span>单指按住拖拉蓄力松手发射</span><span class="dot">•</span><span>下方滑块调站位</span>';
  }
  resizeCanvas();
  startStage(0);
  requestAnimationFrame(tick);
})();
