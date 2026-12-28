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
  // The info button in a cabinet's corner turns it round to show its back: facts and links. The face turned away is inert, so
  // neither Tab nor a screen reader lands on it. Escape, or the back arrow on the back, turns it back.
  const turn = (flip, on, focus) => {
    if (focus) { clearTimeout(due.get(flip)); due.delete(flip); }   // a turn by hand replaces one the button had queued
    flip.classList.toggle('turned', on);
    for (const [sel, shown] of [['.front', !on], ['.on-front', !on], ['.back', on], ['.on-back', on]]) flip.querySelector(sel).inert = !shown;
    flip.querySelectorAll('.turn').forEach(b => b.setAttribute('aria-expanded', on));
    if (focus) flip.querySelector(on ? '.on-back .turn' : '.on-front .turn').focus();
    tell();
  };
  const flips = [...document.querySelectorAll('.flip')];
  // The button under the sign turns them all: while any front shows it turns the rest to their backs, and once every back
  // shows it turns them all to their fronts. Its words always say what a press will do, also after cabinets turned by hand.
  // A cabinet the button has queued counts as turned the way it is going, so the words are right from the press on.
  const all = document.querySelector('.all-turn'), due = new Map(), aim = new Map();
  const going = f => due.has(f) ? aim.get(f) : f.classList.contains('turned');
  const allBack = () => flips.every(going);
  function tell() { if (all) all.querySelector('span').textContent = allBack() ? 'Show all games' : 'Show all details'; }
  all?.addEventListener('click', () => {
    const on = !allBack();
    // They start one after another, 70ms apart, those in sight first: a nice ripple, and each turn's restyling gets a frame
    // of its own, which keeps older phones smooth. A second press re-aims the queue (the words have already changed).
    const inSight = f => { const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    const go = flips.filter(f => going(f) !== on).sort((a, b) => inSight(b) - inSight(a));
    go.forEach((f, i) => {
      clearTimeout(due.get(f)); due.delete(f);
      if (f.classList.contains('turned') === on) return;   // queued the other way, never started: nothing to do
      aim.set(f, on);
      due.set(f, setTimeout(() => { due.delete(f); turn(f, on); }, calm ? 0 : i * 70));
    });
    tell();
  });
  flips.forEach(flip => {
    flip.querySelector('.back').hidden = false; turn(flip, false);
    flip.querySelectorAll('.turn').forEach(b => { b.hidden = false; b.addEventListener('click', () => turn(flip, !flip.classList.contains('turned'), true)); });
  });
  if (all) all.hidden = false;
  addEventListener('keydown', e => {
    const flip = e.key === 'Escape' && document.activeElement?.closest('.flip.turned');
    if (flip) turn(flip, false, true);
  });
  // Coming back with the Back button can restore the page from cache with the flash class still set.
  addEventListener('pageshow', () => document.querySelectorAll('.booting').forEach(c => c.classList.remove('booting')));
})();
