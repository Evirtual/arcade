// Layout check for the arcade page. In the browser console (or a test driver) at any window size:
//   (0, eval)(await (await fetch('tools/layout-check.js')).text())
// returns one line: the size, then every fault found (or "ok"), then a few measurements.
(() => {
  document.querySelectorAll('.row li').forEach(li => li.classList.add('in'));   // skip the entrance fade
  // clientWidth leaves out a desktop scrollbar, so centring is measured against what is actually visible
  const W = document.documentElement.clientWidth, H = innerHeight, faults = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth) faults.push(`page scrolls sideways (${doc.scrollWidth}px wide)`);
  // cabinets: rows, centring of each row, size against the window
  const lis = [...document.querySelectorAll('.row li:not([hidden])')];   // a search hides the cabinets that do not match
  const rows = [];
  for (const li of lis) {
    const r = li.getBoundingClientRect();
    const row = rows.find(x => Math.abs(x.top - r.top) < 2);
    row ? row.items.push(r) : rows.push({ top: r.top, items: [r] });
  }
  rows.forEach((row, i) => {
    const l = Math.min(...row.items.map(r => r.left)), rt = Math.max(...row.items.map(r => r.right));
    if (Math.abs(l - (W - rt)) > 2) faults.push(`row ${i + 1} off centre by ${Math.round((l - (W - rt)) / 2)}px`);
    if (l < 0 || rt > W) faults.push(`row ${i + 1} off screen`);
  });
  const cabs = lis.map(li => li.getBoundingClientRect());
  const cabH = Math.max(...cabs.map(r => r.height)), cabW = Math.min(...cabs.map(r => r.width));
  if (cabH > H - 16) faults.push(`a cabinet (${Math.round(cabH)}px tall) is taller than the window`);
  if (cabW < 220) faults.push(`cabinets only ${Math.round(cabW)}px wide`);
  // text that does not fit its box
  for (const el of document.querySelectorAll('.neon span, .marquee h2, .kind, .start, .deck p, .lede, .exit p, .details span, .found')) {
    const r = el.getBoundingClientRect(), box = el.parentElement.getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth + 1 || r.left < box.left - 1 || r.right > box.right + 1 || r.right > W || r.left < 0)
      faults.push(`text does not fit: "${el.textContent.trim().slice(0, 24)}"`);
  }
  // one word alone on the last line
  for (const el of document.querySelectorAll('p, h1, h2, .kind, .start, .exit a')) {
    const words = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) for (const m of n.data.matchAll(/\S+/g)) {
      const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
      const rs = rg.getClientRects(); if (rs.length) words.push(Math.round(rs[rs.length - 1].top));
    }
    const lines = [...new Set(words)];
    if (lines.length > 1 && words.filter(t => t === lines.at(-1)).length === 1) faults.push(`lone last word in "${el.textContent.trim().slice(0, 24)}"`);
  }
  // the Play buttons are decoration inside a big link, but should still read as buttons
  const start = document.querySelector('.start').getBoundingClientRect();
  if (start.height < 32) faults.push(`Play button only ${Math.round(start.height)}px tall`);
  // the search row: one row inside the window, big enough for a finger, and the field's text at least 16px (or an iPhone
  // zooms in when it is tapped)
  const finder = document.querySelector('.finder');
  if (finder && !finder.hidden) {
    const field = finder.querySelector('input'), sw = finder.querySelector('.details'), a = field.getBoundingClientRect(), b = sw.getBoundingClientRect();
    if (Math.abs(a.top - b.top) > 2) faults.push('search row breaks into two');
    if (a.height < 44 || b.height < 44) faults.push(`search row only ${Math.round(Math.min(a.height, b.height))}px tall`);
    if (a.width < 120) faults.push(`search field only ${Math.round(a.width)}px wide`);
    if (a.left < 0 || b.right > W) faults.push('search row off screen');
    if (parseFloat(getComputedStyle(field).fontSize) < 16) faults.push('search text under 16px');
    const rg = document.createRange(); rg.selectNodeContents(sw.querySelector('span'));
    if (new Set([...rg.getClientRects()].map(x => Math.round(x.top))).size > 1) faults.push('Details wraps');
  }
  const sign = document.querySelector('.neon span').getBoundingClientRect();
  return `${W}x${H}: ${faults.length ? faults.join('; ') : 'ok'} | rows ${rows.map(r => r.items.length).join('+')}, cabinet ${Math.round(cabW)}x${Math.round(cabH)}, sign ${Math.round(sign.width)}px, first cabinet at ${Math.round(cabs[0].top + scrollY)}px`;
})()
