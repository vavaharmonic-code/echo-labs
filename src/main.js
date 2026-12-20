/* ECHO LABS — Main Hub Controller, Router, Torch Sync & 60fps Canvas Loop */
import { getGameStars, getTotalBestScore, getTotalStars, loadState, recordWin, saveState } from "./utils/storage.js";
import { playClick, setMuted } from "./utils/audio.js";
import { disableTorchSync, enableTorchSync, getTorchStatus } from "./utils/torchSync.js";
import { CARD_ART } from "./utils/illustrations.js";
import { createEchoPulseGame } from "./games/echoPulse.js";
import { createMagnetShiftGame } from "./games/magnetShift.js";
import { createPaperGliderGame } from "./games/paperGlider.js";
import { createChainReactionGame } from "./games/chainReaction.js";

const GAMES = [
  {
    id: "echo",
    title: "Echo Pulse",
    tamil: "ஒலி அலைப் புதிர்",
    tag: "ACOUSTICS • REFLECTION",
    bg: "#0B1020",
    factory: createEchoPulseGame,
  },
  {
    id: "magnet",
    title: "Magnet Shift",
    tamil: "காந்த ஈர்ப்பு",
    tag: "MAGNETIC • FIELDS",
    bg: "#F8FAFC",
    factory: createMagnetShiftGame,
  },
  {
    id: "glider",
    title: "Paper Glider & Fan",
    tamil: "காற்றுப் பயணம்",
    tag: "AERO • LIFT & WIND",
    bg: "#BAE6FD",
    factory: createPaperGliderGame,
  },
  {
    id: "chain",
    title: "Chain Reaction Box",
    tamil: "சங்கிலித் தொடர்",
    tag: "MOMENTUM • SANDBOX",
    bg: "#FFFBEB",
    factory: createChainReactionGame,
  },
];

const state = loadState();
setMuted(!state.settings.sound);

let activeGame = null;
let instance = null;
let activeLevel = 1;
let rafId = null;
let lastTs = 0;
let transform = { scale: 1, offX: 0, offY: 0, dpr: 1, cssW: 360, cssH: 460 };
let toastTimer = null;

// DOM
const hubHeader = document.getElementById("hubHeader");
const gameHeader = document.getElementById("gameHeader");
const hubView = document.getElementById("hubView");
const gameView = document.getElementById("gameView");
const gamesGrid = document.getElementById("gamesGrid");
const totalStarsLabel = document.getElementById("totalStarsLabel");
const totalScoreLabel = document.getElementById("totalScoreLabel");

const soundToggleBtn = document.getElementById("soundToggleBtn");
const inGameSoundBtn = document.getElementById("inGameSoundBtn");
const backBtn = document.getElementById("backBtn");
const gameTitle = document.getElementById("gameTitle");
const levelSelectorBtn = document.getElementById("levelSelectorBtn");
const torchToggleBtn = document.getElementById("torchToggleBtn");
const restartBtn = document.getElementById("restartBtn");

const gameStatusBar = document.getElementById("gameStatusBar");
const gameControls = document.getElementById("gameControls");
const canvasStage = document.getElementById("canvasStage");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const screenFlashOverlay = document.getElementById("screenFlashOverlay");

const levelModal = document.getElementById("levelModal");
const levelModalTitle = document.getElementById("levelModalTitle");
const levelGrid = document.getElementById("levelGrid");
const closeLevelModal = document.getElementById("closeLevelModal");

const winModal = document.getElementById("winModal");
const winStars = document.getElementById("winStars");
const winTitle = document.getElementById("winTitle");
const winScore = document.getElementById("winScore");
const winReplayBtn = document.getElementById("winReplayBtn");
const winNextBtn = document.getElementById("winNextBtn");
const winMenuBtn = document.getElementById("winMenuBtn");

const toast = document.getElementById("toast");

function showToast(msg, ms = 3000) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), ms);
}

function triggerScreenFlash() {
  screenFlashOverlay.classList.remove("hidden");
  // Force reflow to restart animation cleanly on consecutive blinks
  void screenFlashOverlay.offsetWidth;
  screenFlashOverlay.style.animation = "none";
  void screenFlashOverlay.offsetWidth;
  screenFlashOverlay.style.animation = "";
  setTimeout(() => screenFlashOverlay.classList.add("hidden"), 230);
}

