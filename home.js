/* homepage: the "How we work" cards move sideways as you scroll (desktop) */
(() => {
  const sec = document.querySelector('.hs');
  if (!sec) return;
  const track = sec.querySelector('.hs-track');
  const wide = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
  let distance = 0, current = 0, target = 0, raf = 0;

  const draw = () => {
    current += (target - current) * 0.12;
    track.style.transform = `translate3d(${-current}px,0,0)`;
    raf = Math.abs(target - current) > 0.5 ? requestAnimationFrame(draw) : 0;
  };
  const update = () => {
    if (!wide.matches) return;
    const p = Math.min(Math.max(-sec.getBoundingClientRect().top / (sec.offsetHeight - window.innerHeight), 0), 1);
    target = p * distance;
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const size = () => {
    track.style.transform = '';
    current = target = 0;
    if (!wide.matches) { sec.classList.remove('pinned'); sec.style.height = ''; return; }
    sec.classList.add('pinned');
    distance = Math.max(track.scrollWidth - document.documentElement.clientWidth, 0);
    sec.style.height = `${window.innerHeight + distance}px`;
    update();
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', size);
  window.addEventListener('load', size);
  size();
})();
