/* JD Plugins – filtry, karty i podgląd. Bez animacji i efektów, tylko proste DOM. */
(function () {
  'use strict';

  const PLUGINS = window.JD_PLUGINS;
  const FILTERS = window.JD_FILTERS;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shotSrc = (id, small) => `assets/shots/${id}${small ? '-sm' : ''}.webp`;
  const NO_SHOT = 'Brak zrzutu z FL Studio w folderze';
  const SOURCES = {
    render: ['Render GUI z kodu wtyczki', 'Prawdziwe okno wtyczki zapisane przez jej program testowy'],
    app: ['Zrzut okna wtyczki', 'Zrzut działającej wtyczki (wersja Standalone)']
  };

  function plural(n, one, few, many) {
    if (n === 1) return one;
    const d = n % 10, dd = n % 100;
    return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many;
  }

  /* ---------- liczby w nagłówku ---------- */
  $('#stat-plugins').textContent = PLUGINS.length;
  $('#stat-plugins-l').textContent = plural(PLUGINS.length, 'Wtyczka', 'Wtyczki', 'Wtyczek');
  const shots = PLUGINS.reduce((s, p) => s + p.shots.length, 0);
  $('#stat-shots').textContent = shots;
  $('#stat-shots-l').textContent = plural(shots, 'Zdjęcie GUI', 'Zdjęcia GUI', 'Zdjęć GUI');

  /* ---------- filtry ---------- */
  const bar = $('#filters');
  FILTERS.forEach((f, i) => {
    const count = f.id === 'all' ? PLUGINS.length : PLUGINS.filter(p => p.categories.includes(f.id)).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter';
    b.dataset.f = f.id;
    b.dataset.tip = f.tip;
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.innerHTML = `${esc(f.label)} <span>${count}</span>`;
    b.addEventListener('click', () => applyFilter(f.id));
    bar.appendChild(b);
  });
  function applyFilter(id) {
    bar.querySelectorAll('.filter').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === id ? 'true' : 'false'));
    document.querySelectorAll('.card').forEach(c => { c.hidden = !(id === 'all' || c.dataset.cats.split(' ').includes(id)); });
  }

  /* ---------- karty ---------- */
  const grid = $('#grid');
  PLUGINS.forEach(p => {
    const cats = p.categories.map(c => (FILTERS.find(f => f.id === c) || {}).label).filter(Boolean);
    const media = p.shots.length
      ? `<img src="${shotSrc(p.shots[0][0], true)}" alt="${esc(p.name)} – ${esc(p.shots[0][1])}" width="720" height="464" loading="lazy" decoding="async">`
      : `<span class="no-shot">${NO_SHOT}</span>`;
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.cats = p.categories.join(' ');
    card.innerHTML = `
      <button class="card-media${p.shots.length ? '' : ' empty'}" type="button" aria-label="Otwórz podgląd: ${esc(p.name)}">${media}</button>
      <div class="card-body">
        <div class="card-top">
          <h3>${esc(p.name)}</h3>
          <span class="chip">${esc(p.genre)}</span>
        </div>
        <dl class="facts">
          <div><dt>Inspiracja</dt><dd>${esc(p.inspiration)}</dd></div>
          <div><dt>Dla kogo</dt><dd>${esc(p.forWho)}</dd></div>
        </dl>
        <ul class="points">${p.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="card-foot">
          <div class="tags">${cats.map(c => `<span class="tag">${esc(c)}</span>`).join('')}</div>
          <button class="btn-open" type="button">Podgląd</button>
        </div>
      </div>`;
    card.querySelector('.card-media').addEventListener('click', () => openView(p.id));
    card.querySelector('.btn-open').addEventListener('click', () => openView(p.id));
    grid.appendChild(card);
  });

  /* ---------- podgląd (natywny <dialog>) ---------- */
  const dlg = $('#view');
  let current = -1;

  function showShot(p, i) {
    const box = $('#v-media');
    if (!p.shots.length) {
      box.innerHTML = `<div class="no-shot big">${NO_SHOT}<small>Folder: ${esc(p.folder)}</small></div>`;
      $('#v-thumbs').innerHTML = '';
      return;
    }
    const [id, cap, kind] = p.shots[i];
    const [srcLabel, srcTip] = SOURCES[kind] || SOURCES.render;
    box.innerHTML = `<img src="${shotSrc(id)}" alt="${esc(p.name)} – ${esc(cap)}" decoding="async">
      <p class="caption"><span>${esc(cap)}</span><span class="badge" data-tip="${srcTip}" tabindex="0">${srcLabel}</span></p>`;
    const img = box.querySelector('img');
    const cap1 = () => { img.style.width = `min(100%, ${Math.round(img.naturalWidth * 1.5)}px)`; };   // małe zrzuty bez rozmycia
    if (img.complete && img.naturalWidth) cap1(); else img.addEventListener('load', cap1, { once: true });
    $('#v-thumbs').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
  }

  function openView(id) {
    const idx = PLUGINS.findIndex(p => p.id === id);
    if (idx < 0) return;
    current = idx;
    const p = PLUGINS[idx];
    $('#v-genre').textContent = p.genre;
    $('#v-title').textContent = p.name;
    $('#v-insp').textContent = p.inspiration;
    $('#v-who').textContent = p.forWho;
    $('#v-points').innerHTML = p.points.map(x => `<li>${esc(x)}</li>`).join('');
    $('#v-stats').innerHTML = p.stats.map(([n, l, t]) => `<span class="stat" data-tip="${esc(t)}" tabindex="0"><b>${esc(n)}</b> ${esc(l)}</span>`).join('');
    const thumbs = $('#v-thumbs');
    thumbs.innerHTML = p.shots.length > 1
      ? p.shots.map(([sid, cap], k) => `<button type="button" data-k="${k}" aria-label="${esc(cap)}" data-tip="${esc(cap)}"><img src="${shotSrc(sid, true)}" alt="" loading="lazy" width="160" height="100"></button>`).join('')
      : '';
    thumbs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => showShot(p, +b.dataset.k)));
    showShot(p, 0);
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
  }

  dlg.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // klik w tło zamyka
  $('#v-close').addEventListener('click', () => dlg.close());
  $('#v-prev').addEventListener('click', () => openView(PLUGINS[(current - 1 + PLUGINS.length) % PLUGINS.length].id));
  $('#v-next').addEventListener('click', () => openView(PLUGINS[(current + 1) % PLUGINS.length].id));
  $('#v-copy').addEventListener('click', async () => {
    const btn = $('#v-copy');
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0] + '#' + PLUGINS[current].id);
      btn.textContent = 'Skopiowano';
    } catch (e) { btn.textContent = 'Nie udało się'; }
    setTimeout(() => { btn.textContent = 'Kopiuj link'; }, 1600);
  });

  function fromHash() {
    const id = location.hash.slice(1);
    if (PLUGINS.some(p => p.id === id)) openView(id);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  $('#year').textContent = new Date().getFullYear();
})();
