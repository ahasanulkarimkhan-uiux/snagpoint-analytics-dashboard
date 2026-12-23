// Main menu and simple pages, shared by the dashboards.
const ICON = {
  home: 'M3 8.500 9 3l6 5.500V15H3z', people: 'M6.500 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM2 15c0-3 2-4.500 4.500-4.500S11 12 11 15M12 3.500a2.300 2.300 0 0 1 0 4.500M13 10.700c2 .4 3 2 3 4.300',
  bed: 'M2 4v11M2 12h14v3M16 12V9.500a2 2 0 0 0-2-2H8V12M5 9.500h.01', out: 'M7 3H3v12h4M11 5.500 14.500 9 11 12.500M14 9H7', cut: 'M3 9h3l2-5 3 10 2-5h2', clock: 'M9 16A7 7 0 1 0 9 2a7 7 0 0 0 0 14zM9 5v4l2.500 2',
  cal: 'M3 4h12v11H3zM3 7.500h12M6 2v3M12 2v3', cash: 'M2 5h14v9H2zM9 11.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', bag: 'M3 6h12v9H3zM6.500 6V3h5v3', board: 'M3 3h3.500v12H3zM8 3h3.500v8H8zM13 3h2.500v5H13z',
  list: 'M7 4.500h8M7 9h8M7 13.500h8M3 4.500h.01M3 9h.01M3 13.500h.01', doc: 'M4 2h7l3 3v11H4zM6.500 9h5M6.500 12h5', goal: 'M9 16A7 7 0 1 0 9 2a7 7 0 0 0 0 14zM9 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  funnel: 'M2.500 3h13l-5 6.500V15l-3-1.500v-4z', loop: 'M15 9a6 6 0 1 1-2-4.500M15 2.500V6h-3.500', tag: 'M3 3h6l6.500 6.500-6 6L3 9zM6 6h.01', chart: 'M3 15V9M9 15V3M15 15V7'
};
window.icon = k => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
// items: [query, label, icon, count]; the page itself decides which one is current
window.menu = (items, current, foot) => {
  const logo = $('.logo'), app = $('.app'), side = document.createElement('aside'), shell = document.createElement('div');
  shell.className = 'shell'; side.className = 'menu'; app.before(shell); shell.append(side, app); side.append(logo);
  side.insertAdjacentHTML('beforeend', `<nav aria-label="Main">${items.map(([q, l, i, n]) => `<a href="${q || '?'}" ${q === current ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span>${n ? `<em>${n}</em>` : ''}</a>`).join('')}</nav><div class="foot"><span class="av">${foot[0]}</span><span>${foot[1]}<small>${foot[2]}</small></span></div>`);
  return side;
};
// c: {key, title, sub, figs:[[value,label]] or (state)=>[...], cols:[name or [name,'num']], rows, cell:(row,result)=>[html...], filters:[[label,test(row,result)]],
//     side:(row,result)=>({h,p,facts,note, btn,done | btns:[[label,result],...], link:[label,href], more:[label,html]}), get, set, own, badge}
// A result is written into the row, the figures and the filters, and it is kept while the tab is open.
window.listPage = (el, c) => {
  const F = c.filters || [], strip = h => String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  let f = 0, q = '', pick = c.rows[c.pick || 0], open = false;
  const key = 'list:' + (c.key || params.get('view')), idOf = r => strip(c.cell(r, '')[0]) + '|' + c.rows.indexOf(r);
  let kept = mem.get(key, {});
  const get = c.get || (r => kept[idOf(r)] || '');
  const put = c.set || ((r, v) => { kept = { ...kept, [idOf(r)]: v }; mem.set(key, kept); });
  el.className = 'lp';
  el.innerHTML = `<div class="lp-top"></div>${c.view ? '<section class="lp-view"></section>' : ''}
   <section class="lp-box"><div class="lp-head">${F.length ? `<div class="seg" role="group" aria-label="Show">${F.map((x, i) => `<button data-v="${i}" aria-pressed="${!i}"></button>`).join('')}</div>` : `<b>${c.head || ''}</b>`}<input class="find" type="search" placeholder="Search" aria-label="Search this list"></div>
   <div class="lp-scroll"><table><thead><tr>${c.cols.map(h => Array.isArray(h) ? `<th class="num">${h[0]}</th>` : `<th>${h}</th>`).join('')}</tr></thead><tbody></tbody></table><p class="lp-none" hidden>Nothing matches. Clear the search or pick another filter.</p></div></section>
   <section class="lp-box lp-side" aria-live="polite"></section>`;
  const body = $('tbody', el), num = c.cols.map(h => Array.isArray(h)), box = $('.lp-scroll', el), val = x => typeof x === 'function' ? x(get) : x;
  const cells = r => { const v = get(r), a = c.cell(r, v); if (v && !c.own) a[0] += ` <span class="lp-tag on">${v}</span>`; return a; };
  const top = () => {
    $('.lp-top', el).innerHTML = `<h1>${val(c.title)}<small>${val(c.sub)}</small></h1>${val(c.figs).map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}`;
    if (F.length) $$('.lp-head .seg button', el).forEach((b, i) => { b.textContent = F[i][0].replace(/ \d+$/, '') + ' ' + c.rows.filter(r => F[i][1](r, get(r))).length; });
    if (c.view) $('.lp-view', el).innerHTML = val(c.view);
    if (c.badge) { const em = $('.menu nav a[aria-current] em'); if (em) em.textContent = c.badge(get) || ''; }
  };
  const side = () => {
    const v = get(pick), s = c.side(pick, v), btns = s.btns || (s.btn ? [[s.btn, s.done]] : []);
    $('.lp-side', el).innerHTML = `<div><h2>${s.h}</h2><p>${s.p}</p></div><dl>${s.facts.map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl>${s.note ? `<p>${s.note}</p>` : ''}${s.more && open ? `<div class="lp-more">${s.more[1]}</div>` : ''}
      <div class="lp-acts">${v ? `<button data-undo="1">${v} · Undo</button>${(s.also || []).map(([l, d]) => `<button class="alt" data-do="${d}">${l}</button>`).join('')}` : btns.map(([l, d], i) => `<button data-do="${d}" class="${i ? 'alt' : ''}">${l}</button>`).join('')}${s.more ? `<button class="alt" data-more="1" aria-expanded="${open}">${open ? 'Close' : s.more[0]}</button>` : ''}${s.link ? `<a class="alt" href="${s.link[1]}">${s.link[0]}</a>` : ''}</div>`;
  };
  const draw = () => {
    const at = document.activeElement, focus = at && body.contains(at) ? at.dataset.i : null;
    const rows = c.rows.filter(r => (!F.length || F[f][1](r, get(r))) && (!q || strip(cells(r).join(' ')).toLowerCase().includes(q)));
    if (rows.length && !rows.includes(pick)) { pick = rows[0]; open = false; }
    const room = innerWidth > 1180 ? (el.clientHeight - box.offsetTop + el.offsetTop - parseFloat(getComputedStyle(el).paddingBottom) - 36) / Math.max(rows.length, 1) : 50;
    el.style.setProperty('--rh', Math.max(40, Math.min(rows.length < 8 ? 78 : 58, Math.floor(room))) + 'px');
    body.innerHTML = rows.map(r => `<tr tabindex="0" data-i="${c.rows.indexOf(r)}" aria-selected="${r === pick}">${cells(r).map((h, i) => `<td class="${num[i] ? 'num' : ''}">${h}</td>`).join('')}</tr>`).join('');
    if (focus !== null) { const t = $(`tr[data-i="${focus}"]`, body); if (t) t.focus({ preventScroll: true }); }
    $('.lp-none', el).hidden = rows.length > 0; top(); side();
  };
  if (F.length) seg($('.seg', el), v => { f = +v; box.scrollTop = 0; draw(); });
  $('.find', el).addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); draw(); });
  const choose = e => { const r = e.target.closest('tr'); if (!r) return; pick = c.rows[+r.dataset.i]; open = false; draw(); };
  body.addEventListener('click', choose);
  body.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(e); } });
  $('.lp-side', el).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more) { open = !open; side(); $('[data-more]', el).focus(); return; }
    const was = pick;
    put(pick, b.dataset.undo ? '' : b.dataset.do); draw();
    if (was === pick) { const n = $('.lp-acts button:not([data-more])', el); if (n) n.focus(); }
  });
  addEventListener('resize', draw); document.fonts.ready.then(draw); draw();
  return draw;
};
window.meter = (v, max = 100) => `<span class="meter"><i style="width:${v / max * 100}%"></i></span>`;
window.tagged = (t, on) => `<span class="lp-tag ${on ? 'on' : ''}">${t}</span>`;
