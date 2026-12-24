// Cabinets slide in as they reach the screen, and a tapped cabinet's screen flashes before the game opens.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...document.querySelectorAll('.row li')];
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = items.indexOf(e.target);
        e.target.style.transitionDelay = (i % 3) * 90 + 'ms';   // a short stagger across each row
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(li => io.observe(li));
  }

  // Flash the screen, then follow the link. Modified clicks (new tab, etc.) are left to the browser.
  document.addEventListener('click', e => {
    const cab = e.target.closest('a.cab');
    if (!cab || calm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cab.classList.add('booting');
    setTimeout(() => { location.href = cab.href; }, 280);
  });
  // The turning-arrow button turns a cabinet round to show its back: facts and links. The face turned away is inert, so
  // neither Tab nor a screen reader lands on it. Escape turns the cabinet back.
  const turn = (flip, on, focus) => {
    const btn = flip.querySelector('.turn'), name = flip.querySelector('h2').textContent;
    flip.classList.toggle('turned', on);
    flip.querySelector('.front').inert = on; flip.querySelector('.back').inert = !on;
    btn.setAttribute('aria-expanded', on); btn.setAttribute('aria-label', (on ? 'Back to ' : 'About ') + name);
    if (focus) btn.focus();
  };
  document.querySelectorAll('.flip').forEach(flip => {
    flip.querySelector('.back').hidden = false; flip.querySelector('.turn').hidden = false; turn(flip, false);
    flip.querySelector('.turn').addEventListener('click', () => turn(flip, !flip.classList.contains('turned')));
  });
  addEventListener('keydown', e => {
    const flip = e.key === 'Escape' && document.activeElement?.closest('.flip.turned');
    if (flip) turn(flip, false, true);
  });
  // Coming back with the Back button can restore the page from cache with the flash class still set.
  addEventListener('pageshow', () => document.querySelectorAll('.booting').forEach(c => c.classList.remove('booting')));
})();
