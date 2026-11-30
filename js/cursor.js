'use strict';
(function () {

  const dot  = document.getElementById('cur-dot');
  const ring = document.getElementById('cur-ring');
  if (!dot || !ring) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.documentElement.classList.add('cursor-on');

  /* Spring state */
  let mx = 0, my = 0;
  let rx = 0, ry = 0;
  let vx = 0, vy = 0;
  const K = 0.10;   /* spring stiffness */
  const D = 0.78;   /* damping          */

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('mousedown', () => ring.classList.add('click'));
  document.addEventListener('mouseup',   () => ring.classList.remove('click'));
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = ''; ring.style.opacity = ''; });

  function tick() {
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';

    const fx = (mx - rx) * K;
    const fy = (my - ry) * K;
    vx = (vx + fx) * D;
    vy = (vy + fy) * D;
    rx += vx; ry += vy;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';

    requestAnimationFrame(tick);
  }
  tick();

  /* Hover targets */
  document.querySelectorAll('a, button, .t-tag, .proj-card, .skill-panel, .c-link, .btn, .exp-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('link'));
    el.addEventListener('mouseleave', () => ring.classList.remove('link'));
  });

  /* Magnetic pull on buttons */
  const PULL = 0.34;
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width  / 2);
      const dy = e.clientY - (r.top  + r.height / 2);
      btn.style.transform = `translate(${dx * PULL}px, ${dy * PULL}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.55s var(--spring)';
      btn.style.transform  = '';
      setTimeout(() => btn.style.transition = '', 560);
    });
  });

  /* Card spotlight — update --sx/--sy CSS vars */
  document.querySelectorAll('.hero-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--sx', ((e.clientX - r.left) / r.width  * 100) + '%');
      card.style.setProperty('--sy', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });

  /* Skill panel spotlight */
  document.querySelectorAll('.skill-panel').forEach(panel => {
    panel.addEventListener('mousemove', e => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', ((e.clientX - r.left) / r.width  * 100) + '%');
      panel.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });

  /* Project card spotlight */
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', ((e.clientX - r.left) / r.width  * 100) + '%');
      card.style.setProperty('--py', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });

  /* ── Cursor trail dots ─────────────────────────────────── */
  const TRAIL_COUNT = 8;
  const trail = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    const d = document.createElement('div');
    const size = 3 - i * 0.25;
    d.className = 'trail-dot';
    d.style.cssText =
      'width:' + size + 'px;height:' + size + 'px;' +
      'opacity:' + (0.35 - i * 0.04) + ';';
    document.body.appendChild(d);
    trail.push({ el: d, x: 0, y: 0 });
  }

  let trailMX = 0, trailMY = 0;
  document.addEventListener('mousemove', e => {
    trailMX = e.clientX; trailMY = e.clientY;
  }, { passive: true });

  (function trailTick() {
    let px = trailMX, py = trailMY;
    trail.forEach((t, i) => {
      const delay = 0.35 + i * 0.06;
      t.x += (px - t.x) * delay;
      t.y += (py - t.y) * delay;
      t.el.style.left = t.x + 'px';
      t.el.style.top  = t.y + 'px';
      px = t.x; py = t.y;
    });
    requestAnimationFrame(trailTick);
  })();

  /* ── Back to top button ─────────────────────────────────── */
  const backTop = document.getElementById('back-top');
  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

})();
