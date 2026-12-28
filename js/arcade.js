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
  const shown = () => flips.filter(f => !f.closest('li').hidden);
  // The Details switch turns every cabinet in sight of the search round: on, all show their backs; off, all their fronts.
  // It tells the truth after cabinets turned by hand: it is on only while every shown cabinet is (or is going) turned.
  // A cabinet the switch has queued counts as turned the way it is going, so it is right from the press on.
  const sw = document.querySelector('.details'), due = new Map(), aim = new Map();
  const going = f => due.has(f) ? aim.get(f) : f.classList.contains('turned');
  // with no cabinet shown (a search that finds nothing) the switch keeps the state it had, for the cabinets that come back
  let lastOn = false;
  const allBack = () => { const s = shown(); return s.length ? s.every(going) : lastOn; };
  function tell() { lastOn = allBack(); sw?.setAttribute('aria-checked', lastOn); }
  sw?.addEventListener('click', () => {
    const on = !allBack();
    if (!shown().length) { lastOn = on; tell(); return; }   // nothing found: the cabinets that come back will follow it
    // They start one after another, 70ms apart, those in sight first: a nice ripple, and each turn's restyling gets a frame
    // of its own, which keeps older phones smooth. A second press re-aims whatever has not started yet.
    const inSight = f => { const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    const go = shown().filter(f => going(f) !== on).sort((a, b) => inSight(b) - inSight(a));
    go.forEach((f, i) => {
      clearTimeout(due.get(f)); due.delete(f);
      if (f.classList.contains('turned') === on) return;   // queued the other way, never started: nothing to do
      aim.set(f, on);
      due.set(f, setTimeout(() => { due.delete(f); turn(f, on); }, calm ? 0 : i * 70));
    });
    tell();
  });

  // Find a game: by name, type and the words in each cabinet's data-find, as you type. Capitals, accents, apostrophes and
  // hyphens do not matter, and a small typing mistake still finds it (one letter wrong, missing, extra or swapped in a
  // word of 4 to 6 letters, two from 7; a word's start only from 5 letters, so "pokr" finds poker but not pokies). Every word typed has to match. Nothing is remembered between visits.
  const field = document.querySelector('#find'), clear = document.querySelector('.clear'), found = document.querySelector('#found'),
    said = document.querySelector('#found-said'), none = document.querySelector('.nomatch'), lis = flips.map(f => f.closest('li'));
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const index = lis.map(li => {
    const name = norm(li.querySelector('.front h2').textContent), kind = norm(li.querySelector('.front .kind').textContent);
    const phrases = [name, kind, ...li.dataset.find.split(',').map(norm)];
    const words = new Set(phrases.flatMap(p => p.split(' ')));
    phrases.forEach(p => words.add(p.replace(/ /g, '')));   // "pebbletide", "matchthree", "holdem": typed without the space
    return [...words];
  });
  // edits needed to turn a into b (letters wrong, missing, extra, or two swapped), giving up once past most
  const dist = (a, b, most) => {
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let p2 = null, p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const r = [i];
      for (let j = 1; j <= b.length; j++) {
        r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1);
      }
      p2 = p; p = r;
    }
    return p[b.length];
  };
  const fits = (t, w) => {
    if (w.startsWith(t)) return true;                         // typing it out: "slo" finds slots
    if (t.length < 4) return false;
    const most = t.length >= 7 ? 2 : 1;
    // a mistake in a whole word ("pokr", "sodoku", "blakjack"), or, from 5 letters, in the start of a longer one ("lantren")
    return dist(t, w, most) <= most || (t.length >= 5 && dist(t, w.slice(0, t.length), most) <= most);
  };
  let sayLater;
  const search = () => {
    const q = norm(field.value), terms = q ? q.split(' ') : [];
    const before = allBack();   // what the switch says now, which the cabinets that come back follow
    let n = 0;
    lis.forEach((li, i) => {
      const hit = terms.every(t => index[i].some(w => fits(t, w)));
      if (hit) n++;
      if (li.hidden === !hit) return;
      if (hit) {
        // a cabinet coming back follows the switch: turned round if Details is on, its front if not
        const f = flips[i]; clearTimeout(due.get(f)); due.delete(f);
        if (f.classList.contains('turned') !== before) turn(f, before);
      }
      li.hidden = !hit;
    });
    clear.hidden = !field.value;
    const total = lis.length, text = !terms.length ? '' : n ? `${n} of ${total} games` : '';
    found.textContent = text;
    none.hidden = !!n;
    if (!n) none.querySelector('p').textContent = `No game matches “${field.value.trim()}”.`;
    tell();
    // the count is read out once typing pauses, not at every letter
    clearTimeout(sayLater);
    sayLater = setTimeout(() => { said.textContent = !terms.length ? '' : n ? text : `No game matches ${field.value.trim()}`; }, 600);
  };
  const reset = () => { field.value = ''; search(); field.focus(); };
  field?.addEventListener('input', search);
  field?.addEventListener('keydown', e => { if (e.key === 'Escape' && field.value) { e.preventDefault(); reset(); } });
  clear?.addEventListener('click', reset);
  none?.querySelector('.show-all').addEventListener('click', reset);
  // a phone's keyboard can cover the cabinets under the field: once typing starts on a short screen, the row goes to the top
  field?.addEventListener('input', () => {
    const vh = visualViewport ? visualViewport.height : innerHeight;
    if (vh < 560 && field.getBoundingClientRect().top > 16) field.closest('.finder').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }, { once: false });
  flips.forEach(flip => {
    flip.querySelector('.back').hidden = false; turn(flip, false);
    flip.querySelectorAll('.turn').forEach(b => { b.hidden = false; b.addEventListener('click', () => turn(flip, !flip.classList.contains('turned'), true)); });
  });
  const finder = document.querySelector('.finder');
  if (finder) finder.hidden = false;
  // a browser that fills the field back in (Back to this page) gets the matching cabinets
  addEventListener('pageshow', () => { if (field?.value) search(); });
  addEventListener('keydown', e => {
    const flip = e.key === 'Escape' && document.activeElement?.closest('.flip.turned');
    if (flip) turn(flip, false, true);
  });
  // Coming back with the Back button can restore the page from cache with the flash class still set.
  addEventListener('pageshow', () => document.querySelectorAll('.booting').forEach(c => c.classList.remove('booting')));
})();
