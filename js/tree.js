// شجرة الكريسماس: كل مشترك ليه شجرة 3D، وصحابه بيزيّنوها برسايل (كل رسالة بتتعلّق في زينة)
import { api } from './data.js';
import { ar } from './plan.js';
import { $, $$, esc, APP, S, avatar, first, toast, topbar, foot, timeAgo, vibrate, burst, reduce, ICON } from './ui.js';

export const ORNS = [
  { k: 'red', n: 'كرة حمرا' }, { k: 'gold', n: 'كرة دهبي' }, { k: 'blue', n: 'كرة زرقا' }, { k: 'silver', n: 'كرة فضي' }, { k: 'star', n: 'نجمة' },
  { k: 'gift', n: 'هدية' }, { k: 'bell', n: 'جرس' }, { k: 'candy', n: 'عصاية حلوى' }, { k: 'heart', n: 'قلب' }, { k: 'sock', n: 'شراب' },
];
const KINDS = ORNS.map((o) => o.k);
const MAXLEN = 300;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

// ---------------------------------------------------------------- رسم الزينة (سبرايت جاهز لكل نوع)
const SPR = {}; const GLOW = {}; const URLS = {};
function sprite(k) {
  if (SPR[k]) return SPR[k];
  const c = document.createElement('canvas'); c.width = 96; c.height = 112; const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#E8C766'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(48, 2); g.lineTo(48, 24); g.stroke();
  g.translate(48, 64);
  const lin = (y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const ball = (c1, c2, c3) => {
    const gr = g.createRadialGradient(-12, -14, 4, 0, 0, 36); gr.addColorStop(0, c1); gr.addColorStop(.45, c2); gr.addColorStop(1, c3);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
    g.fillStyle = '#E8C766'; g.fillRect(-9, -42, 18, 11); g.fillStyle = '#B88A1E'; g.fillRect(-9, -33, 18, 2);
    g.fillStyle = 'rgba(255,255,255,.78)'; g.beginPath(); g.ellipse(-13, -14, 8, 5, -0.7, 0, 7); g.fill();
  };
  if (k === 'red') ball('#ff9a9a', '#e4202b', '#7d0b13');
  else if (k === 'gold') ball('#fff4bd', '#f0b429', '#9a6608');
  else if (k === 'blue') ball('#c9ecff', '#3a7fc4', '#0b2a60');
  else if (k === 'silver') ball('#ffffff', '#cdd7e3', '#66788f');
  else if (k === 'star') {
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 40; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } g.closePath();
    g.fillStyle = lin(-36, 44, '#fff0a8', '#f0a91c'); g.fill(); g.strokeStyle = '#a8730a'; g.lineWidth = 2.5; g.stroke();
  } else if (k === 'gift') {
    g.fillStyle = lin(-10, 34, '#f04a55', '#a8101b'); g.fillRect(-28, -10, 56, 44);
    g.fillStyle = '#c4121f'; g.fillRect(-32, -22, 64, 15); g.fillStyle = '#f2c14a'; g.fillRect(-6, -22, 12, 56);
    g.strokeStyle = '#f2c14a'; g.lineWidth = 6; g.beginPath(); g.ellipse(-11, -30, 11, 7, -0.5, 0, 7); g.ellipse(11, -30, 11, 7, 0.5, 0, 7); g.stroke();
  } else if (k === 'bell') {
    g.beginPath(); g.moveTo(-32, 26); g.quadraticCurveTo(-32, -36, 0, -36); g.quadraticCurveTo(32, -36, 32, 26); g.closePath();
    g.fillStyle = lin(-36, 28, '#ffe58a', '#c98d12'); g.fill(); g.strokeStyle = '#8c5c05'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#e0a82a'; g.fillRect(-37, 24, 74, 9); g.fillStyle = '#8c5c05'; g.beginPath(); g.arc(0, 40, 7, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-14, -8, 5, 14, 0.2, 0, 7); g.fill();
  } else if (k === 'candy') {
    const path = () => { g.beginPath(); g.moveTo(16, 46); g.lineTo(16, -10); g.arc(-4, -10, 20, 0, Math.PI, true); };
    g.lineWidth = 17; g.strokeStyle = '#fff'; path(); g.stroke();
    g.strokeStyle = '#e4202b'; g.setLineDash([9, 11]); path(); g.stroke(); g.setLineDash([]);
  } else if (k === 'heart') {
    g.beginPath(); g.moveTo(0, 36); g.bezierCurveTo(-52, 0, -34, -42, 0, -16); g.bezierCurveTo(34, -42, 52, 0, 0, 36); g.closePath();
    g.fillStyle = lin(-30, 36, '#ff7b86', '#b5121f'); g.fill(); g.strokeStyle = '#7d0b13'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-18, -14, 8, 5, -0.8, 0, 7); g.fill();
  } else if (k === 'sock') {
    g.beginPath(); g.moveTo(-17, -22); g.lineTo(17, -22); g.lineTo(17, 12); g.quadraticCurveTo(44, 12, 40, 32); g.quadraticCurveTo(38, 42, 26, 42); g.lineTo(-8, 42); g.quadraticCurveTo(-17, 42, -17, 32); g.closePath();
    g.fillStyle = lin(-22, 42, '#f04a55', '#a8101b'); g.fill(); g.strokeStyle = '#7d0b13'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(-21, -36, 42, 16, 7) : g.rect(-21, -36, 42, 16); g.fill(); g.strokeStyle = '#c9d6e3'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#f2c14a'; g.beginPath(); g.arc(-4, 28, 5, 0, 7); g.fill();
  }
  return (SPR[k] = c);
}
const sprURL = (k) => URLS[k] || (URLS[k] = sprite(k).toDataURL());
function glow(col) {
  if (GLOW[col]) return GLOW[col];
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
  const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, '#fff'); gr.addColorStop(.22, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return (GLOW[col] = c);
}
const LIGHT_COLS = ['#ff5a5a', '#ffd34d', '#58b9ff', '#7dffb0', '#fff4d6'];