function syncSoundUI() {
  const on = state.settings.sound;
  document.querySelectorAll(".sound-on").forEach((el) => el.classList.toggle("hidden", !on));
  document.querySelectorAll(".sound-off").forEach((el) => el.classList.toggle("hidden", on));
}

function toggleSound() {
  state.settings.sound = !state.settings.sound;
  setMuted(!state.settings.sound);
  saveState(state);
  syncSoundUI();
  if (state.settings.sound) playClick();
}

function starsHtml(n, max = 3) {
  let s = "";
  for (let i = 0; i < max; i++) s += i < n ? "★" : `<span class="dim">★</span>`;
  return s;
}

function renderHub() {
  totalStarsLabel.textContent = `Total Stars: ${getTotalStars(state)} / 48`;
  totalScoreLabel.textContent = `Best: ${getTotalBestScore(state).toLocaleString()}`;

  gamesGrid.innerHTML = GAMES.map((g) => {
    const gs = state.games[g.id];
    const stars = getGameStars(state, g.id);
    const badge = Math.min(3, Math.ceil(stars / 3));
    return `
      <article class="game-card">
        <div class="card-top ${g.id}">
          <h2 class="card-title">${g.title}</h2>
          <div class="card-tamil">${g.tamil}</div>
          <span class="card-tag">${g.tag}</span>
        </div>
        <div class="card-art">${CARD_ART[g.id]}</div>
        <div class="card-foot">
          <div class="card-meta">
            <span>Lvl ${gs.unlocked}/4</span>
            <span class="card-stars">${starsHtml(badge, 3)}</span>
          </div>
          <button class="play-btn" type="button" data-play="${g.id}">PLAY</button>
        </div>
      </article>
    `;
  }).join("");
}

function resizeCanvas() {
  if (!instance) return;
  const rect = canvasStage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const scale = Math.min(rect.width / instance.logicalWidth, rect.height / instance.logicalHeight);
  const offX = (rect.width - instance.logicalWidth * scale) / 2;
  const offY = (rect.height - instance.logicalHeight * scale) / 2;
  transform = { scale, offX, offY, dpr, cssW: rect.width, cssH: rect.height };
}

function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - transform.offX) / transform.scale,
    y: (clientY - rect.top - transform.offY) / transform.scale,
  };
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startLoop() {
  stopLoop();
  lastTs = performance.now();
  const tick = (ts) => {
    if (!instance) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    instance.update(dt);

    ctx.setTransform(transform.dpr, 0, 0, transform.dpr, 0, 0);
    ctx.fillStyle = activeGame ? activeGame.bg : "#0B1020";
    ctx.fillRect(0, 0, transform.cssW, transform.cssH);

    ctx.save();
    ctx.translate(transform.offX, transform.offY);
    ctx.scale(transform.scale, transform.scale);
    ctx.beginPath();
    ctx.rect(0, 0, instance.logicalWidth, instance.logicalHeight);
    ctx.clip();
    instance.render();
    ctx.restore();

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function backToHub() {
  stopLoop();
  if (activeGame?.id === "echo") disableTorchSync();
  activeGame = null;
  instance = null;
  hubHeader.classList.remove("hidden");
  gameHeader.classList.add("hidden");
  hubView.classList.add("active");
  gameView.classList.remove("active");
  renderHub();
}

function launchGame(gameId, lvl = null) {
  const meta = GAMES.find((g) => g.id === gameId);
  if (!meta) return;
  playClick();
  activeGame = meta;

  const api = {
    setBanner(html) { gameStatusBar.innerHTML = html; },
    setControls(html, onClick) {
      gameControls.innerHTML = html;
      gameControls.querySelectorAll("button[data-act]").forEach((btn) => {
        btn.addEventListener("click", () => onClick(btn.dataset.act));
      });
    },
    screenFlash: triggerScreenFlash,
    onWin({ stars, score, title }) {
      recordWin(state, meta.id, activeLevel, stars, score, instance.totalLevels);
      winStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      winTitle.textContent = title || "Stage Cleared!";
      winScore.textContent = `Score: ${score.toLocaleString()}`;
      winNextBtn.textContent = activeLevel < instance.totalLevels ? "Next Level" : "Done";
      winModal.classList.remove("hidden");
    },
    onLose({ message }) {
      showToast(message || "Try again!", 2600);
    },
  };

  instance = meta.factory(ctx, api);
  activeLevel = lvl ?? Math.min(instance.totalLevels, state.games[meta.id].unlocked || 1);

  hubHeader.classList.add("hidden");
  gameHeader.classList.remove("hidden");
  hubView.classList.remove("active");
  gameView.classList.add("active");
  canvasStage.style.background = meta.bg;

  gameTitle.textContent = meta.title;
  levelSelectorBtn.textContent = `Level ${activeLevel}/${instance.totalLevels}`;
  // Flashlight Sync toggle visible ONLY inside Echo Pulse
  torchToggleBtn.classList.toggle("hidden", meta.id !== "echo");
  torchToggleBtn.classList.toggle("active", getTorchStatus().enabled && meta.id === "echo");

  instance.loadLevel(activeLevel - 1);
  requestAnimationFrame(() => {
    resizeCanvas();
    startLoop();
  });
}

// Event Listeners
gamesGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-play]");
  if (btn) launchGame(btn.dataset.play);
});

