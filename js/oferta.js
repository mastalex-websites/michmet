(() => {
  const data = window.CATALOG;
  if (!data) return;

  const COVERS = {
    lyzki: 'img/lyzki.jpg', szufle: 'img/szufle.jpg', widly: 'img/widly.jpg', zamiatarki: 'img/zamiatarki.jpg',
    plugi: 'img/plugi.jpg', chwytaki: 'img/chwytaki.jpg', kosiarki: 'img/kosiarki.jpg', karmienie: 'img/karmienie.jpg'
  };
  const ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5l5-5M4 3.5h4.5V8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DOT = '<span class="dot"><svg viewBox="0 0 12 12"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const models = n => {
    const d = n % 10, h = n % 100;
    if (n === 1) return '1 model';
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return `${n} modele`;
    return `${n} modeli`;
  };
  const img = (pid, i = 1) => `img/produkty/p${pid}-${i}.jpg`;
  const photo = (pid, alt) => data.products[pid].i
    ? `<img src="${img(pid)}" alt="${esc(alt)}" loading="lazy" width="420" height="420">`
    : '';
  const catById = id => data.cats.find(c => c.id === id);

  /* Category cards */
  const grid = document.getElementById('catGrid');
  grid.innerHTML = data.cats.map(c => {
    const first = c.items.find(([pid]) => data.products[pid].i);
    const cover = COVERS[c.id] || (first ? img(first[0]) : '');
    const subs = c.subs.length ? c.subs.map(s => s.name).join(', ') : data.products[c.items[0][0]].n;
    return `<a class="ccat" href="#kat-${c.id}">
      <div class="ph">${cover ? `<img src="${cover}" alt="${esc(c.name)}" loading="lazy">` : ''}</div>
      <div class="tx"><h3>${esc(c.name)}</h3><span class="cnt">${models(c.items.length)}</span><p class="subs">${esc(subs)}</p></div>
      <span class="more">Zobacz modele${ARROW}</span>
    </a>`;
  }).join('');

  /* Sheet */
  const sheet = document.getElementById('sheet');
  const body = document.getElementById('sheetBody');
  const backBtn = document.getElementById('sheetBack');
  const backLbl = document.getElementById('sheetBackLbl');
  const closeBtn = document.getElementById('sheetClose');
  let backTarget = null;
  let filter = {};

  function open() {
    if (!sheet.hidden) return;
    sheet.hidden = false;
    document.documentElement.classList.add('lock');
    requestAnimationFrame(() => sheet.classList.add('open'));
  }
  function shut() {
    sheet.classList.remove('open');
    document.documentElement.classList.remove('lock');
    setTimeout(() => { if (!sheet.classList.contains('open')) sheet.hidden = true; }, 350);
  }
  function close() {
    history.replaceState(null, '', location.pathname + location.search);
    shut();
  }

  function renderCategory(cat) {
    const sub = filter[cat.id] || '';
    const items = sub ? cat.items.filter(([, tags]) => tags.includes(sub)) : cat.items;
    const chips = cat.subs.length
      ? `<div class="chips" role="group" aria-label="Rodzaj">
          <button type="button" data-sub="" class="${sub ? '' : 'on'}">Wszystkie<small>${cat.items.length}</small></button>
          ${cat.subs.map(s => {
            const n = cat.items.filter(([, t]) => t.includes(s.id)).length;
            return `<button type="button" data-sub="${s.id}" class="${sub === s.id ? 'on' : ''}">${esc(s.name)}<small>${n}</small></button>`;
          }).join('')}
        </div>`
      : '<div class="chips"></div>';
    body.innerHTML = `
      <div class="sheet-head">
        <h2 id="sheetTitle">${esc(cat.name)}</h2>
        <span class="cnt">${models(items.length)}</span>
      </div>
      ${chips}
      <div class="pgrid">
        ${items.map(([pid]) => {
          const p = data.products[pid];
          return `<a class="pcard" href="#kat-${cat.id}/model-${pid}">
            <div class="ph">${photo(pid, p.n)}</div>
            <h3>${esc(p.n)}</h3>
            <span class="more">Szczegóły${ARROW}</span>
          </a>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', () => {
      filter[cat.id] = b.dataset.sub;
      renderCategory(cat);
    }));
    backLbl.textContent = 'Oferta';
    backTarget = null;
  }

  function renderProduct(cat, pid) {
    const p = data.products[pid];
    const shots = Array.from({ length: p.i }, (_, k) => k + 1);
    const subject = encodeURIComponent(`Zapytanie: ${p.n}`);
    body.innerHTML = `
      <div class="pv">
        <div class="gal">
          <div class="main">${p.i ? `<img id="galMain" src="${img(pid)}" alt="${esc(p.n)}" width="420" height="420">` : ''}</div>
          ${shots.length > 1 ? `<div class="thumbs">${shots.map(k => `<button type="button" data-k="${k}" class="${k === 1 ? 'on' : ''}" aria-label="Zdjęcie ${k}"><img src="${img(pid, k)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="info">
          <h2 id="sheetTitle">${esc(p.n)}</h2>
          <div class="rte">${p.s || '<p>Zapytaj o cenę i dostępne wersje tego modelu.</p>'}</div>
          <div class="acts">
            <a class="btn" href="mailto:biuro@michmet.pl?subject=${subject}">Zapytaj o ten model${DOT}</a>
            <a class="btn light" href="tel:+48501783989">501 783 989${DOT}</a>
          </div>
        </div>
      </div>
      ${p.d ? `<div class="desc"><div class="rte">${p.d}</div></div>` : ''}`;
    body.querySelectorAll('.thumbs button').forEach(b => b.addEventListener('click', () => {
      document.getElementById('galMain').src = img(pid, b.dataset.k);
      body.querySelectorAll('.thumbs button').forEach(x => x.classList.toggle('on', x === b));
    }));
    backLbl.textContent = cat.name;
    backTarget = `#kat-${cat.id}`;
  }

  function route() {
    const m = location.hash.match(/^#kat-([a-z0-9-]+)(?:\/model-(\d+))?$/);
    const cat = m && catById(m[1]);
    if (!cat) { if (!sheet.hidden) shut(); return; }
    if (m[2] && data.products[m[2]]) renderProduct(cat, m[2]);
    else renderCategory(cat);
    open();
    sheet.scrollTop = 0;
    sheet.focus({ preventScroll: true });
  }

  backBtn.addEventListener('click', () => {
    if (backTarget) location.hash = backTarget;
    else close();
  });
  closeBtn.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  addEventListener('hashchange', route);
  route();
})();