// ---------------------------------------------------------------- المشهد 3D (كانفس 2D بإسقاط منظور، من غير مكتبات)
const TIERS = [
  { b: -0.9, a: -0.05, R: 1.05, c: [22, 88, 56] }, { b: -0.5, a: 0.35, R: 0.85, c: [27, 101, 62] },
  { b: -0.1, a: 0.72, R: 0.65, c: [32, 114, 69] }, { b: 0.28, a: 1.08, R: 0.45, c: [38, 127, 77] },
];
const NS = 22; const D = 5.4; const PITCH = 0.25; const YC = 0.06;
const envR = (y) => { let r = 0.05; for (const T of TIERS) if (y >= T.b - 0.02 && y <= T.a) r = Math.max(r, T.R * (T.a - y) / (T.a - T.b)); return r * 0.94; };
const LDIR = (() => { const v = [-0.45, 0.75, 0.55]; const l = Math.hypot(...v); return v.map((x) => x / l); })();

function buildFaces() {
  const F = [];
  const add = (pts, base, snow) => {
    const [a, b, c] = pts; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((x) => x / l);
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;
    if (n[0] * cx + n[2] * cz < 0) n = n.map((x) => -x);
    F.push({ pts, n, base, snow, cen: [cx, pts.reduce((s, p) => s + p[1], 0) / pts.length, cz] });
  };
  TIERS.forEach((T, ti) => {
    const h = T.a - T.b; const apex = [0, T.a, 0]; const M = [], P = [];
    for (let j = 0; j < NS; j++) {
      const ang = (j / NS) * Math.PI * 2; const odd = j % 2; const co = Math.cos(ang), si = Math.sin(ang);
      M.push([co * T.R * 0.5, T.b + h * 0.5, si * T.R * 0.5]);
      const rr = T.R * (odd ? 0.84 : 1); P.push([co * rr, T.b + (odd ? 0.07 : 0), si * rr]);
    }
    for (let j = 0; j < NS; j++) {
      const j1 = (j + 1) % NS; const k = 0.88 + 0.24 * hash(ti + ':' + j); const base = T.c.map((x) => x * k);
      add([apex, M[j], M[j1]], base, 0);
      add([M[j], M[j1], P[j1], P[j]], base, hash('s' + ti + ':' + j) > 0.78 ? 0.16 : 0);
    }
  });
  const TR = 8;
  for (let j = 0; j < TR; j++) {
    const a0 = (j / TR) * Math.PI * 2, a1 = ((j + 1) / TR) * Math.PI * 2; const r = 0.15;
    add([[Math.cos(a0) * r, -1.2, Math.sin(a0) * r], [Math.cos(a1) * r, -1.2, Math.sin(a1) * r], [Math.cos(a1) * r, -0.86, Math.sin(a1) * r], [Math.cos(a0) * r, -0.86, Math.sin(a0) * r]], [96, 62, 38], 0);
  }
  return F;
}
const FACES = buildFaces();
// زينة ثابتة بسيطة: كور صغيرة + نجمة فوق + أنوار + إكليل دهبي
const BASE_BALLS = [[0.7, -0.62, 'red'], [2.6, -0.68, 'gold'], [4.4, -0.55, 'blue'], [1.5, -0.2, 'gold'], [3.4, -0.1, 'red'], [5.4, -0.15, 'silver'], [0.3, 0.3, 'blue'], [2.2, 0.4, 'red'], [4.2, 0.5, 'gold']];
const LIGHTS = Array.from({ length: 44 }, (_, i) => { const s = (i + 0.5) / 44; const y = 0.98 - s * 1.74; return { y, a: s * 7.2 * Math.PI * 2 + 0.6, ph: i * 1.7, col: i % 5 }; });
const GARLAND = Array.from({ length: 150 }, (_, i) => { const s = i / 149; const y = 0.96 - s * 1.72; return { y, a: s * 4.6 * Math.PI * 2 + 2 }; });
const STAR = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.07 : 0.17; const a = -Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r]; });