soundToggleBtn.addEventListener("click", toggleSound);
inGameSoundBtn.addEventListener("click", toggleSound);
backBtn.addEventListener("click", backToHub);

restartBtn.addEventListener("click", () => {
  if (!instance) return;
  playClick();
  instance.loadLevel(activeLevel - 1);
});

torchToggleBtn.addEventListener("click", async () => {
  const status = getTorchStatus();
  if (status.enabled) {
    disableTorchSync();
    torchToggleBtn.classList.remove("active");
    showToast("Phone Flash Sync turned off.");
  } else {
    const res = await enableTorchSync();
    torchToggleBtn.classList.add("active");
    showToast(res.message, 3400);
  }
});

levelSelectorBtn.addEventListener("click", () => {
  if (!activeGame || !instance) return;
  const gs = state.games[activeGame.id];
  levelModalTitle.textContent = `${activeGame.title} — Levels`;
  let html = "";
  for (let i = 1; i <= instance.totalLevels; i++) {
    const unlocked = i <= (gs.unlocked || 1);
    const stars = Number(gs.stars[i] || 0);
    html += `
      <button class="level-tile${i === activeLevel ? " current" : ""}${unlocked ? "" : " locked"}"
              type="button" data-lvl="${i}" ${unlocked ? "" : "disabled"}>
        <span class="level-num">${unlocked ? `Level ${i}` : "Locked"}</span>
        <span class="level-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>
      </button>
    `;
  }
  levelGrid.innerHTML = html;
  levelModal.classList.remove("hidden");
});

closeLevelModal.addEventListener("click", () => levelModal.classList.add("hidden"));
levelModal.addEventListener("click", (e) => { if (e.target === levelModal) levelModal.classList.add("hidden"); });
levelGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-lvl]");
  if (!btn || btn.disabled) return;
  levelModal.classList.add("hidden");
  activeLevel = Number(btn.dataset.lvl);
  levelSelectorBtn.textContent = `Level ${activeLevel}/${instance.totalLevels}`;
  instance.loadLevel(activeLevel - 1);
});

winReplayBtn.addEventListener("click", () => {
  winModal.classList.add("hidden");
  instance.loadLevel(activeLevel - 1);
});
winNextBtn.addEventListener("click", () => {
  winModal.classList.add("hidden");
  if (activeLevel < instance.totalLevels) {
    activeLevel += 1;
    levelSelectorBtn.textContent = `Level ${activeLevel}/${instance.totalLevels}`;
    instance.loadLevel(activeLevel - 1);
  } else {
    backToHub();
  }
});
winMenuBtn.addEventListener("click", () => {
  winModal.classList.add("hidden");
  backToHub();
});

// Unified touch & mouse pointer events
canvas.addEventListener("pointerdown", (e) => {
  if (!instance) return;
  canvas.setPointerCapture?.(e.pointerId);
  const pt = toLogical(e.clientX, e.clientY);
  instance.onPointerDown(pt.x, pt.y);
});
canvas.addEventListener("pointermove", (e) => {
  if (!instance) return;
  const pt = toLogical(e.clientX, e.clientY);
  instance.onPointerMove(pt.x, pt.y);
});
canvas.addEventListener("pointerup", (e) => {
  if (!instance) return;
  const pt = toLogical(e.clientX, e.clientY);
  instance.onPointerUp(pt.x, pt.y);
});
canvas.addEventListener("pointercancel", (e) => {
  if (!instance) return;
  const pt = toLogical(e.clientX, e.clientY);
  instance.onPointerUp(pt.x, pt.y);
});

window.addEventListener("resize", () => { if (instance) resizeCanvas(); });

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

syncSoundUI();
renderHub();
