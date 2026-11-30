'use strict';
(function () {

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const N = 75, LINK = 155, SPEED = 0.30, ATTRACT = 0.008, DAMP = 0.990;
  const COLS = [[59,143,212],[91,91,214],[126,184,240]];

  let W, H, dpr;
  const mouse = { x: -9999, y: -9999 };
  let particles = [], raf;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width  = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', () => { ctx.setTransform(1,0,0,1,0,0); resize(); }, { passive: true });

  window.addEventListener('mousemove',  e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x  = init ? Math.random() * W : 0;
      this.y  = init ? Math.random() * H : Math.random() * H;
      this.vx = (Math.random() - 0.5) * SPEED * 2;
      this.vy = (Math.random() - 0.5) * SPEED * 2;
      this.r  = Math.random() * 1.3 + 0.4;
      this.a  = Math.random() * 0.38 + 0.12;
      const t = Math.random();
      this.col = COLS[t < 0.55 ? 0 : t < 0.85 ? 1 : 2];
    }
    update() {
      const dx = mouse.x - this.x, dy = mouse.y - this.y;
      const d  = Math.sqrt(dx*dx + dy*dy) || 1;
      if (d < 200) {
        const f = ATTRACT * (1 - d/200);
        this.vx += dx/d * f; this.vy += dy/d * f;
      }
      this.vx *= DAMP; this.vy *= DAMP;
      this.x  += this.vx; this.y  += this.vy;
      if (this.x < -20) this.x = W+20;
      if (this.x > W+20) this.x = -20;
      if (this.y < -20) this.y = H+20;
      if (this.y > H+20) this.y = -20;
    }
    draw() {
      const [r,g,b] = this.col;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(${r},${g},${b},${this.a})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < N; i++) particles.push(new Particle());

  function edges() {
    const nodes = [...particles, { x: mouse.x, y: mouse.y, col: COLS[0] }];
    for (let i = 0; i < particles.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const dx = particles[i].x - nodes[j].x;
        const dy = particles[i].y - nodes[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < LINK) {
          const t = 1 - d/LINK;
          const a = t*t*t * 0.3;
          const [r,g,b] = particles[i].col;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(nodes[j].x,     nodes[j].y);
          ctx.strokeStyle = `rgba(${r},${g},${b},${a})`;
          ctx.lineWidth   = t * 1.3;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    if (document.hidden) { raf = requestAnimationFrame(loop); return; }
    ctx.clearRect(0, 0, W, H);
    edges();
    particles.forEach(p => { p.update(); p.draw(); });
    raf = requestAnimationFrame(loop);
  }
  loop();

})();
