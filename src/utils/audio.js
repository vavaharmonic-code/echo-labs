/* Web Audio API synthesizer for ECHO LABS (echoes, bells, magnets, wind, dominoes, springs) */

let ctx = null;
let muted = false;

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

function getCtx() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = "sine", vol = 0.14, slideTo = null, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), now);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

function noiseBurst(dur = 0.18, vol = 0.09, cutoff = 1200, filterType = "bandpass", delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(cutoff, now);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start(now);
  src.stop(now + dur + 0.02);
}

// Echo Pulse
export function playEchoFire() {
  tone(880, 0.24, "sine", 0.14, 420);
  tone(880, 0.22, "sine", 0.06, 420, 0.14);
  tone(880, 0.18, "sine", 0.03, 420, 0.28);
}
export function playEchoBounce(idx = 0) {
  const f = Math.max(320, 740 - idx * 55);
  tone(f, 0.12, "sine", 0.09, f * 0.85);
}
export function playFoamAbsorb() {
  tone(160, 0.14, "triangle", 0.08, 80);
  noiseBurst(0.1, 0.04, 380, "lowpass");
}
export function playBellWin() {
  [783.99, 1174.66, 1567.98].forEach((n, i) => {
    tone(n, 0.72, "sine", 0.14, null, i * 0.07);
    tone(n * 2, 0.45, "triangle", 0.04, null, i * 0.07);
  });
}

// Magnet Shift
export function playMagnetToggle(mode) {
  if (mode === "N") tone(220, 0.18, "triangle", 0.12, 330);
  else if (mode === "S") tone(330, 0.18, "sawtooth", 0.08, 175);
  else tone(180, 0.07, "sine", 0.06, 130);
}
export function playMagnetHazard() {
  tone(140, 0.28, "sawtooth", 0.12, 48);
  noiseBurst(0.22, 0.1, 600, "lowpass");
}
export function playMagnetLaunch() {
  tone(260, 0.15, "triangle", 0.1, 480);
}

// Paper Glider & Fan
export function playWindWhoosh() {
  noiseBurst(0.36, 0.11, 950, "bandpass");
}
export function playFanAdjust() {
  noiseBurst(0.09, 0.06, 1100, "bandpass");
  tone(420, 0.05, "sine", 0.05, 520);
}
export function playGliderLaunch() {
  noiseBurst(0.28, 0.12, 700, "lowpass");
  tone(320, 0.18, "sine", 0.07, 640);
}

// Chain Reaction Box
export function playDominoClick(idx = 0) {
  const f = 460 + (idx % 6) * 65;
  tone(f, 0.055, "square", 0.06, f * 0.72);
  noiseBurst(0.035, 0.06, 2200, "bandpass");
}
export function playSpringBoing() {
  tone(190, 0.32, "sine", 0.14, 620);
  tone(290, 0.24, "triangle", 0.06, 510, 0.04);
}
export function playSwitchWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
    tone(n, 0.38, "triangle", 0.12, null, i * 0.08);
  });
}

// Shared
export function playClick() {
  tone(520, 0.04, "triangle", 0.06, 420);
}
export function playFail() {
  tone(260, 0.18, "triangle", 0.1, 150);
}
export function playWin() {
  playSwitchWin();
}
