// تلج خفيف بينزل في كل الموقع (كانفس واحد فوق المحتوى، من غير ما يمنع اللمس)
import { reduce } from './ui.js';

export function initSnow() {
  if (reduce || document.getElementById('snow')) return;
  const cv = document.createElement('canvas'); cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, last = performance.now(), acc = 0;
  const N = 34; const fl = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 1.4 + Math.random() * 2.6, v: 14 + Math.random() * 22, w: Math.random() * 6, a: 0.5 + Math.random() * 0.45 }));
  const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  size(); addEventListener('resize', size);
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt; if (document.hidden || acc < 1 / 30) return; const d = acc; acc = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const f of fl) {
      f.y += f.v * d / H; f.w += d * 0.9; f.x += Math.sin(f.w) * 0.018 * d * 3 + 0.002 * d;
      if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); } if (f.x > 1.03) f.x = -0.03; else if (f.x < -0.03) f.x = 1.03;
      const x = f.x * W, y = f.y * H;
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(x, y, f.r, 0, 7);
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(70,130,190,.55)'; ctx.shadowBlur = 3; ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  };
  requestAnimationFrame(frame);
}
