// Check for the button that turns every cabinet round. In the browser console (or a test driver), on a freshly loaded page:
//   await (0, eval)(await (await fetch('tools/turn-all-check.js')).text())
// returns one line: "turn-all: ok" or every fault found, then what it tried. It presses the button and the info buttons,
// so reload the page afterwards. Each step waits for the turns to end, then checks what shows against what the button says.
(async () => {
  const faults = [], done = [], wait = ms => new Promise(r => setTimeout(r, ms));
  const all = document.querySelector('.all-turn'), flips = [...document.querySelectorAll('.flip')];
  if (!all || all.hidden) return 'turn-all: no button';
  const doc = document.documentElement, height0 = doc.scrollHeight, store0 = localStorage.length + sessionStorage.length;
  const shown = el => getComputedStyle(el).visibility === 'visible';
  const check = (step, expectBacks) => {
    const backs = flips.map(f => f.classList.contains('turned'));
    if (expectBacks && backs.join() !== expectBacks.join()) faults.push(`${step}: turned ${backs.map(Number).join('')}, wanted ${expectBacks.map(Number).join('')}`);
    flips.forEach((f, i) => {
      const t = backs[i], front = f.querySelector('.front'), back = f.querySelector('.back');
      if (front.inert !== t || back.inert !== !t) faults.push(`${step}: cabinet ${i + 1} has the wrong face inert`);
      if (shown(front) === t || shown(back) !== t) faults.push(`${step}: cabinet ${i + 1} shows the wrong face`);
      if (f.querySelector('.turn[aria-expanded]').getAttribute('aria-expanded') !== String(t)) faults.push(`${step}: cabinet ${i + 1} aria-expanded wrong`);
    });
    const want = backs.every(Boolean) ? 'Show all games' : 'Show all details';
    if (all.textContent.trim() !== want) faults.push(`${step}: button says "${all.textContent.trim()}", should say "${want}"`);
    if (doc.scrollHeight !== height0) faults.push(`${step}: page height ${height0} -> ${doc.scrollHeight}`);
    done.push(step);
  };
  const press = () => { all.focus({ preventScroll: true }); all.click(); };   // a finger or a key press does not scroll the page
  const byHand = i => flips[i].querySelector(flips[i].classList.contains('turned') ? '.on-back .turn' : '.on-front .turn').click();
  const N = flips.length, none = Array(N).fill(false), every = Array(N).fill(true);
  // wait for the queued starts (6 x 70ms at most), then until every running turn has really ended, then one more frame
  const settle = async () => {
    await wait(600);
    await Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(() => {})));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  };
  scrollTo(0, 0); await wait(100);
  check('start', none);
  const y0 = scrollY; press(); await settle(); check('none turned, press', every);
  if (document.activeElement !== all) faults.push('focus left the button');
  if (scrollY !== y0) faults.push(`scroll moved ${y0} -> ${scrollY}`);
  press(); await settle(); check('all turned, press', none);
  byHand(1); byHand(4); await settle(); check('two turned by hand', none.map((_, i) => i === 1 || i === 4));
  press(); await settle(); check('some turned, press', every);
  byHand(2); await settle(); check('one turned back by hand', every.map((_, i) => i !== 2));
  press(); await settle(); check('all but one turned, press', every);
  press(); press(); await settle(); check('fast double press', every);
  press(); await wait(300); press(); await settle(); check('press during a turn', every);
  // the words change at the press, before the last queued cabinet has started
  press(); const said = all.textContent.trim(); await settle(); check('press, then read at once', none);
  if (said !== 'Show all details') faults.push(`right after a press the button said "${said}"`);
  press(); await settle(); check('press back', every);
  // a cabinet turned back by hand while the button's turns are still starting keeps the hand's turn
  // (the first cabinet has started turning by then, the last is still waiting)
  press(); await wait(100); byHand(0); await settle(); check('turned by hand during the ripple', none.map((_, i) => i === 0));
  press(); await settle(); check('then press', every);
  // Escape on a back turns that cabinet back, as before
  flips[0].querySelector('.on-back .turn').focus();
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await settle(); check('Escape on one back', every.map((_, i) => i !== 0));
  // scrolled half way down: the cabinets out of sight turn too
  scrollTo(0, doc.scrollHeight / 2); await wait(150); const y1 = scrollY;
  press(); await settle(); check('scrolled down, press', every);
  if (scrollY !== y1) faults.push(`scroll moved ${y1} -> ${scrollY} (scrolled down)`);
  press(); await settle(); check('scrolled down, press again', none);
  if (localStorage.length + sessionStorage.length !== store0) faults.push('something was stored');
  return `turn-all: ${faults.length ? faults.join('; ') : 'ok'} | ${done.length} steps: ${done.join(', ')}`;
})()
