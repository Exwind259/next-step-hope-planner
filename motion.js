/* Self-running atmosphere and scene changes. Offline. No dependencies. */
(function () {
  'use strict';
  const dust = document.getElementById('dust');
  const ctx = dust && dust.getContext ? dust.getContext('2d') : null;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  let raf = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let pointer = { x: 0, y: 0, on: false };
  const specks = [];
  const orbs = [];

  function palette() {
    const page = document.body.dataset.page || 'home';
    if (page === 'plan') {
      return [
        [20, 20, 24],
        [255, 122, 64],
        [40, 130, 220],
        [150, 90, 220],
        [20, 20, 24]
      ];
    }
    return [
      [255, 248, 236],
      [255, 225, 74],
      [126, 200, 255],
      [255, 106, 74],
      [210, 255, 196]
    ];
  }

  function seed() {
    specks.length = 0;
    orbs.length = 0;
    const count = Math.round(Math.min(140, Math.max(70, (width * height) / 18000)));
    for (let i = 0; i < count; i++) {
      specks.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.8 + 0.4,
        v: 0.012 + Math.random() * 0.045,
        drift: Math.random() * Math.PI * 2,
        wobble: 0.15 + Math.random() * 0.55,
        tone: Math.floor(Math.random() * 5),
        a: 0.15 + Math.random() * 0.55
      });
    }
    for (let i = 0; i < 7; i++) {
      orbs.push({
        x: Math.random(),
        y: Math.random(),
        r: 40 + Math.random() * 90,
        v: 0.008 + Math.random() * 0.02,
        drift: Math.random() * Math.PI * 2,
        tone: Math.floor(Math.random() * 5),
        a: 0.05 + Math.random() * 0.07
      });
    }
  }

  function resize() {
    if (!dust || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    dust.width = Math.round(width * dpr);
    dust.height = Math.round(height * dpr);
    dust.style.width = width + 'px';
    dust.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!specks.length) seed();
    draw(performance.now());
  }

  function draw(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const colors = palette();
    const t = now / 1000;
    const page = document.body.dataset.page || 'home';
    const dim = page === 'plan' ? 0.45 : 1;
    for (const orb of orbs) {
      const y = ((orb.y - t * orb.v) % 1 + 1) % 1;
      const x = orb.x + Math.sin(t * 0.22 + orb.drift) * 0.035;
      const px = x * width;
      const py = y * height;
      if (!Number.isFinite(px) || !Number.isFinite(py) || !Number.isFinite(orb.r)) continue;
      const [r, g, b] = colors[orb.tone];
      const grad = ctx.createRadialGradient(px, py, 0, px, py, orb.r);
      grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + (orb.a * dim) + ')');
      grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const speck of specks) {
      const sway = Math.sin(t * speck.wobble + speck.drift) * 0.02;
      let x = speck.x + sway;
      let y = ((speck.y - t * speck.v) % 1 + 1) % 1;
      if (pointer.on) {
        const dx = pointer.x - x * width;
        const dy = pointer.y - y * height;
        const dist = Math.hypot(dx, dy);
        if (dist < 180) {
          const pull = (1 - dist / 180) * 14;
          x += (dx / width) * (pull / 80);
          y += (dy / height) * (pull / 80);
        }
      }
      const [r, g, b] = colors[speck.tone];
      ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (speck.a * dim) + ')';
      ctx.beginPath();
      ctx.arc(x * width, y * height, speck.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(now) {
    draw(now);
    if (!reduced) raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    reduced = motionQuery.matches;
    resize();
    if (!reduced) raf = requestAnimationFrame(loop);
  }

  if (dust && ctx) {
    window.addEventListener('resize', () => {
      specks.length = 0;
      start();
    });
    window.addEventListener('pointermove', (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.on = true;
    }, { passive: true });
    motionQuery.addEventListener('change', start);
    start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    });
  }

  const KINDS = ['home', 'plan', 'card', 'forward', 'back'];
  let timer = 0;

  function clearMotion() {
    document.querySelectorAll('.vt-ghost').forEach((node) => node.remove());
    const main = document.getElementById('main');
    if (main) {
      KINDS.forEach((kind) => main.classList.remove('vt-' + kind));
      main.classList.remove('vt-live', 'go');
    }
    if (![...document.body.classList].includes('product')) return;
    if (!document.body.dataset.vt) return;
    delete document.body.dataset.vt;
  }

  function play(apply, kind) {
    const main = document.getElementById('main');
    clearTimeout(timer);
    clearMotion();
    const animate = main && kind && kind !== 'none' && kind !== 'soft' && !motionQuery.matches;
    let ghost = null;
    if (animate && main.childElementCount) {
      ghost = document.createElement('div');
      ghost.className = 'vt-ghost vt-' + kind;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.innerHTML = main.innerHTML;
      ghost.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      const rect = main.getBoundingClientRect();
      const top = Math.max(rect.top, 0);
      ghost.style.top = top + 'px';
      ghost.style.height = Math.max(window.innerHeight - top, 0) + 'px';
      document.body.appendChild(ghost);
    }
    apply();
    if (!animate) return;
    main.classList.add('vt-live', 'vt-' + kind);
    document.body.dataset.vt = kind;
    requestAnimationFrame(() => {
      main.classList.add('go');
      if (ghost) ghost.classList.add('go');
    });
    const done = () => {
      if (ghost && ghost.parentNode) ghost.remove();
      main.classList.remove('vt-live', 'go', 'vt-' + kind);
      if (document.body.dataset.vt === kind) delete document.body.dataset.vt;
    };
    timer = setTimeout(done, 1100);
  }

  window.NSStage = { play };
})();
