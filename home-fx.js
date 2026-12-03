/* Homepage motion: word reveals, scroll parallax, 3D tilt, cursor glow, magnetic buttons. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fine = window.matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('fx');

  /* headings appear word by word */
  const heads = [...document.querySelectorAll('main .zt, .tw h2, .ind2 h2, .ab h2, .ct h2, .bf-text h3')];
  heads.forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'fx-w';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = w;
      h.append(s, ' ');
    });
    h.classList.remove('reveal');
    h.classList.add('fx-words');
  });

  /* stagger siblings, and photos wipe into view */
  document.querySelectorAll('.sf-photos figure, .tw-card, .bn-grid article, .fq details').forEach((el, i) => el.style.transitionDelay = (i % 4) * 110 + 'ms');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('seen');
    io.unobserve(e.target);
  }), { threshold: 0.2 });
  document.querySelectorAll('.fx-words, .bf-media, .sf-chat > *, .sf-photos figure').forEach((el) => io.observe(el));

  /* parallax while scrolling */
  const layers = [...document.querySelectorAll('.bf-media img, .bf-media .mac, .sf-photos img, .tw-scene .mac')];
  const ribbon = document.querySelector('.rb-a');
  let raf = 0;
  const frame = () => {
    raf = 0;
    const mid = window.innerHeight / 2;
    layers.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const off = (r.top + r.height / 2 - mid) / window.innerHeight;
      el.style.translate = '0 ' + (off * -26).toFixed(1) + 'px';
    });
    if (ribbon) ribbon.style.transform = 'translateX(' + (-(window.scrollY * 0.35) % (ribbon.scrollWidth / 2)) + 'px)';
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  frame();

  if (!fine) return;

  /* cards lean toward the cursor */
  document.querySelectorAll('.tw-card, .bn-lime, .bn-photo, .ind2-track article, .sf-photos figure').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  /* soft light follows the cursor on dark sections */
  document.querySelectorAll('.tw, .ab, .ct, .ind2').forEach((sec) => {
    sec.classList.add('glow-sec');
    sec.addEventListener('pointermove', (e) => {
      const r = sec.getBoundingClientRect();
      sec.style.setProperty('--gx', e.clientX - r.left + 'px');
      sec.style.setProperty('--gy', e.clientY - r.top + 'px');
    });
  });

  /* buttons pull gently toward the pointer */
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest && e.target.closest('main .zb');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.22}px`;
    if (!b.dataset.mag) { b.dataset.mag = '1'; b.addEventListener('pointerleave', () => { b.style.translate = ''; }); }
  });
})();
