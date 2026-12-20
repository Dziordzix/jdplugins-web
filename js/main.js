/* JD Plugins – logika strony */
(function () {
  'use strict';

  const PLUGINS = window.JD_PLUGINS;
  const FILTERS = window.JD_FILTERS;
  const M = window.JDMockup;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);

  function plural(n, one, few, many) {
    if (n === 1) return one;
    const d = n % 10, dd = n % 100;
    return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many;
  }

  /* ---------- statystyki w hero ---------- */
  const presetCount = PLUGINS.reduce((s, p) => s + p.presets.length * (p.modes ? 2 : 1), 0);
  const knobCount = PLUGINS.reduce((s, p) => s + (p.groups ? p.groups.reduce((a, g) => a + g.knobs.length, 0) : p.knobs.length), 0);
  $('#stat-plugins').textContent = PLUGINS.length;
  $('#stat-plugins-l').textContent = plural(PLUGINS.length, 'Wtyczka', 'Wtyczki', 'Wtyczek');
  $('#stat-presets').textContent = presetCount;
  $('#stat-presets-l').textContent = plural(presetCount, 'Preset', 'Presety', 'Presetów');
  $('#stat-knobs').textContent = knobCount;
  $('#stat-knobs-l').textContent = plural(knobCount, 'Gałka do kręcenia', 'Gałki do kręcenia', 'Gałek do kręcenia');

  /* ---------- filtry ---------- */
  const filterBar = $('#filters');
  FILTERS.forEach((f, i) => {
    const b = document.createElement('button');
    b.className = 'filter' + (i === 0 ? ' on' : '');
    b.type = 'button';
    b.dataset.f = f.id;
    const count = f.id === 'all' ? PLUGINS.length : PLUGINS.filter(p => p.categories.includes(f.id)).length;
    b.innerHTML = `${f.label}<span>${count}</span>`;
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.addEventListener('click', () => applyFilter(f.id));
    filterBar.appendChild(b);
  });

  function applyFilter(id) {
    filterBar.querySelectorAll('.filter').forEach(b => {
      const on = b.dataset.f === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    let shown = 0;
    document.querySelectorAll('.card').forEach(c => {
      const ok = id === 'all' || c.dataset.cats.split(' ').includes(id);
      c.classList.toggle('hide', !ok);
      if (ok) { c.style.setProperty('--i', shown++); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    });
  }

  /* ---------- karty ---------- */
  const grid = $('#grid');
  const covers = [];
  PLUGINS.forEach((p, i) => {
    const card = document.createElement('article');
    card.className = 'card reveal';
    card.dataset.cats = p.categories.join(' ');
    card.dataset.id = p.id;
    card.style.setProperty('--i', i);
    const catLabels = p.categories.map(c => (FILTERS.find(f => f.id === c) || {}).label).filter(Boolean);
    card.innerHTML = `
      <button class="card-cover" type="button" aria-label="Otwórz ${p.name}">
        <div class="cover-stage"></div>
        <span class="cover-sheen"></span>
        <span class="cover-open">Otwórz i pobaw się</span>
      </button>
      <div class="card-body">
        <div class="card-top">
          <h3>${p.name}</h3>
          <span class="chip chip-genre">${p.genre}</span>
        </div>
        <dl class="facts">
          <div><dt>Inspiracja</dt><dd>${p.inspiration}</dd></div>
          <div><dt>Dla kogo</dt><dd>${p.forWho}</dd></div>
        </dl>
        <div class="how"><span class="how-t">Na czym polega</span>
          <ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
        </div>
        <div class="card-foot">
          <div class="tags">${catLabels.map(c => `<span class="tag">${c}</span>`).join('')}</div>
          <button class="btn-open" type="button">Zobacz <span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    grid.appendChild(card);

    const stage = card.querySelector('.cover-stage');
    stage.dataset.contain = '1';
    const mk = M.create(p, { interactive: false, preset: p.coverPreset, cover: true });
    M.fit(mk, stage);
    requestAnimationFrame(() => mk.drawStatic());
    covers.push(mk);

    const open = () => openModal(p.id);
    card.querySelector('.card-cover').addEventListener('click', open);
    card.querySelector('.btn-open').addEventListener('click', open);

    /* przechylenie + połysk za kursorem */
    let cycle = 0;
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--px', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--py', (y * 100).toFixed(1) + '%');
      if (!reduceMotion) card.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg'), card.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !mk.nextPreset || reduceMotion) return;
      clearInterval(cycle);
      cycle = setInterval(() => { mk.nextPreset(); mk.drawStatic(); }, 1100);
    });
    card.addEventListener('pointerleave', () => {
      clearInterval(cycle);
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- modal ---------- */
  const modal = $('#modal');
  const stage = $('#modal-stage');
  modal.inert = true;
  let active = null, activeIdx = -1, lastFocus = null, waveCanvas = null;

  function openModal(id, fromHash) {
    const idx = PLUGINS.findIndex(p => p.id === id);
    if (idx < 0) return;
    const p = PLUGINS[idx];
    if (!modal.classList.contains('open')) lastFocus = document.activeElement;
    activeIdx = idx;
    if (active && active.unfit) active.unfit();
    modal.inert = false;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-lock');
    stage.innerHTML = '';
    stage.dataset.maxVh = p.layout === 'pitch' ? 0.5 : 0.62;
    stage.dataset.minScale = p.layout === 'pitch' ? 0.7 : 0.6;   // na telefonie: gałki da się złapać palcem

    $('#m-genre').textContent = p.genre;
    $('#m-title').textContent = p.name;
    $('#m-insp').textContent = p.inspiration;
    $('#m-who').textContent = p.forWho;
    $('#m-points').innerHTML = p.points.map(x => `<li>${x}</li>`).join('');
    $('#m-stats').innerHTML = p.stats.map(([n, l]) => `<div class="stat-chip"><b>${n}</b><span>${l}</span></div>`).join('');

    active = M.create(p, { interactive: true, preset: p.coverPreset });
    M.fit(active, stage);
    modal.dataset.layout = p.layout;
    buildExtra(p);
    modal.querySelector('.modal-panel').scrollTop = 0;
    if (!fromHash) history.replaceState(null, '', '#' + p.id);
    setTimeout(() => $('#m-close').focus({ preventScroll: true }), 50);
  }

  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modal.inert = true;
    document.documentElement.classList.remove('modal-lock');
    if (active && active.unfit) active.unfit();
    active = null; waveCanvas = null;
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* panel „Spróbuj” – dla GraveShift szybkie stroje i porównanie fali */
  function buildExtra(p) {
    const extra = $('#m-extra');
    extra.innerHTML = '';
    if (p.layout !== 'pitch') {
      extra.innerHTML = `<div class="try">
        <span class="try-i"><svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><circle cx="12" cy="12" r="4"/></svg> Przeciągnij gałkę w górę / w dół</span>
        <span class="try-i"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/></svg> Klikaj presety i efekty</span>
        <span class="try-i"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v5M12 16v.5"/></svg> Najedź, żeby zobaczyć podpowiedź</span>
        <span class="try-i"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2-5M5 4v4h4"/></svg> Dwuklik = wartość domyślna</span>
      </div>`;
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'pitch-extra';
    wrap.innerHTML = `<div class="quick"><span class="quick-l">Szybkie stroje</span><div class="quick-b"></div></div>
      <div class="wave-box"><canvas width="900" height="220"></canvas>
        <div class="wave-legend"><span class="lg-dry">Twoja gitara</span><span class="lg-wet">Po przestrojeniu</span></div></div>`;
    const qb = wrap.querySelector('.quick-b');
    p.quick.forEach(q => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'qbtn'; b.textContent = q.label;
      b.addEventListener('click', () => {
        active.set({ pitch: q.pitch, mix: q.mix != null ? q.mix : 100 }, true);
        qb.querySelectorAll('.qbtn').forEach(x => x.classList.toggle('on', x === b));
      });
      qb.appendChild(b);
    });
    extra.appendChild(wrap);
    waveCanvas = wrap.querySelector('canvas');
  }

  let wavePhase = 0;
  function drawWave(dt) {
    if (!waveCanvas || !active) return;
    const c = waveCanvas, ctx = c.getContext('2d'), W = c.width, H = c.height;
    const st = Math.round(active.state.values.pitch), mix = active.state.values.mix / 100;
    const ratio = Math.pow(2, st / 12);
    wavePhase += dt * 0.0004;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(40,44,60,0.08)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * i / 4); ctx.stroke(); }
    const line = (fr, amp, color, width, alpha) => {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const t = x / W * 3.2 * fr + wavePhase * fr;
        const y = H / 2 - (Math.sin(t * Math.PI * 2) * 0.8 + Math.sin(t * Math.PI * 4) * 0.2) * amp;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); ctx.globalAlpha = 1;
    };
    line(1, H * 0.32, '#9aa1ae', 2, 0.25 + 0.75 * (1 - mix));
    ctx.shadowColor = '#a57aff'; ctx.shadowBlur = 12;
    line(ratio, H * 0.32, '#8b5cf6', 3, 0.2 + 0.8 * mix);
    ctx.shadowBlur = 0;
  }

  $('#m-close').addEventListener('click', closeModal);
  $('#modal-backdrop').addEventListener('click', closeModal);
  $('#m-prev').addEventListener('click', () => openModal(PLUGINS[(activeIdx - 1 + PLUGINS.length) % PLUGINS.length].id));
  $('#m-next').addEventListener('click', () => openModal(PLUGINS[(activeIdx + 1) % PLUGINS.length].id));
  $('#m-share').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#' + PLUGINS[activeIdx].id;
    const btn = $('#m-share');
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: PLUGINS[activeIdx].name + ' · JD Plugins', url });
      else { await navigator.clipboard.writeText(url); btn.classList.add('ok'); btn.querySelector('span').textContent = 'Skopiowano!'; }
    } catch (e) { /* anulowane */ }
    setTimeout(() => { btn.classList.remove('ok'); btn.querySelector('span').textContent = 'Udostępnij'; }, 1800);
  });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {   // fokus zostaje w modalu
      const f = [...modal.querySelectorAll('button:not([disabled]), select, [tabindex="0"]')].filter(x => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  function fromHash() {
    const id = location.hash.slice(1);
    if (id && PLUGINS.some(p => p.id === id)) openModal(id, true);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- pętla animacji (scope w modalu) ---------- */
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(64, now - last); last = now;
    if (active && !document.hidden) { active.frame(reduceMotion ? 0 : dt); drawWave(reduceMotion ? 0 : dt); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- połysk za myszką ---------- */
  const root = document.documentElement;
  let mx = 0.5, my = 0.3, raf = 0;
  window.addEventListener('pointermove', e => {
    mx = e.clientX / window.innerWidth; my = e.clientY / window.innerHeight;
    if (!raf) raf = requestAnimationFrame(() => {
      root.style.setProperty('--mx', mx.toFixed(4));
      root.style.setProperty('--my', my.toFixed(4));
      raf = 0;
    });
  }, { passive: true });

  /* ---------- pojawianie się sekcji ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- gałka w hero („Połysk”) ---------- */
  const heroKnob = M.makeKnob({ id: 'shine', label: 'Połysk', min: 0, max: 10, def: 6, fmt: 'knob', tip: 'Pokręć mną!' },
    { interactive: true, size: 'hero', onChange: (id, v) => setShine(v) });
  $('#hero-knob').appendChild(heroKnob.el);
  heroKnob.set(6);
  let shine = 0.6;
  function setShine(v) { shine = v / 10; root.style.setProperty('--shine', shine.toFixed(3)); }
  setShine(6);

  /* ---------- brokat (canvas) ---------- */
  const glitter = $('#glitter');
  const g = glitter.getContext('2d');
  let gw = 0, gh = 0, dpr = 1, flakes = [];
  function resizeGlitter() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    gw = window.innerWidth; gh = window.innerHeight;
    glitter.width = gw * dpr; glitter.height = gh * dpr;
    const n = Math.round(Math.min(140, gw * gh / 9000));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * gw, y: Math.random() * gh, r: 0.6 + Math.random() * 1.6,
      p: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.8, hue: [210, 280, 330, 180, 45][Math.floor(Math.random() * 5)]
    }));
  }
  resizeGlitter();
  window.addEventListener('resize', resizeGlitter);
  function drawGlitter(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, gw, gh);
    const cx = mx * gw, cy = my * gh;
    for (const f of flakes) {
      const d = Math.hypot(f.x - cx, f.y - cy);
      const near = Math.max(0, 1 - d / 260);
      const tw = Math.pow(Math.max(0, Math.sin(t * 0.0012 * f.s + f.p)), 6);
      const a = Math.min(1, (tw * 0.75 + near * 0.9) * (0.25 + shine));
      if (a < 0.03) continue;
      const r = f.r * (1 + near * 1.2);
      g.globalAlpha = a;
      g.fillStyle = `hsl(${f.hue} 80% 88%)`;
      g.beginPath(); g.arc(f.x, f.y, r, 0, Math.PI * 2); g.fill();
      if (tw > 0.6 || near > 0.5) {   // gwiazdka
        g.strokeStyle = '#ffffff'; g.lineWidth = 0.8;
        const L = r * 4.5;
        g.beginPath(); g.moveTo(f.x - L, f.y); g.lineTo(f.x + L, f.y); g.moveTo(f.x, f.y - L); g.lineTo(f.x, f.y + L); g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  if (!reduceMotion) {
    const gl = t => { if (!document.hidden && !modal.classList.contains('open')) drawGlitter(t); requestAnimationFrame(gl); };
    requestAnimationFrame(gl);
  } else drawGlitter(1000);

  /* ---------- rok w stopce ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
