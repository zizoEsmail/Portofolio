'use strict';
(function () {
  function whenReady(fn) {
    if (document.documentElement.classList.contains('ready')) return fn();
    window.addEventListener('app:ready', fn, { once: true });
  }

  /* ═══ 1. HERO NAME — pure CSS animation, no JS race possible ══
     The .ln lines use CSS @keyframes name-enter with animation-delay.
     After the animation plays, we add .entered to lock opacity:1
     and keep only the shimmer running (avoids re-triggering).
  ═══════════════════════════════════════════════════════════════ */
  document.querySelectorAll('.hero-name .ln').forEach(function(ln) {
    ln.addEventListener('animationend', function(e) {
      if (e.animationName === 'name-enter') {
        ln.classList.add('entered');
      }
    }, { once: true });
  });

  /* ═══ 2. TYPING EFFECT on hero role ════════════════════════ */
  const roleEl   = document.querySelector('.hero-role');
  const roleText = roleEl ? roleEl.textContent.trim() : '';
  if (roleEl && roleText) {
    roleEl.textContent = '';
    let ti = 0;
    function typeChar() {
      if (ti <= roleText.length) {
        roleEl.textContent = roleText.slice(0, ti);
        ti++;
        setTimeout(typeChar, 38);
      }
    }
    // Start typing in sync with name animation (~2.3s)
    whenReady(function () { setTimeout(typeChar, 500); });
  }

  /* ═══ 3. SECTION REVEALS ══════════════════════════════════ */
  const spring = 'cubic-bezier(0.16,1,0.3,1)';

  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el    = e.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.style.opacity   = '1';
        el.style.transform = 'none';
      }, delay);
      revObs.unobserve(el);
    });
  }, { threshold: 0.10 });

  document.querySelectorAll('[data-reveal]').forEach(el => {
    const dir = el.dataset.reveal || 'fade-up';
    el.style.cssText +=
      'opacity:0;will-change:opacity,transform;' +
      'transition:opacity 0.85s ' + spring + ',transform 0.85s ' + spring + ';';
    if (dir === 'fade-up')    el.style.transform = 'translateY(48px)';
    if (dir === 'fade-left')  el.style.transform = 'translateX(-48px)';
    if (dir === 'fade-right') el.style.transform = 'translateX(48px)';
    if (dir === 'fade-scale') el.style.transform = 'scale(0.92)';
    revObs.observe(el);
  });

  /* ═══ 4. STAGGER CHILDREN ════════════════════════════════ */
  const stagObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const gap = parseInt(e.target.dataset.staggerGap || '70', 10);
      [...e.target.children].forEach((child, i) => {
        child.style.cssText +=
          'opacity:0;transform:translateY(28px);' +
          'transition:opacity 0.7s ' + spring + ' ' + (i*gap) + 'ms,' +
          'transform 0.7s ' + spring + ' ' + (i*gap) + 'ms;';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          child.style.opacity   = '1';
          child.style.transform = 'none';
        }));
      });
      stagObs.unobserve(e.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('[data-stagger]').forEach(el => stagObs.observe(el));

  /* ═══ 5. SKILL BARS ══════════════════════════════════════ */
  const allBars = [...document.querySelectorAll('.skill-fill')];
  const barObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const fill = e.target;
      const idx  = allBars.indexOf(fill);
      setTimeout(() => {
        fill.style.width = fill.dataset.width + '%';
        setTimeout(() => fill.classList.add('lit'), 1350);
      }, idx * 85);
      barObs.unobserve(fill);
    });
  }, { threshold: 0.55 });
  allBars.forEach(b => barObs.observe(b));

  /* ═══ 6. TIMELINE LINE DRAW ══════════════════════════════ */
  const lineObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('drawn');
      lineObs.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.exp-vline').forEach(l => lineObs.observe(l));

  /* ═══ 7. COUNTER ANIMATION ═══════════════════════════════ */
  function animCount(el, target, dur) {
    const isF  = String(target).includes('.');
    const start = performance.now();
    function step(now) {
      const p   = Math.min((now - start) / dur, 1);
      // ease-out cubic for natural deceleration
      const ep  = 1 - Math.pow(1 - p, 3);
      const val = ep * target;
      el.textContent = isF ? val.toFixed(1) + '%' : Math.round(val);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = isF ? target + '%' : target;
    }
    requestAnimationFrame(step);
  }
  const cntObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const raw = e.target.dataset.count;
      if (raw) animCount(e.target, parseFloat(raw), 1600);
      cntObs.unobserve(e.target);
    });
  }, { threshold: 0.7 });
  document.querySelectorAll('[data-count]').forEach(el => cntObs.observe(el));

  /* ═══ 8. PARALLAX — hero elements on scroll ═════════════ */
  if (window.innerWidth > 900) {
    const heroDesc = document.querySelector('.hero-desc');
    const heroBadge = document.querySelector('.avail-tag');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (heroDesc)  heroDesc.style.transform  = 'translateY(' + (y * 0.04) + 'px)';
      if (heroBadge) heroBadge.style.transform = 'translateY(' + (y * 0.02) + 'px)';
    }, { passive: true });
  }

  /* ═══ 9. HERO CARD — 3D tilt on mousemove ═══════════════ */
  const card = document.querySelector('.hero-card');
  if (card) {
    const TILT = 12; // max degrees
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const rx = ((e.clientY - cy) / (r.height / 2)) * -TILT;
      const ry = ((e.clientX - cx) / (r.width  / 2)) *  TILT;
      card.style.transition = 'transform 0.1s linear';
      card.style.animation  = 'none';
      card.style.transform  =
        'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(1.02)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.8s cubic-bezier(0.16,1,0.3,1)';
      card.style.transform  = '';
      // Re-attach float animation after transition
      setTimeout(() => {
        card.style.transition = '';
        card.style.animation  = '';
      }, 820);
    });
  }

  /* ═══ 10. CONTACT LINK RIPPLE ════════════════════════════ */
  document.querySelectorAll('.c-link').forEach(link => {
    link.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const r      = this.getBoundingClientRect();
      const size   = Math.max(r.width, r.height);
      ripple.style.cssText =
        'position:absolute;' +
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (e.clientX - r.left - size/2) + 'px;' +
        'top:' + (e.clientY - r.top - size/2) + 'px;' +
        'background:rgba(59,143,212,0.18);' +
        'border-radius:50%;' +
        'transform:scale(0);' +
        'animation:ripple-click 0.5s var(--spring) forwards;' +
        'pointer-events:none;';
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 520);
    });
  });

  // Inject ripple keyframe once
  if (!document.getElementById('ripple-style')) {
    const st = document.createElement('style');
    st.id = 'ripple-style';
    st.textContent =
      '@keyframes ripple-click{to{transform:scale(2.5);opacity:0;}}';
    document.head.appendChild(st);
  }

})();
