/* Lightweight decorative snowfall for ATRIUM Studio. */
(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.id = 'studio-snow';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '20', display: 'none'
  });
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  document.body.append(canvas);
  let w = 0, h = 0, ratio = 1, flakes = [], frame = 0, last = 0;
  const rand = (min, max) => min + Math.random() * (max - min);
  function flake(initial = false) {
    const radius = rand(.8, 2.5);
    return {
      x: rand(0, w), y: initial ? rand(0, h) : -rand(4, 50),
      radius, speed: rand(14, 34) + radius * 3,
      sway: rand(6, 18), phase: rand(0, Math.PI * 2),
      spin: rand(.35, .85), alpha: rand(.22, .62),
      crystal: radius > 2.1 && Math.random() < .34
    };
  }
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(24, Math.min(90, Math.round(w * h / 18000)));
    flakes = Array.from({length: count}, () => flake(true));
  }
  function paint() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = '#fff6f6';
      if (f.crystal) {
        ctx.save();
        ctx.translate(f.x, f.y); ctx.rotate(f.phase);
        ctx.strokeStyle = '#fff6f6'; ctx.lineWidth = .7;
        ctx.beginPath();
        for (let i=0; i<3; i++) {
          const a = i * Math.PI / 3, r = f.radius + 1.6;
          ctx.moveTo(-Math.cos(a)*r,-Math.sin(a)*r);
          ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
        }
        ctx.stroke(); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < 1000 / 30) return;
    const dt = Math.min(elapsed / 1000, .1);
    last = now;
    for (let i=0; i<flakes.length; i++) {
      const f = flakes[i];
      f.y += f.speed * dt;
      f.phase += f.spin * dt;
      f.x += Math.sin(f.phase) * f.sway * dt;
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;
      if (f.y > h + 8) flakes[i] = flake();
    }
    paint();
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (motion.matches || document.hidden) {
      canvas.style.display = 'none';
      return;
    }
    canvas.style.display = 'block';
    resize(); paint();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('resize', () => { if (frame) { resize(); paint(); } }, {passive:true});
  document.addEventListener('visibilitychange', sync);
  if (motion.addEventListener) motion.addEventListener('change', sync);
  else if (motion.addListener) motion.addListener(sync);
  sync();
})();
