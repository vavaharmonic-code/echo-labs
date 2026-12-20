/* localStorage persistence for ECHO LABS */
const KEY = "echo_labs_state_v1";
export const GAME_IDS = ["echo", "magnet", "glider", "chain"];

function defaults() {
  const games = {};
  for (const id of GAME_IDS) {
    games[id] = { unlocked: 1, stars: {}, bestScores: {}, highScore: 0 };
  }
  return {
    games,
    settings: { sound: true, torchSync: false },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    const base = defaults();
    for (const id of GAME_IDS) {
      if (parsed.games && parsed.games[id]) {
        base.games[id] = {
          ...base.games[id],
          ...parsed.games[id],
          stars: { ...(parsed.games[id].stars || {}) },
          bestScores: { ...(parsed.games[id].bestScores || {}) },
        };
      }
    }
    if (parsed.settings) base.settings = { ...base.settings, ...parsed.settings };
    return base;
  } catch {
    return defaults();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export function recordWin(state, gameId, levelNum, stars, score, totalLevels) {
  const g = state.games[gameId];
  if (!g) return;
  if (stars > Number(g.stars[levelNum] || 0)) g.stars[levelNum] = stars;
  if (score > Number(g.bestScores[levelNum] || 0)) g.bestScores[levelNum] = score;
  g.highScore = Math.max(
    g.highScore || 0,
    Object.values(g.bestScores).reduce((a, b) => a + Number(b || 0), 0)
  );
  if (levelNum >= g.unlocked && levelNum < totalLevels) g.unlocked = levelNum + 1;
  saveState(state);
}

export function getGameStars(state, gameId) {
  const g = state.games[gameId];
  return g ? Object.values(g.stars).reduce((a, b) => a + Number(b || 0), 0) : 0;
}

export function getTotalStars(state) {
  return GAME_IDS.reduce((s, id) => s + getGameStars(state, id), 0);
}

export function getTotalBestScore(state) {
  return GAME_IDS.reduce((s, id) => s + Number(state.games[id]?.highScore || 0), 0);
}