function ornPos(i) {
  const t = (i * 0.6180339887 + 0.13) % 1; const y = -0.78 + (0.1 + 0.82 * t) * 1.62; const a = i * 2.39996323 + 0.5;
  const r = envR(y) * 0.97 + 0.03; return [Math.cos(a) * r, y, Math.sin(a) * r];
}

export function treeScene(cv, { onTap } = {}) {
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, raf = 0, alive = true, last = performance.now(), dirty = true;
  const st = { rot: 0.7, vel: 0.35, drag: false, lx: 0, lt: 0, moved: 0, t0: 0, orn: [], born: new Map(), me: '', focus: '', focusAt: 0 };
  let hits = []; const snow = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2, v: 0.03 + Math.random() * 0.06, w: Math.random() * 6, f: Math.random() < 0.35 }));
  const resize = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); dirty = true; };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null; ro && ro.observe(cv); resize();

  function render(now, dt) {
    if (!W) return;
    const t = now / 1000; const cy = Math.cos(st.rot), sy = Math.sin(st.rot), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    const f = 0.32 * H * D; const cx0 = W / 2, cy0 = H * 0.53;
    const tr = (x, y, z) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; return [X, y * cp - Z * sp, y * sp + Z * cp]; };
    const pj = (X, Y, Z) => { const s = f / (D - Z); return [cx0 + X * s, cy0 - Y * s, s]; };
    const P = (x, y, z) => { const q = tr(x, y - YC, z); return pj(q[0], q[1], q[2]).concat(q[2]); }; // [sx, sy, scale, depth]
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    // ثلج بعيد
    ctx.fillStyle = '#fff';
    for (const p of snow) { if (p.f) continue; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r * 0.8, 0, 7); ctx.fill(); }
    // الأرض (تلج) وظل
    const g0 = P(0, -1.2, 0); const rx = 1.55 * g0[2];
    ctx.globalAlpha = 1; let gr = ctx.createRadialGradient(g0[0], g0[1], rx * 0.1, g0[0], g0[1], rx);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, 'rgba(206,230,246,.6)'); gr.addColorStop(1, 'rgba(206,230,246,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(g0[0], g0[1], rx, rx * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(6,26,51,.28)'; ctx.beginPath(); ctx.ellipse(g0[0], g0[1] - rx * 0.02, rx * 0.5, rx * 0.12, 0, 0, 7); ctx.fill();

    const items = []; hits = [];
    // أوجه الشجرة
    for (const fc of FACES) {
      const n = tr(fc.n[0], fc.n[1], fc.n[2]); const q = tr(fc.cen[0], fc.cen[1] - YC, fc.cen[2]);
      if (n[0] * -q[0] + n[1] * -q[1] + n[2] * (D - q[2]) < 0) continue; // وش ورا (مش باين)
      const pts = fc.pts.map((p) => P(p[0], p[1], p[2])); const c = P(fc.cen[0], fc.cen[1], fc.cen[2]);
      const lam = Math.max(0, n[0] * LDIR[0] + n[1] * LDIR[1] + n[2] * LDIR[2]); const it = Math.min(1.45, 0.4 + 0.95 * lam);
      let r = fc.base[0] * it, g = fc.base[1] * it, b = fc.base[2] * it;
      if (fc.snow) { r += (235 - r) * fc.snow; g += (245 - g) * fc.snow; b += (250 - b) * fc.snow; }
      items.push({ z: c[3], k: 0, pts, col: `rgb(${r | 0},${g | 0},${b | 0})` });
    }
    // إكليل دهبي
    let prev = null;
    for (const gp of GARLAND) {
      const r = envR(gp.y) + 0.045; const p = P(Math.cos(gp.a) * r, gp.y, Math.sin(gp.a) * r);
      if (prev) items.push({ z: (p[3] + prev[3]) / 2 + 0.06, k: 1, a: prev, b: p });
      prev = p;
    }
    // أنوار
    for (const L of LIGHTS) {
      const r = envR(L.y) + 0.06; const p = P(Math.cos(L.a) * r, L.y, Math.sin(L.a) * r);
      items.push({ z: p[3] + 0.08, k: 2, p, img: glow(LIGHT_COLS[L.col]), al: reduce ? 0.9 : 0.5 + 0.5 * Math.sin(t * 2.6 + L.ph), sz: 0.075 });
    }
    // كور صغيرة ثابتة
    for (const [a, y, k] of BASE_BALLS) {
      const r = envR(y) * 0.97 + 0.03; const p = P(Math.cos(a) * r, y, Math.sin(a) * r);
      items.push({ z: p[3] + 0.1, k: 3, p, img: sprite(k), sz: 0.12, hang: 0 });
    }
    // الزينة اللي اتكتبت (رسايل)
    const n = st.orn.length; const base = Math.max(0.15, Math.min(0.25, 0.26 - n * 0.0011));
    st.orn.forEach((o, i) => {
      const w = ornPos(i); const p = P(w[0], w[1], w[2]); let sc = 1;
      const b = st.born.get(o.id); if (b != null) { const u = (now - b) / 520; if (u < 0) return; if (u < 1) { const c1 = 1.70158; sc = 1 + (c1 + 1) * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); } }
      items.push({ z: p[3] + 0.16, k: 3, p, img: sprite(KINDS.includes(o.k) ? o.k : 'red'), sz: base * Math.max(0.01, sc), hang: 1, id: o.id, mine: st.me && o.id.startsWith(st.me + '_'), focus: st.focus === o.id && now - st.focusAt < 2600 });
    });
    // نجمة القمة
    const sp0 = P(0, 1.26, 0); items.push({ z: sp0[3] + 0.3, k: 4, p: sp0 });
    items.sort((a, b) => a.z - b.z);

    for (const it of items) {
      if (it.k === 0) { ctx.beginPath(); ctx.moveTo(it.pts[0][0], it.pts[0][1]); for (let i = 1; i < it.pts.length; i++) ctx.lineTo(it.pts[i][0], it.pts[i][1]); ctx.closePath(); ctx.fillStyle = it.col; ctx.strokeStyle = it.col; ctx.lineWidth = 0.8; ctx.globalAlpha = 1; ctx.fill(); ctx.stroke(); }
      else if (it.k === 1) { ctx.globalAlpha = 1; ctx.strokeStyle = '#f0c75a'; ctx.lineWidth = Math.max(1.2, it.a[2] * 0.016); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(it.a[0], it.a[1]); ctx.lineTo(it.b[0], it.b[1]); ctx.stroke(); }
      else if (it.k === 2) { const s = it.p[2] * it.sz; ctx.globalAlpha = Math.max(0, it.al); ctx.drawImage(it.img, it.p[0] - s, it.p[1] - s, s * 2, s * 2); }
      else if (it.k === 3) {
        const w = it.p[2] * it.sz; const h = w * 112 / 96; ctx.globalAlpha = 1;
        if (it.mine || it.focus) { const gs = w * (it.focus ? 3.4 : 2.4); ctx.globalAlpha = it.focus ? 0.9 : 0.55; ctx.drawImage(glow('#ffd34d'), it.p[0] - gs / 2, it.p[1] + h * 0.1 - gs / 2, gs, gs); ctx.globalAlpha = 1; }
        const top = it.p[1] - (it.hang ? h * 0.22 : h * 0.1);
        ctx.drawImage(it.img, it.p[0] - w / 2, top, w, h);
        if (it.id) hits.push({ id: it.id, x: it.p[0], y: top + h * 0.55, r: Math.max(13, w * 0.62) });
      } else if (it.k === 4) {
        const sx = it.p[0], sy2 = it.p[1], s = it.p[2]; const pulse = reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 2);
        ctx.globalAlpha = 0.9 * pulse; const gs = s * 0.9; ctx.drawImage(glow('#ffd34d'), sx - gs / 2, sy2 - gs / 2, gs, gs);
        // نجمة بسمك صغير: وشّين (الأبعد الأول) وبتلف مع الشجرة
        const faces = [-0.035, 0.035].map((dz) => ({ dz, pts: STAR.map(([x, y]) => P(x, 1.26 + y, dz)) })).sort((a, b) => a.pts[0][3] - b.pts[0][3]);
        for (const fc of faces) {
          ctx.beginPath(); fc.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
          ctx.globalAlpha = 1; ctx.fillStyle = fc.dz > 0 ? '#ffe58a' : '#f2b636'; ctx.strokeStyle = '#b8801a'; ctx.lineWidth = 1; ctx.fill(); ctx.stroke();
        }
      }
    }
    // ثلج قدّام
    ctx.fillStyle = '#fff';
    for (const p of snow) { if (!p.f) continue; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!alive) return; if (!cv.isConnected) { api_destroy(); return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    const anim = !reduce;
    if (!st.drag) { const target = anim ? 0.22 : 0; st.vel += (target - st.vel) * Math.min(1, dt * 1.6); if (Math.abs(st.vel) > 0.002) { st.rot += st.vel * dt; dirty = true; } }
    if (anim) { for (const p of snow) { p.y += p.v * dt; p.w += dt; p.x += Math.sin(p.w) * 0.01 * dt * 8; if (p.y > 1.02) { p.y = -0.02; p.x = Math.random(); } } dirty = true; }
    if (st.born.size) { dirty = true; for (const [k, v] of st.born) if (now - v > 700) st.born.delete(k); }
    if (st.focus && now - st.focusAt < 2800) dirty = true;
    if (dirty) { dirty = false; render(now, dt); }
  }
  const down = (e) => { st.drag = true; st.moved = 0; st.lx = e.clientX; st.lt = performance.now(); st.vel = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } };
  const move = (e) => { if (!st.drag) return; const dx = e.clientX - st.lx; st.lx = e.clientX; st.moved += Math.abs(dx); const now = performance.now(); const dtm = Math.max(8, now - st.lt) / 1000; st.lt = now; st.rot += dx * 0.012; st.vel = Math.max(-4, Math.min(4, (dx * 0.012) / dtm)); dirty = true; };
  const up = (e) => {
    if (!st.drag) return; st.drag = false;
    if (st.moved < 7) {
      const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; let best = null;
      for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (Math.hypot(h.x - x, h.y - y) <= h.r) { best = h; break; } }
      if (best && onTap) onTap(best.id);
    }
  };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { st.drag = false; });
  const api_destroy = () => { alive = false; cancelAnimationFrame(raf); ro && ro.disconnect(); };
  raf = requestAnimationFrame(frame);
  return {
    destroy: api_destroy,
    setMe(id) { st.me = id; dirty = true; },
    setOrn(list, animate) {
      const had = new Set(st.orn.map((o) => o.id)); st.orn = [...list].sort((a, b) => a.at - b.at); const now = performance.now(); let i = 0;
      st.orn.forEach((o) => { if (!had.has(o.id)) { st.born.set(o.id, now + (animate === 'stagger' ? Math.min(i++, 40) * 35 : 0)); } });
      dirty = true;
    },
    spotlight(id) { st.focus = id; st.focusAt = performance.now(); dirty = true; },
  };
}

