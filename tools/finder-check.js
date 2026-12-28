// Check for the search row (Find a game, and the Details switch). In the browser console (or a test driver), on a freshly
// loaded page:  await (0, eval)(await (await fetch('tools/finder-check.js')).text())
// returns one line: "finder: ok" or every fault found, then how many steps ran. It types and presses, so reload afterwards.
(async () => {
  const faults = [], steps = [], wait = ms => new Promise(r => setTimeout(r, ms));
  const field = document.querySelector('#find'), sw = document.querySelector('.details'), clear = document.querySelector('.clear');
  const found = document.querySelector('#found'), said = document.querySelector('#found-said'), none = document.querySelector('.nomatch');
  if (!field || document.querySelector('.finder').hidden) return 'finder: no search row';
  const lis = [...document.querySelectorAll('.row li')], flips = lis.map(li => li.querySelector('.flip'));
  const names = lis.map(li => li.querySelector('.front h2').textContent.replace(/\s+/g, ' ').trim());
  const store0 = localStorage.length + sessionStorage.length;
  const firstTop = () => { const li = lis.find(l => !l.hidden); return li ? Math.round(li.getBoundingClientRect().top + scrollY) : null; };
  // skip the entrance slide, so the cabinets are measured where they stay
  lis.forEach(li => li.classList.add('in')); scrollTo(0, 0); await wait(800);
  const top0 = firstTop();
  const type = async (text, fast) => {
    field.focus({ preventScroll: true }); field.value = '';
    for (const ch of text) { field.value += ch; field.dispatchEvent(new Event('input', { bubbles: true })); if (!fast) await wait(15); }
    await wait(30);
  };
  const shownNames = () => lis.filter(l => !l.hidden).map(l => names[lis.indexOf(l)]);
  const settle = async () => {
    await wait(600);
    await Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(() => {})));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  };
  const state = (step, wantShown) => {
    const s = shownNames();
    if (wantShown && s.join('|') !== wantShown.join('|')) faults.push(`${step}: shows ${s.join(', ') || 'none'}; wanted ${wantShown.join(', ') || 'none'}`);
    const n = s.length, q = field.value.trim();
    const wantCount = !q ? '' : n ? `${n} of ${lis.length} games` : '';
    if (found.textContent !== wantCount) faults.push(`${step}: count says "${found.textContent}", wanted "${wantCount}"`);
    if (clear.hidden === !!field.value) faults.push(`${step}: clear button ${clear.hidden ? 'missing' : 'showing with no text'}`);
    if (none.hidden !== !!n) faults.push(`${step}: no-match message ${none.hidden ? 'missing' : 'showing'}`);
    if (n && firstTop() !== top0) faults.push(`${step}: first cabinet moved ${top0} -> ${firstTop()}`);
    lis.forEach(l => { if (l.hidden && l.offsetParent !== null) faults.push(`${step}: a hidden cabinet can still be reached`); });
    const shownFlips = flips.filter((f, i) => !lis[i].hidden), on = shownFlips.length ? shownFlips.every(f => f.classList.contains('turned')) : null;
    if (on !== null && sw.getAttribute('aria-checked') !== String(on)) faults.push(`${step}: Details says ${sw.getAttribute('aria-checked')}, cabinets say ${on}`);
    flips.forEach((f, i) => { const t = f.classList.contains('turned');
      if (f.querySelector('.front').inert !== t || f.querySelector('.back').inert !== !t) faults.push(`${step}: ${names[i]} has the wrong face inert`); });
    steps.push(step);
  };
  const P = 'Pebble Tide', L = 'Lilac Lantern', J = 'Jade Lattice', C = 'Chime Rush 40', V = 'Velvet River', N = 'Nightcap', F = 'Lucky Foil';
  state('start', [P, L, J, C, V, N, F]);
  if (sw.getAttribute('aria-checked') !== 'false') faults.push('Details starts on');
  // words people use, names, types, capitals, punctuation and typing mistakes
  const cases = [
    ['puzzle', [P, L, J]], ['cards', [V, N, F]], ['slots', [C]], ['sudoku', [J]], ['poker', [V]], ['escape', [L]],
    ['pebble', [P]], ['PEBBLE TIDE', [P]], ['pebbletide', [P]], ['tide', [P]], ['lantern', [L]], ['jade', [J]], ['chime rush 40', [C]],
    ['velvet', [V]], ['nightcap', [N]], ['lucky foil', [F]], ['match-3', [P]], ['match 3', [P]], ['match three', [P]],
    ["hold'em", [V]], ['Hold’em', [V]], ['holdem', [V]], ['texas', [V]], ['blackjack', [N]], ['black jack', [N]], ['21', [N]],
    ['scratch', [F]], ['scratch cards', [F]], ['slot machine', [C]], ['casino', [C, V, N]], ['card game', [V, N]],
    ['space', [P]], ['ocean', [P]], ['hidden', [L]], ['numbers', [J]], ['jackpot', [C]], ['tournament', [V]], ['dealer', [N]], ['lottery', [F]],
    ['pokr', [V]], ['sodoku', [J]], ['blakjack', [N]], ['nightcp', [N]], ['escpae', [L]], ['puzle', [P, L, J]], ['slto', [C]],
    ['  Sudoku  ', [J]], ['sud', [J]], ['p', [P, L, J, C, V]], ['lantren', [L]], ['zzzz', []], ['chess', []], ['racing', []]];
  for (const [q, want] of cases) { await type(q, true); state(`"${q}"`, want); }
  // what is read out: the count, once typing pauses
  await type('cards'); await wait(700);
  if (said.textContent !== '3 of 7 games') faults.push(`read out "${said.textContent}" for cards`);
  // no match: a plain sentence, and a button that shows all seven
  await type('zzzz'); await wait(700);
  if (!none.querySelector('p').textContent.includes('zzzz')) faults.push('no-match sentence does not repeat the search');
  if (!said.textContent.startsWith('No game matches')) faults.push(`read out "${said.textContent}" for no match`);
  none.querySelector('.show-all').click(); await wait(30); state('Show all seven games', [P, L, J, C, V, N, F]);
  if (document.activeElement !== field) faults.push('Show all seven games did not put focus back in the field');
  // clearing: the X, and Escape
  await type('poker'); clear.click(); await wait(30); state('X clears', [P, L, J, C, V, N, F]);
  if (document.activeElement !== field) faults.push('the X did not put focus back in the field');
  await type('poker'); field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(30); state('Escape clears', [P, L, J, C, V, N, F]);
  // typing fast, letter after letter with no pause
  await type('blackjack', true); state('typing fast', [N]);
  field.value = ''; field.dispatchEvent(new Event('input', { bubbles: true }));
  // Details: on, by hand, while searching, and cabinets coming back after a search follow it
  sw.click(); await settle(); state('Details on', [P, L, J, C, V, N, F]);
  if (!flips.every(f => f.classList.contains('turned'))) faults.push('Details on left a front showing');
  flips[2].querySelector('.on-back .turn').click(); await settle(); state('one turned back by hand', [P, L, J, C, V, N, F]);
  sw.click(); await settle(); state('Details on again', [P, L, J, C, V, N, F]);
  await type('cards'); state('Details on, searching', [V, N, F]);
  sw.click(); await settle(); state('Details off while searching', [V, N, F]);
  if ([V, N, F].some(n => flips[names.indexOf(n)].classList.contains('turned'))) faults.push('Details off left a found cabinet turned');
  clear.click(); await settle(); state('cleared: the others follow Details (off)', [P, L, J, C, V, N, F]);
  if (flips.some(f => f.classList.contains('turned'))) faults.push('after clearing with Details off a cabinet is still turned');
  await type('puzzle'); sw.click(); await settle(); state('Details on while searching', [P, L, J]);
  clear.click(); await settle(); state('cleared: the others follow Details (on)', [P, L, J, C, V, N, F]);
  if (!flips.every(f => f.classList.contains('turned'))) faults.push('after clearing with Details on a cabinet shows its front');
  // turning while filtering: a press, then more letters before the turns have ended
  sw.click(); await type('cas'); await wait(100); await type('casino', true); await settle(); state('press, then type during the turns', [C, V, N]);
  await type('zzzz'); sw.click(); clear.click(); await settle(); state('Details pressed with nothing found, then cleared', [P, L, J, C, V, N, F]);
  if (!flips.every(f => f.classList.contains('turned'))) faults.push('Details pressed with nothing found did not reach the cabinets that came back');
  sw.click(); sw.click(); await settle(); state('fast double press', [P, L, J, C, V, N, F]);
  if (localStorage.length + sessionStorage.length !== store0) faults.push('something was stored');
  return `finder: ${faults.length ? faults.join('; ') : 'ok'} | ${steps.length} steps`;
})()
