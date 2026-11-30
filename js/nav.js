'use strict';
(function () {

  /* ── Loader (failsafe: always dismissed within 6s) ── */
  const loader = document.getElementById('loader');
  let hidden = false;
  function hideLoader() {
    if (hidden) return; hidden = true;
    document.querySelectorAll('.orb').forEach(o => o.classList.add('in'));
    if (window.markReady) window.markReady();
    if (!loader) return;
    loader.classList.add('out');
    setTimeout(() => loader.classList.add('gone'), 900);
  }
  if (loader) loader.querySelectorAll('.lc').forEach((c, i) => { c.style.animationDelay = (i * 110) + 'ms'; });
  window.addEventListener('load', () => setTimeout(hideLoader, 1900));
  setTimeout(hideLoader, 6000);

  /* ── Scroll progress bar ────────────────────────────────── */
  const bar = document.getElementById('scroll-bar');
  function updateBar() {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }

  /* ── Nav stick ──────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        if (nav) nav.classList.toggle('stuck', window.scrollY > 48);
        updateBar();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ── Active nav link ────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.remove('active'));
      const hit = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
      if (hit) hit.classList.add('active');
    });
  }, { threshold: 0.38 });
  sections.forEach(s => secObs.observe(s));

  /* ── Mobile hamburger menu ──────────────────────────────── */
  const burger = document.getElementById('nav-burger');
  const mMenu  = document.getElementById('mobile-menu');
  if (burger && mMenu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mMenu.classList.toggle('open', !open);
      burger.classList.toggle('active', !open);
    });
    // Close on link click
    mMenu.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        burger.setAttribute('aria-expanded', 'false');
        mMenu.classList.remove('open');
        burger.classList.remove('active');
      });
    });
  }

})();
