'use strict';
(function () {
  const belt = document.querySelector('.marquee-belt');
  const t1 = document.getElementById('marquee-track');
  if (!belt || !t1) return;
  const ORGS = ['Digital Egypt Pioneers Initiative', 'National Telecommunication Institute', 'Misr Higher Institute', 'DEPI', 'NTI'];
  const TECH = ['JavaScript','TypeScript','React.js','Next.js','Redux','Tailwind CSS','Sass','C#','ASP.NET','.NET','Entity Framework Core','SQL','Git','OOP','Data Structures & Algorithms'];
  function fill(track, items, cls) {
    const half = [...items, ...items, ...items];
    [...half, ...half].forEach(label => {
      const el = document.createElement('span'); el.className = 'm-item' + (cls ? ' ' + cls : '');
      const txt = document.createElement('span'); txt.textContent = label;
      const sep = document.createElement('span'); sep.className = 'm-sep';
      el.append(txt, sep); track.appendChild(el);
    });
  }
  const t2 = document.createElement('div'); t2.className = 'marquee-track rev';
  belt.appendChild(t2);
  fill(t1, ORGS, 'org'); fill(t2, TECH, '');
})();
