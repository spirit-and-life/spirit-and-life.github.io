// موسيقى كريسماس هادية في الخلفية: بتتولّد في المتصفح بالكامل (من غير ملفات ولا حقوق ولا نت)
// صوت علبة موسيقى + باد ناعم + باص خفيف على تتابع أكوردات هادي، والنغمات بتتغيّر شوية كل مرة

const KEY = 'ruh:music';
const BPM = 56;
// تتابع ٨ مازورات: C Am F G | C Em F G  (نغمات MIDI)
const BARS = [
  { r: 48, c: [60, 64, 67] }, { r: 45, c: [57, 60, 64] }, { r: 41, c: [53, 57, 60] }, { r: 43, c: [55, 59, 62] },
  { r: 48, c: [60, 64, 67] }, { r: 40, c: [55, 59, 64] }, { r: 41, c: [53, 57, 60] }, { r: 43, c: [55, 59, 62] },
];
const SCALE = [72, 74, 76, 79, 81, 84, 86]; // بنتاتونيك C في الأوكتاف الأعلى
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

let ctx = null, master = null, wet = null, timer = 0, playing = false, bar = 0, nextT = 0, melIdx = 2, btn = null, wantOn = true;

function impulse(c, secs = 3.2) {
  const n = Math.floor(c.sampleRate * secs); const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  return b;
}
function setup() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
  const conv = ctx.createConvolver(); conv.buffer = impulse(ctx); wet = ctx.createGain(); wet.gain.value = 0.55;
  wet.connect(conv); conv.connect(master); master.connect(comp); comp.connect(ctx.destination);
  master.dry = ctx.createGain(); master.dry.gain.value = 0.8; master.dry.connect(master);
  return true;
}
function out(g) { g.connect(master.dry); g.connect(wet); }

function bell(m, t, v) {
  const f = hz(m); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  [[1, 1], [2, 0.32], [3, 0.12], [4.2, 0.07]].forEach(([k, a]) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * k; const q = ctx.createGain(); q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + 2.7); });
  out(g);
}
function pad(notes, t, len, v) {
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760; const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 1.4); g.gain.setValueAtTime(v, t + len - 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len + 1.6);
  notes.forEach((m, i) => { [-4, 4].forEach((d) => { const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = hz(m); o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + len + 1.7); }); });
  lp.connect(g); out(g);
}
function bass(m, t, len, v) {
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m); const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(master.dry); o.start(t); o.stop(t + len + 0.1);
}

function scheduleBar(t0) {
  const B = BARS[bar % BARS.length]; const beat = 60 / BPM; const len = beat * 4; const j = () => (Math.random() - 0.5) * 0.014;
  pad(B.c.map((m) => m - 12), t0, len, 0.05); bass(B.r, t0, len * 0.9, 0.16);
  // أربيجيو خفيف (نغمتين في كل نبضة)
  const arp = [B.c[0] + 12, B.c[1] + 12, B.c[2] + 12, B.c[1] + 12];
  for (let i = 0; i < 8; i++) bell(arp[i % 4] + (i % 8 === 7 ? 12 : 0), t0 + i * beat / 2 + j(), 0.045 + (i % 2 ? 0 : 0.018));
  // لحن بسيط بيتحرك بخطوات صغيرة
  const slots = [0, 1.5, 2, 3]; slots.forEach((s, i) => {
    if (i && Math.random() < 0.35) return;
    melIdx = Math.max(0, Math.min(SCALE.length - 1, melIdx + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
    let n = SCALE[melIdx]; if (i === 0) { const ct = B.c.map((m) => m + 12).sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0]; n = ct; melIdx = Math.max(0, SCALE.findIndex((x) => x >= n - 1)); }
    bell(n, t0 + s * beat + j(), 0.11 - i * 0.012);
  });
  bar++;
}
function tick() {
  if (!ctx || !playing) return;
  while (nextT < ctx.currentTime + 1.2) { scheduleBar(Math.max(nextT, ctx.currentTime + 0.05)); nextT += (60 / BPM) * 4; }
}

async function start() {
  if (playing) return true;
  if (!ctx && !setup()) return false;
  try { await ctx.resume(); } catch (e) { return false; }
  playing = true; nextT = ctx.currentTime + 0.2; bar = 0; melIdx = 2;
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
  tick(); clearInterval(timer); timer = setInterval(tick, 400); paint(); return true;
}
function stop() {
  if (!ctx) return; playing = false; clearInterval(timer);
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
  setTimeout(() => { if (!playing && ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 1000); paint();
}
function paint() {
  if (!btn) return; btn.classList.toggle('on', playing); btn.textContent = playing ? '🎵' : '🔇';
  btn.setAttribute('aria-label', playing ? 'وقّف الموسيقى' : 'شغّل موسيقى الكريسماس'); btn.title = btn.getAttribute('aria-label');
}

export function initMusic() {
  if (btn) return;
  try { wantOn = localStorage.getItem(KEY) !== '0'; } catch (e) { wantOn = true; }
  btn = document.createElement('button'); btn.type = 'button'; btn.id = 'music'; btn.className = 'musicbtn'; document.body.appendChild(btn); paint();
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (playing) { wantOn = false; try { localStorage.setItem(KEY, '0'); } catch (x) { /* ignore */ } stop(); }
    else { wantOn = true; try { localStorage.removeItem(KEY); } catch (x) { /* ignore */ } await start(); }
  });
  // المتصفحات بتمنع الصوت قبل أول لمسة: أول لمسة في أي مكان بتشغّل الموسيقى (إلا لو المستخدم كان وقّفها)
  const first = async (e) => {
    if (e.target === btn || (btn && btn.contains(e.target))) return;
    if (!wantOn) { cleanup(); return; }
    if (await start()) cleanup();
  };
  const evs = ['pointerdown', 'keydown', 'touchend']; const cleanup = () => evs.forEach((n) => document.removeEventListener(n, first, true));
  evs.forEach((n) => document.addEventListener(n, first, true));
  // وقّف الصوت لما الصفحة تتخفي ورجّعه لما ترجع
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { if (playing) ctx.suspend().catch(() => {}); }
    else if (playing) ctx.resume().catch(() => {});
  });
}
