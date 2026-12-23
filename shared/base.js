// Small helpers shared by the dashboards. No libraries.
window.$ = (s, r = document) => r.querySelector(s);
window.$$ = (s, r = document) => [...r.querySelectorAll(s)];
window.S = (tag, a = {}, kids = []) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in a) k === 'text' ? (n.textContent = a[k]) : n.setAttribute(k, a[k]);
  kids.forEach(c => c && n.appendChild(c));
  return n;
};
// Redraws an SVG chart at the real pixel size of its box, so nothing is ever scaled.
window.chart = (box, draw) => {
  const run = () => {
    const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight);
    if (!w || !h) return;
    const svg = S('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': box.dataset.label || '' });
    draw(svg, w, h);
    box.replaceChildren(svg);
  };
  new ResizeObserver(run).observe(box);
  document.fonts.ready.then(run);
  return run;
};
// What was done stays done while the tab is open, on every page of the same product.
window.mem = {
  key: k => location.pathname.replace('index.html', '') + k,
  get(k, d) { try { const v = JSON.parse(sessionStorage.getItem(this.key(k))); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { sessionStorage.setItem(this.key(k), JSON.stringify(v)); } catch (e) { /* private window: the page still works */ } }
};
// A button that carries out one action: it says what was done, and a second press takes it back.
window.act = (el, done, key) => {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  key = 'act:' + (key || el.id || el.className);
  const live = document.createElement('span');
  live.className = 'sr'; live.setAttribute('aria-live', 'polite'); el.after(live);
  let before = null;
  el.addEventListener('click', () => {
    if (before === null) { before = el.innerHTML; const t = typeof done === 'function' ? done() : done; el.textContent = t + ' · Undo'; live.textContent = t; mem.set(key, t); }
    else { el.innerHTML = before; before = null; live.textContent = 'Undone'; mem.set(key, null); }
  });
  const kept = mem.get(key, null);
  if (kept) { before = el.innerHTML; el.textContent = kept + ' · Undo'; }
};
// Navigation inside one screen: moves to a panel and marks it.
window.jump = nav => nav.addEventListener('click', e => {
  const b = e.target.closest('[data-to]'); if (!b) return;
  $$('[data-to]', nav).forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page');
  $$('.jumped').forEach(x => x.classList.remove('jumped'));
  const t = b.dataset.to && $(b.dataset.to); if (!t) return;
  t.classList.add('jumped'); t.scrollIntoView({ block: 'nearest' });
});
window.params = new URLSearchParams(location.search);
window.seg = (root, on) => root.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('button', root).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  on(b.dataset.v);
});