// ---------------------------------------------------------------- الصفحة
let seq = 0; let scene = null; let draft = { text: '', k: 'red', name: true, pub: false };
const norm = (s) => String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const SUB = '«وَالنُّورُ يُضِيءُ فِي الظُّلْمَةِ» (يوحنا ١: ٥)';

export function treeCardHTML() {
  return `<a class="card cta treecta" href="#/tree"><span class="ei">🎄</span><span class="grow"><b>شجرة الكريسماس</b><small>زيّن شجرة صاحبك بكلمة حلوة، وشوف شجرتك بتتملي</small></span>${ICON.back}</a>`;
}

function msgModal(m, from, ornK) {
  const el = document.createElement('div'); el.className = 'modal';
  el.innerHTML = `<div class="box tmodal"><img class="tm-orn" alt="" src="${sprURL(KINDS.includes(ornK) ? ornK : 'red')}"><p class="tm-text">${esc(m.text)}</p><p class="tm-from">${from}</p><div class="actions"><button class="btn ghost" id="tmx">قفل</button></div></div>`;
  document.body.appendChild(el); const close = () => el.remove(); $('#tmx', el).onclick = close; el.onclick = (e) => { if (e.target === el) close(); };
}

export async function vTree(arg) {
  const my = ++seq; if (scene) { scene.destroy(); scene = null; }
  const me = S.me; for (let i = 0; i < 20 && !S.users.length; i++) await sleep(150);
  if (my !== seq) return;
  const owner = arg && arg !== me.id ? arg : me.id; const mineTree = owner === me.id;
  const ownerU = mineTree ? me : S.users.find((u) => u.id === owner);
  if (!ownerU) { location.hash = '#/tree'; return; }
  const head = `${topbar()}<div class="hello"><h1>شجرة الكريسماس 🎄</h1><p>${SUB}</p></div>`;
  const pickerHTML = `<section class="card tfind"><h2>زيّن شجرة صاحبك 🎁</h2><p class="sub">اختار صاحبك واكتب له رسالة، وهتتعلّق زينة على شجرته.</p>
    <div class="field"><input id="tq" placeholder=" " autocomplete="off" maxlength="40"><label for="tq">دوّر على اسم صاحبك</label></div><div id="tres" class="tres"></div></section>`;
  APP.innerHTML = `<div class="view">${head}${pickerHTML}<section class="card"><p class="muted" style="text-align:center">بنجهّز الشجرة… 🎄</p></section></div>`;
  wirePicker(me);
  let data = null; try { data = await api.treeLoad(owner); } catch (e) { console.error(e); }
  if (my !== seq || !location.hash.startsWith('#/tree')) return;
  const stage = $('.view', APP).lastElementChild;
  if (!data) { stage.outerHTML = `<section class="card empty" style="text-align:center"><div class="big">🎄</div><h2>مش قادر أحمّل الشجرة دلوقتي</h2><p class="sub">اتأكد من النت وجرّب تاني.</p><button class="btn primary block" id="tretry">جرّب تاني</button></section>`; $('#tretry').onclick = () => vTree(arg); return; }

  const orn = data.orn; const msgs = data.msgs; const myOrnId = `${me.id}_${owner}`; let already = orn.some((o) => o.id === myOrnId);
  const nameLine = (m) => (m.name ? `من ${esc(m.name)}` : 'من حد بيحبك 🤍');
  const count = `${ar(orn.length)} زينة`;
  const title = mineTree ? 'شجرتك' : `شجرة ${esc(ownerU.name)}`;
  const treeHTML = `<section class="card treebox-card"><div class="between"><h2>${title}</h2>${mineTree ? '' : '<a class="chip" href="#/tree">شجرتي</a>'}</div>
    <div class="treebox"><canvas id="tcv" aria-label="شجرة كريسماس 3D، اسحب بإصبعك عشان تلفّها، ودوس على أي زينة" role="img"></canvas></div>
    <p class="sub tcount" id="tcount" style="text-align:center">${orn.length ? `${count} على الشجرة` : mineTree ? 'لسه مفيش زينة… صحابك لما يكتبوا لك، الشجرة هتتملي ✨' : 'الشجرة لسه فاضية… كن أول واحد يزيّنها ✨'}</p></section>`;
  const composeHTML = () => already
    ? `<section class="card tcomp"><div style="text-align:center"><div class="big">✅</div><h2>انت زيّنت شجرة ${esc(first(ownerU.name))}</h2><p class="sub">اختار صاحب تاني من فوق وزيّن شجرته 🎄</p></div></section>`
    : `<section class="card tcomp"><h2>اكتب رسالتك لـ ${esc(first(ownerU.name))}</h2><p class="sub">الرسالة هتتعلّق في زينة على الشجرة.</p>
      <textarea id="tmsg" maxlength="${MAXLEN}" placeholder="كلمة حلوة، دعاء، أو آية… ">${esc(draft.text)}</textarea><div class="tlen"><span id="tlen">${ar(draft.text.length)}</span> / ${ar(MAXLEN)}</div>
      <h3 class="ch3" style="margin:10px 2px 6px">اختار الزينة</h3><div class="orns" role="radiogroup" aria-label="شكل الزينة">${ORNS.map((o) => `<button type="button" class="orn ${draft.k === o.k ? 'on' : ''}" data-k="${o.k}" role="radio" aria-checked="${draft.k === o.k}" aria-label="${o.n}"><img alt="" src="${sprURL(o.k)}"><span>${o.n}</span></button>`).join('')}</div>
      <label class="optrow"><input type="checkbox" id="tname" ${draft.name ? 'checked' : ''}><span>صاحب الشجرة يشوف اسمي</span></label>
      <label class="optrow"><input type="checkbox" id="tpub" ${draft.pub ? 'checked' : ''}><span>كل اللي في المستشفى يشوفوا الرسالة دي على الشجرة</span></label>
      <p class="hint">لو ما اخترتش حاجة منهم، الرسالة بتوصل لصاحب الشجرة بس من غير اسمك. والمسؤولين بيراجعوا الرسايل عشان تفضل كلها محبة 🤍</p>
      <button class="btn red block" id="tsend" style="margin-top:10px">علّق الزينة 🎄</button></section>`;
  const listHTML = () => { const rows = orn.filter((o) => msgs[o.id]).sort((a, b) => b.at - a.at); return rows.length ? `<h3 class="ch3" style="margin:16px 4px 8px">رسايلك</h3>${rows.map((o) => { const m = msgs[o.id]; return `<article class="card tmsg" data-id="${o.id}"><img alt="" src="${sprURL(KINDS.includes(o.k) ? o.k : 'red')}"><div class="grow"><p>${esc(m.text)}</p><small>${nameLine(m)} · ${timeAgo(o.at)}${m.pub ? ' · 🌍 الكل شايفها' : ''}</small></div></article>`; }).join('')}` : ''; };
  stage.outerHTML = `${treeHTML}<div id="tbottom">${mineTree ? listHTML() : composeHTML()}</div>${foot()}`;

  const cv = $('#tcv'); scene = treeScene(cv, { onTap: tap }); scene.setMe(me.id); scene.setOrn(orn, 'stagger');
  const sceneRef = scene;
  function tap(id) {
    vibrate(8); const o = orn.find((x) => x.id === id); if (!o) return; const m = msgs[id];
    if (m) return msgModal(m, nameLine(m), o.k);
    if (id.startsWith(me.id + '_')) return toast('دي زينتك ✨ والرسالة وصلت لصاحب الشجرة');
    toast('الرسالة دي خاصة لصاحب الشجرة بس 💌');
  }
  if (mineTree) { $$('.tmsg').forEach((a) => a.onclick = () => { const id = a.dataset.id; scene.spotlight(id); scrollTo({ top: $('#tcv').getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' }); const m = msgs[id]; const o = orn.find((x) => x.id === id); if (m && o) msgModal(m, nameLine(m), o.k); }); return; }
  wireCompose();
  function wireCompose() {
    const box = $('#tmsg'); if (!box) return;
    box.oninput = () => { draft.text = box.value; $('#tlen').textContent = ar(box.value.length); };
    $$('.orn').forEach((b) => b.onclick = () => { draft.k = b.dataset.k; $$('.orn').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); vibrate(8); });
    $('#tname').onchange = (e) => { draft.name = e.target.checked; }; $('#tpub').onchange = (e) => { draft.pub = e.target.checked; };
    $('#tsend').onclick = async () => {
      const text = box.value.trim(); if (text.length < 2) return toast('اكتب رسالتك الأول 🙂');
      if (!navigator.onLine) return toast('مفيش نت دلوقتي… اتصل بالنت وجرّب تاني');
      const b = $('#tsend'); b.disabled = true; b.textContent = 'بنعلّق الزينة…';
      let res = null; try { res = await api.treeSend(owner, { k: draft.k, text, showName: draft.name, pub: draft.pub }); }
      catch (e) { console.error(e); b.disabled = false; b.textContent = 'علّق الزينة 🎄'; return toast(e.code === 'exists' ? 'انت زيّنت الشجرة دي قبل كده' : e.code === 'blocked' ? 'الحساب موقوف دلوقتي' : 'حصلت مشكلة… جرّب تاني بعد شوية'); }
      if (my !== seq) return;
      const nowMs = Date.now(); orn.push({ id: myOrnId, k: draft.k, at: nowMs }); already = true; draft = { text: '', k: draft.k, name: draft.name, pub: draft.pub };
      sceneRef.setOrn(orn); sceneRef.spotlight(myOrnId); vibrate([12, 40, 12]); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 70);
      $('#tcount').textContent = `${ar(orn.length)} زينة على الشجرة`; $('#tbottom').innerHTML = composeHTML(); scrollTo({ top: $('#tcv').getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
      toast(res === 'queued' ? 'الزينة هتتعلّق أول ما النت يرجع 🎄' : `زيّنت شجرة ${first(ownerU.name)} 🎄`);
    };
  }
}

function wirePicker(me) {
  const inp = $('#tq'); const res = $('#tres'); if (!inp || !res) return;
  const draw = () => {
    const q = norm(inp.value); const all = S.users.filter((u) => u.id !== me.id && !u.blocked);
    if (!q) {
      const some = all.slice().sort((x, y) => String(x.name).localeCompare(String(y.name), 'ar')).slice(0, 14);
      res.className = 'tres tchips'; res.innerHTML = some.map((u) => `<button type="button" class="tp" data-id="${esc(u.id)}">${avatar(u.name, 30)}<span>${esc(first(u.name))}</span></button>`).join('');
    } else {
      const list = all.filter((u) => norm(u.name).includes(q)).slice(0, 8);
      res.className = 'tres'; res.innerHTML = list.length ? list.map((u) => `<button type="button" class="tp" data-id="${esc(u.id)}">${avatar(u.name, 34)}<span>${esc(u.name)}</span></button>`).join('') : '<p class="muted" style="text-align:center;margin-top:10px">مفيش حد بالاسم ده… جرّب كلمة تانية</p>';
    }
    $$('.tp', res).forEach((b) => b.onclick = () => { location.hash = '#/tree/' + b.dataset.id; });
  };
  inp.oninput = draw; draw();
}

// ---------------------------------------------------------------- تبويب المسؤولين: كل الرسايل ومين بعتها (ومسح أي رسالة)
export async function treeAdmin(el) {
  el.innerHTML = '<section class="card"><h2>شجرة الكريسماس 🎄</h2><p class="sub">كل الرسايل اللي المشتركين بعتوها على الشجر، ومين بعتها لمين. تقدر تمسح أي رسالة مش مناسبة (والراسل مش هيقدر يبعت لنفس الشخص تاني).</p><div id="tl"><p class="muted" style="text-align:center">بنحمّل…</p></div></section>';
  let rows = []; try { rows = await api.treeAll(); } catch (e) { console.error(e); $('#tl', el).innerHTML = '<p class="muted" style="text-align:center">مش قادر أحمّل الرسايل دلوقتي.</p>'; return; }
  for (let i = 0; i < 20 && !S.allUsers.length; i++) await sleep(150); // أسامي المشتركين بتوصل بعد فتح الصفحة بشوية
  const nm = (id, fb) => (S.allUsers.find((u) => u.id === id) || {}).name || fb || '—';
  let q = '';
  const draw = () => {
    const live = rows.filter((r) => !r.removed).length; const needle = norm(q);
    const list = rows.filter((r) => !needle || norm(`${nm(r.from, r.fromName)} ${nm(r.to)} ${r.text}`).includes(needle));
    $('#tl', el).innerHTML = `<div class="kpis" style="margin:10px 0"><div class="kpi"><b>${ar(live)}</b><span>رسالة على الشجر</span></div><div class="kpi"><b>${ar(new Set(rows.map((r) => r.from)).size)}</b><span>مشترك بعت</span></div><div class="kpi"><b>${ar(new Set(rows.map((r) => r.to)).size)}</b><span>شجرة اتزيّنت</span></div></div>
      <div class="field"><input id="tsrch" value="${esc(q)}" placeholder=" " autocomplete="off"><label for="tsrch">دوّر (اسم أو كلمة في الرسالة)</label></div>
      ${list.length ? list.map((r) => `<article class="card tadm ${r.removed ? 'gone' : ''}"><div class="between"><b>${esc(nm(r.from, r.fromName))} ← ${esc(nm(r.to))}</b><small class="sub">${r.at ? timeAgo(r.at) : ''}</small></div>
        <p class="tadm-text">${r.removed ? 'اتمسحت' : esc(r.text)}</p>
        <div class="between"><span class="sub">${r.removed ? '' : `${r.name ? '👤 الاسم ظاهر لصاحب الشجرة' : '🕶️ من غير اسم'} · ${r.pub ? '🌍 علنية للمستشفى' : '🔒 خاصة'}`}</span>${r.removed ? '' : `<button class="chip" data-rm="${esc(r.id)}" data-to="${esc(r.to)}">مسح</button>`}</div></article>`).join('') : '<p class="muted" style="text-align:center;margin-top:12px">مفيش رسايل لسه.</p>'}`;
    const s = $('#tsrch', el); s.oninput = () => { q = s.value; const pos = s.selectionStart; draw(); const n = $('#tsrch', el); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-rm]', el).forEach((b) => b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; b.style.color = 'var(--heart)'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'مسح'; b.style.color = ''; }, 3000); return; }
      b.disabled = true; try { await api.treeRemove(b.dataset.to, b.dataset.rm); const r = rows.find((x) => x.id === b.dataset.rm); if (r) { r.removed = true; r.text = ''; } toast('اتمسحت'); draw(); } catch (e) { console.error(e); b.disabled = false; toast('مقدرتش أمسحها… جرّب تاني'); }
    });
  };
  draw();
}
