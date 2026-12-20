/* JD Plugins – interaktywne mockupy GUI wtyczek (HTML/CSS/SVG, bez zależności). */
(function () {
  'use strict';

  const RIG_W = 960, RIG_H = 580;
  const PITCH_W = 440, PITCH_H = 340;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- kolory ---------- */
  function hexToRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hslToHex(h, s, l) {
    const f = n => {
      const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
      return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    };
    return rgbToHex(f(0), f(8), f(4));
  }
  /* jak lift()/ensureContrast() w AlbumData.cpp: odcień zostaje, jasność podniesiona na ciemnym szkle */
  function lift(hex, lMin) {
    const [h, s, l] = rgbToHsl(...hexToRgb(hex));
    const sat = s < 0.1 ? s : Math.min(0.85, Math.max(0.45, s));
    return hslToHex(h, sat, Math.max(l, lMin || 0.56));
  }
  function themeOf(preset, plugin) {
    if (preset && preset.colors) return preset.colors;
    if (preset && preset.palette) {
      const [shadow, , mid, accent, accent2, light] = preset.palette;
      return {
        accent: lift(accent, 0.58),
        accent2: lift(accent2, 0.62),
        bg: mix(shadow, '#000000', 0.62),
        panel: mix(mid, '#0b0b0d', 0.84),
        metal: mix(light, '#ffffff', 0.2)
      };
    }
    return plugin.colors;
  }
  function applyTheme(el, t) {
    el.style.setProperty('--acc', t.accent);
    el.style.setProperty('--acc2', t.accent2 || mix(t.accent, '#ffffff', 0.35));
    el.style.setProperty('--bg', t.bg);
    el.style.setProperty('--panel', t.panel);
    el.style.setProperty('--metal', t.metal);
  }

  /* ---------- formatowanie wartości ---------- */
  function fmt(k, v) {
    switch (k.fmt) {
      case 'db': return v.toFixed(1) + ' dB';
      case 'hz': return Math.round(v) + ' Hz';
      case 'pct': return Math.round(v) + '%';
      case 'st': return (v > 0 ? '+' : '') + Math.round(v) + ' st';
      default: return v.toFixed(1);
    }
  }

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- tooltip (jeden wspólny) ---------- */
  let tipEl = null, tipTimer = 0;
  function tipShow(target) {
    const text = target.getAttribute('data-tip');
    if (!text) return;
    if (!tipEl) { tipEl = h('div', 'jd-tip'); tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
    tipEl.textContent = text;
    const r = target.getBoundingClientRect();
    tipEl.classList.add('show');
    const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
    let x = r.left + r.width / 2 - tw / 2;
    let y = r.top - th - 10;
    x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
    if (y < 8) { y = r.bottom + 10; tipEl.classList.add('below'); } else tipEl.classList.remove('below');
    tipEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  function tipHide() { if (tipEl) tipEl.classList.remove('show'); }
  function bindTip(el, text) {
    el.setAttribute('data-tip', text);
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tipShow(el); });
    el.addEventListener('pointerleave', tipHide);
    el.addEventListener('focus', () => tipShow(el));
    el.addEventListener('blur', tipHide);
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') { tipShow(el); clearTimeout(tipTimer); tipTimer = setTimeout(tipHide, 1600); }
    });
  }
  window.addEventListener('scroll', tipHide, { passive: true });

  /* ---------- gałka ---------- */
  function makeKnob(def, opts) {
    const root = h('div', 'mk-knob' + (opts.size ? ' mk-knob--' + opts.size : ''));
    const face = h('div', 'mk-knob-face');
    face.tabIndex = opts.interactive ? 0 : -1;
    face.setAttribute('role', 'slider');
    face.setAttribute('aria-label', def.label);
    face.setAttribute('aria-valuemin', def.min);
    face.setAttribute('aria-valuemax', def.max);
    let ticks = '';
    for (let i = 0; i <= 10; i++) {
      const a = (-135 + i * 27) * Math.PI / 180;
      const x1 = 50 + Math.sin(a) * 45, y1 = 50 - Math.cos(a) * 45;
      const x2 = 50 + Math.sin(a) * (i % 5 === 0 ? 49 : 47.5), y2 = 50 - Math.cos(a) * (i % 5 === 0 ? 49 : 47.5);
      ticks += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
    }
    face.innerHTML =
      `<svg viewBox="0 0 100 100" aria-hidden="true">
        <g class="mk-ticks">${ticks}</g>
        <circle class="mk-arc-track" cx="50" cy="50" r="40" pathLength="100" stroke-dasharray="75 100" transform="rotate(135 50 50)"/>
        <circle class="mk-arc-val" cx="50" cy="50" r="40" pathLength="100" stroke-dasharray="0 100" transform="rotate(135 50 50)"/>
      </svg>
      <div class="mk-knob-cap"><div class="mk-knob-ptr"></div></div>`;
    const label = h('div', 'mk-knob-label', def.label);
    const value = h('div', 'mk-knob-value');
    root.append(face, label, value);
    if (def.tip) bindTip(face, def.tip);

    const arc = face.querySelector('.mk-arc-val');
    const ptr = face.querySelector('.mk-knob-ptr');
    let v = def.def;

    function render() {
      const f = (v - def.min) / (def.max - def.min);
      if (def.bipolar) {
        const start = 135 + 270 * Math.min(f, 0.5);
        arc.setAttribute('transform', `rotate(${start} 50 50)`);
        arc.setAttribute('stroke-dasharray', `${(75 * Math.abs(f - 0.5)).toFixed(3)} 100`);
      } else {
        arc.setAttribute('stroke-dasharray', `${(75 * f).toFixed(3)} 100`);
      }
      ptr.style.transform = `rotate(${-135 + 270 * f}deg)`;
      value.textContent = fmt(def, v);
      face.setAttribute('aria-valuenow', v);
      face.setAttribute('aria-valuetext', fmt(def, v));
      root.style.setProperty('--f', f.toFixed(3));
    }
    function quant(x) {
      x = Math.min(def.max, Math.max(def.min, x));
      if (def.step) x = Math.round(x / def.step) * def.step;
      return x;
    }
    function set(x, fromUser) {
      x = quant(x);
      if (x === v && !fromUser) { render(); return; }
      v = x; render();
      if (fromUser && opts.onChange) opts.onChange(def.id, v);
    }

    if (opts.interactive) {
      let startY = 0, startX = 0, startV = 0, dragging = false;
      face.addEventListener('pointerdown', e => {
        e.preventDefault();
        try { face.setPointerCapture(e.pointerId); } catch (err) { /* brak aktywnego wskaźnika */ }
        dragging = true; startY = e.clientY; startX = e.clientX; startV = v;
        root.classList.add('drag');
        face.focus({ preventScroll: true });
      });
      face.addEventListener('pointermove', e => {
        if (!dragging) return;
        const d = (startY - e.clientY) + (e.clientX - startX) * 0.5;
        const span = def.max - def.min;
        set(startV + d / (e.shiftKey ? 600 : 160) * span, true);
      });
      const end = () => { dragging = false; root.classList.remove('drag'); };
      face.addEventListener('pointerup', end);
      face.addEventListener('pointercancel', end);
      face.addEventListener('dblclick', () => { set(def.def, true); root.classList.add('reset'); setTimeout(() => root.classList.remove('reset'), 350); });
      face.addEventListener('wheel', e => {
        e.preventDefault();
        const span = def.max - def.min;
        const stepV = def.step || span / 100;
        set(v + (e.deltaY < 0 ? 1 : -1) * stepV * (def.step ? 1 : 2), true);
      }, { passive: false });
      face.addEventListener('keydown', e => {
        const span = def.max - def.min, stepV = def.step || span / 50;
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { set(v + stepV, true); e.preventDefault(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { set(v - stepV, true); e.preventDefault(); }
        else if (e.key === 'Home') { set(def.min, true); e.preventDefault(); }
        else if (e.key === 'End') { set(def.max, true); e.preventDefault(); }
      });
    }
    render();
    return { el: root, def, get: () => v, set };
  }

  /* ---------- animacja przejścia między presetami ---------- */
  function tweenKnobs(knobs, target, ms) {
    const from = {}, ids = Object.keys(target).filter(id => knobs[id]);
    ids.forEach(id => { from[id] = knobs[id].get(); });
    if (reduceMotion || !ms) { ids.forEach(id => knobs[id].set(target[id])); return; }
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      ids.forEach(id => {
        const k = knobs[id];
        const val = from[id] + (target[id] - from[id]) * e;
        k.set(k.def.step ? Math.round(val) : val);
      });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* =====================================================================
     RIG (TON / Death / Corpse / DSBM)
     ===================================================================== */
  function buildRig(p, opts) {
    const interactive = !!opts.interactive;
    const root = h('div', `mk mk-rig mk--${p.id} theme-${p.theme.deco} font-${p.theme.titleFont}`);
    root.style.width = RIG_W + 'px';
    root.style.height = RIG_H + 'px';
    const state = { preset: opts.preset != null ? opts.preset : (p.coverPreset || 0), mode: 0, values: {}, snaps: [null, null] };
    const knobs = {}, switches = {}, selects = {};
    const listeners = [];
    const emit = () => listeners.forEach(fn => fn(state));

    const onKnob = (id, v) => { state.values[id] = v; emit(); };

    /* tło / dekoracja */
    const bg = h('div', 'mk-bg');
    bg.innerHTML = decoFor(p.theme.deco);
    root.appendChild(bg);

    /* nagłówek */
    const head = h('header', 'mk-head');
    head.innerHTML = `<div class="mk-logo"><span class="mk-logo-t">${p.theme.title}</span><span class="mk-logo-s">${p.theme.subtitle}</span></div>`;
    const pbar = h('div', 'mk-pbar');
    const prev = h('button', 'mk-arrow', '‹'), next = h('button', 'mk-arrow', '›');
    prev.setAttribute('aria-label', 'Poprzedni preset'); next.setAttribute('aria-label', 'Następny preset');
    const pname = h('div', 'mk-pname');
    pbar.append(prev, pname, next);
    bindTip(pname, 'Przełączaj gotowe brzmienia');
    head.appendChild(pbar);

    let modeEl = null;
    if (p.modes) {
      modeEl = h('div', 'mk-seg');
      p.modes.forEach((m, i) => {
        const b = h('button', 'mk-seg-btn', m);
        b.addEventListener('click', () => interactive && setMode(i));
        modeEl.appendChild(b);
      });
      bindTip(modeEl, 'Rytm albo solówka');
      head.appendChild(modeEl);
    } else if (p.channelSwitch) {
      modeEl = h('div', 'mk-seg mk-seg--ch');
      p.channelSwitch.options.forEach((m, i) => {
        const b = h('button', 'mk-seg-btn', m);
        b.addEventListener('click', () => { if (!interactive) return; state.values[p.channelSwitch.id] = i; syncChannel(); emit(); });
        modeEl.appendChild(b);
      });
      bindTip(modeEl, p.channelSwitch.tip);
      head.appendChild(modeEl);
    }

    const meters = h('div', 'mk-meters');
    meters.innerHTML = `<div class="mk-meter" data-m="in"><i></i><span>IN</span></div><div class="mk-meter" data-m="out"><i></i><span>OUT</span></div><div class="mk-clip" title="">CLIP</div>`;
    bindTip(meters, 'Poziom wejścia i wyjścia');
    head.appendChild(meters);
    root.appendChild(head);

    /* lewa kolumna – presety */
    const side = h('aside', 'mk-presets mk-presets--' + p.presetStyle);
    const tiles = h('div', 'mk-tiles');
    p.presets.forEach((pr, i) => {
      const t = themeOf(pr, p);
      const b = h('button', 'mk-tile');
      b.style.setProperty('--tacc', t.accent);
      b.style.setProperty('--tbg', t.panel);
      b.innerHTML = p.presetStyle === 'list'
        ? `<span class="mk-tile-n">${pr.short}</span><span class="mk-tile-name">${pr.name}</span>`
        : `<span class="mk-tile-n">${pr.short}</span>`;
      b.setAttribute('aria-label', `${p.presetLabel} ${pr.short}: ${pr.name}`);
      if (p.presetStyle !== 'list') bindTip(b, pr.name);
      b.addEventListener('click', () => interactive && loadPreset(i, true));
      tiles.appendChild(b);
    });
    side.appendChild(tiles);
    const desc = h('div', 'mk-desc');
    side.appendChild(desc);
    root.appendChild(side);

    /* środek – gałki */
    const main = h('main', 'mk-main');
    p.groups.forEach(g => {
      const grp = h('section', 'mk-group');
      grp.innerHTML = `<h4>${g.title}</h4>`;
      const row = h('div', 'mk-knobs');
      g.knobs.forEach(kd => {
        const k = makeKnob(kd, { interactive, onChange: onKnob });
        knobs[kd.id] = k;
        row.appendChild(k.el);
      });
      grp.appendChild(row);
      main.appendChild(grp);
    });
    const selRow = h('div', 'mk-selects');
    (p.selects || []).forEach(sd => {
      const wrap = h('label', 'mk-select');
      wrap.innerHTML = `<span>${sd.label}</span>`;
      const s = document.createElement('select');
      s.disabled = !interactive;
      sd.options.forEach((o, i) => { const op = document.createElement('option'); op.value = i; op.textContent = o; s.appendChild(op); });
      s.addEventListener('change', () => { state.values[sd.id] = +s.value; flash(wrap); emit(); });
      wrap.appendChild(s);
      bindTip(wrap, sd.tip);
      selects[sd.id] = s;
      selRow.appendChild(wrap);
    });
    main.appendChild(selRow);
    root.appendChild(main);

    /* prawa kolumna – przełączniki + scope */
    const right = h('aside', 'mk-side');
    const sw = h('div', 'mk-switches');
    p.switches.forEach(sd => {
      const b = h('button', 'mk-switch');
      b.innerHTML = `<i class="mk-led"></i><span>${sd.label}</span>`;
      b.setAttribute('aria-pressed', 'false');
      bindTip(b, sd.tip);
      b.addEventListener('click', () => { if (!interactive) return; toggle(sd.id); });
      switches[sd.id] = b;
      sw.appendChild(b);
    });
    right.appendChild(sw);
    const scopeWrap = h('div', 'mk-scope');
    const canvas = document.createElement('canvas');
    canvas.width = 340; canvas.height = 200;
    scopeWrap.appendChild(canvas);
    scopeWrap.insertAdjacentHTML('beforeend', '<span class="mk-scope-l">Scope</span><div class="mk-tuner"><b>E</b><div class="mk-tuner-bar"><i></i></div><small>0 ct</small></div>');
    bindTip(scopeWrap, 'Tak mniej więcej zmienia się fala');
    right.appendChild(scopeWrap);
    root.appendChild(right);

    /* dół – tor sygnału */
    const chain = h('footer', 'mk-chain');
    p.chain.forEach(([label, swId], i) => {
      const c = h(swId && interactive ? 'button' : 'span', 'mk-chain-i' + (swId ? ' sw' : ''), label);
      c.dataset.sw = swId || '';
      if (swId) {
        bindTip(c, 'Kliknij: włącz / wyłącz');
        c.addEventListener('click', () => interactive && toggle(swId));
      }
      chain.appendChild(c);
      if (i < p.chain.length - 1) chain.appendChild(h('span', 'mk-chain-a', '›'));
    });
    root.appendChild(chain);

    /* ---------- logika ---------- */
    function flash(el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    function syncSwitches() {
      Object.keys(switches).forEach(id => {
        const on = !!state.values[id];
        switches[id].classList.toggle('on', on);
        switches[id].setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      chain.querySelectorAll('.mk-chain-i').forEach(c => {
        const id = c.dataset.sw;
        c.classList.toggle('off', !!id && !state.values[id]);
      });
      root.classList.toggle('tuner-on', !!state.values.tunerOn);
    }
    function syncSelects() {
      Object.keys(selects).forEach(id => { if (state.values[id] != null) selects[id].value = state.values[id]; });
    }
    function syncChannel() {
      if (!p.channelSwitch || !modeEl) return;
      const ch = state.values[p.channelSwitch.id] | 0;
      [...modeEl.children].forEach((b, i) => b.classList.toggle('on', i === ch));
      root.classList.toggle('ch-clean', ch === 0);
    }
    function syncMode() {
      if (!p.modes || !modeEl) return;
      [...modeEl.children].forEach((b, i) => b.classList.toggle('on', i === state.mode));
    }
    function toggle(id) {
      state.values[id] = state.values[id] ? 0 : 1;
      syncSwitches(); flash(switches[id]); emit();
    }
    function applyValues(vals, animate) {
      const keep = {};
      (p.selects || []).forEach(s => { if (s.keep && state.values[s.id] != null) keep[s.id] = state.values[s.id]; });
      Object.assign(state.values, vals, keep);
      tweenKnobs(knobs, vals, animate ? 420 : 0);
      syncSwitches(); syncSelects(); syncChannel();
    }
    function loadPreset(i, animate) {
      const n = p.presets.length;
      state.preset = (i + n) % n;
      const pr = p.presets[state.preset];
      state.snaps = [Object.assign({}, pr.values), Object.assign({}, pr.lead || pr.values)];
      applyValues(state.snaps[state.mode], animate);
      applyTheme(root, themeOf(pr, p));
      pname.innerHTML = `<small>${p.presetLabel} ${pr.short}</small><b>${pr.name}</b>`;
      desc.innerHTML = `<b>${pr.name}</b><span>${pr.sub}</span>`;
      [...tiles.children].forEach((t, k) => t.classList.toggle('on', k === state.preset));
      if (animate) { flash(pname); root.classList.remove('morph'); void root.offsetWidth; root.classList.add('morph'); }
      emit();
    }
    function setMode(m) {
      if (m === state.mode) return;
      state.snaps[state.mode] = Object.assign({}, state.values);   // jak migawki RHYTHM / LEAD we wtyczce
      state.mode = m;
      applyValues(state.snaps[m], true);
      syncMode(); emit();
    }

    prev.addEventListener('click', () => interactive && loadPreset(state.preset - 1, true));
    next.addEventListener('click', () => interactive && loadPreset(state.preset + 1, true));

    loadPreset(state.preset, false);
    syncMode();

    /* ---------- scope + mierniki ---------- */
    const ctx = canvas.getContext('2d');
    const inBar = meters.querySelector('[data-m="in"] i'), outBar = meters.querySelector('[data-m="out"] i');
    const clip = meters.querySelector('.mk-clip');
    let phase = 0, lvl = 0, tunerCents = 0;

    function scopeParams() {
      const v = state.values;
      const clean = p.channelSwitch ? !v[p.channelSwitch.id] : false;
      const gain = v.gain != null ? v.gain / 10 : 0.6;
      let drive = gain * (clean ? 0.35 : 1) + (v.boostOn ? 0.12 : 0) + (v.preGain ? v.preGain / 60 : 0) + (v.boostDrive && v.boostOn ? 0.05 : 0);
      if (v.channel === 0) drive *= 0.5;
      return {
        drive: Math.min(1.3, drive),
        low: (v.bass != null ? v.bass : 5) / 10 + (v.depth != null ? v.depth / 40 : 0),
        mid: (v.mid != null ? v.mid : 5) / 10,
        high: ((v.treble != null ? v.treble : 5) + (v.presence != null ? v.presence : 5)) / 20,
        verb: v.reverbOn || v.revOn ? Math.max(0.25, (v.reverbMix != null ? v.reverbMix / 50 : 0.5)) : 0,
        echo: v.delayOn || v.dlyOn ? (v.delayMix != null ? Math.max(0.3, v.delayMix / 40) : 0.6) : 0,
        chorus: v.chorusOn || v.modOn ? (v.chorusMix != null ? Math.max(0.3, v.chorusMix / 50) : 0.6) : 0,
        gate: v.gateOn != null ? !!v.gateOn : true,
        level: (v.master != null ? v.master / 10 : 0.6)
      };
    }
    function wave(x, t, s) {
      const f = 2.2;
      let y = Math.sin((x * f + t) * Math.PI * 2) * (0.75 + s.mid * 0.25)
        + Math.sin((x * f * 0.5 + t * 0.5) * Math.PI * 2) * 0.35 * s.low
        + Math.sin((x * f * 3 + t * 3) * Math.PI * 2) * 0.22 * s.high
        + Math.sin((x * f * 7 + t * 5) * Math.PI * 2) * 0.07 * s.high * s.drive;
      const k = 0.7 + s.drive * s.drive * 9;
      return Math.tanh(k * y) / Math.tanh(k);
    }
    function drawScope(dt) {
      const s = scopeParams();
      const W = canvas.width, H = canvas.height;
      phase += dt * 0.00035 * (1 + s.drive);
      const css = getComputedStyle(root);
      const acc = css.getPropertyValue('--acc').trim() || '#ccc';
      const acc2 = css.getPropertyValue('--acc2').trim() || '#fff';
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * i / 4); ctx.stroke(); }
      for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(W * i / 8, 0); ctx.lineTo(W * i / 8, H); ctx.stroke(); }
      const env = 0.55 + 0.45 * Math.abs(Math.sin(phase * 1.7));
      const amp = H * 0.36 * env;
      const path = (off, a, alpha, width, color) => {
        ctx.beginPath();
        for (let px = 0; px <= W; px += 3) {
          const x = px / W;
          const y = H / 2 - wave(x, phase - off, s) * amp * a;
          px ? ctx.lineTo(px, y) : ctx.moveTo(px, y);
        }
        ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
      };
      if (s.verb) for (let i = 1; i <= 4; i++) path(i * 0.05, 1 - i * 0.12, 0.08 * s.verb, 6, acc2);
      if (s.echo) for (let i = 1; i <= 3; i++) path(i * 0.23, 0.75 - i * 0.18, 0.22 * Math.min(1, s.echo), 1.5, acc2);
      if (s.chorus) path(Math.sin(phase * 3) * 0.04, 0.96, 0.4 * Math.min(1, s.chorus), 1.5, acc2);
      ctx.shadowColor = acc; ctx.shadowBlur = 10;
      path(0, 1, 1, 2.4, acc);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;

      lvl += ((0.45 + 0.4 * env * (0.6 + s.drive * 0.4)) - lvl) * 0.2;
      inBar.style.transform = `scaleY(${(0.35 + env * 0.4).toFixed(3)})`;
      outBar.style.transform = `scaleY(${Math.min(1, lvl * (0.6 + s.level * 0.6)).toFixed(3)})`;
      clip.classList.toggle('on', s.drive > 1.08 && s.level > 0.85);

      if (state.values.tunerOn) {
        tunerCents += ((Math.sin(phase * 2.3) * 14 + Math.sin(phase * 7.1) * 4) - tunerCents) * 0.1;
        const tb = scopeWrap.querySelector('.mk-tuner-bar i');
        tb.style.transform = `translateX(${(tunerCents * 2).toFixed(1)}px)`;
        scopeWrap.querySelector('.mk-tuner small').textContent = (tunerCents > 0 ? '+' : '') + Math.round(tunerCents) + ' ct';
        scopeWrap.querySelector('.mk-tuner').classList.toggle('ok', Math.abs(tunerCents) < 3);
      }
    }

    return {
      el: root, w: RIG_W, h: RIG_H, state,
      onChange: fn => listeners.push(fn),
      frame: drawScope,
      drawStatic: () => drawScope(0),
      loadPreset: i => loadPreset(i, true),
      nextPreset: () => loadPreset(state.preset + 1, true),
      destroy: () => {}
    };
  }

  /* =====================================================================
     GRAVESHIFT (pitch shifter)
     ===================================================================== */
  const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  /* przepisane z tuningText() w PluginEditor.cpp */
  function tuningText(st) {
    if (st === 0) return 'E STANDARD';
    if (st === -12) return 'E  →  E  OCTAVE DOWN';
    if (st === 12) return 'E  →  E  OCTAVE UP';
    const idx = (((4 + st) % 12) + 12) % 12;
    return 'E STD  →  ' + NOTE[idx] + (st < 0 ? ' STD  (LOW)' : ' STD  (HIGH)');
  }

  function skull(cls) {
    return `<svg class="${cls}" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2C10 2 3 9 3 18c0 6 3 10 7 12v6c0 2 1 3 3 3h2v-4h2v4h6v-4h2v4h2c2 0 3-1 3-3v-6c4-2 7-6 7-12C37 9 30 2 20 2z"/><ellipse cx="13" cy="19" rx="4.5" ry="5" class="h"/><ellipse cx="27" cy="19" rx="4.5" ry="5" class="h"/><path d="M20 24l-2.5 5h5z" class="h"/></svg>`;
  }

  function buildPitch(p, opts) {
    const interactive = !!opts.interactive;
    const root = h('div', `mk mk-pitch mk--${p.id} font-${p.theme.titleFont}`);
    root.style.width = PITCH_W + 'px';
    root.style.height = PITCH_H + 'px';
    applyTheme(root, p.colors);
    const state = { values: { pitch: opts.cover ? -5 : 0, mix: 100 } };
    const listeners = [];
    const emit = () => listeners.forEach(fn => fn(state));

    root.innerHTML = `
      <div class="mk-damask"></div><div class="mk-dust"></div>
      ${skull('sk sk-tl')}${skull('sk sk-tr')}${skull('sk sk-bl')}${skull('sk sk-br')}
      <div class="gs-title"><b>GraveShift</b><small>OCTAVE  PITCH  SHIFTER</small></div>
      <div class="gs-row"></div>
      <div class="gs-skulls">${skull('sk-mini').repeat(9)}</div>`;
    const row = root.querySelector('.gs-row');
    const knobs = {};
    const kPitch = makeKnob(p.knobs[0], { interactive, size: 'xl', onChange: (id, v) => { state.values[id] = v; update(); emit(); } });
    const kMix = makeKnob(p.knobs[1], { interactive, size: 'xl', onChange: (id, v) => { state.values[id] = v; update(); emit(); } });
    knobs.pitch = kPitch; knobs.mix = kMix;
    const disp = h('div', 'gs-display');
    disp.innerHTML = `${skull('gs-emblem')}<div class="gs-screen"><b class="gs-st"></b><span class="gs-tune"></span><i class="gs-mixbar"><em></em></i></div>`;
    bindTip(disp, 'Pokazuje nowy strój gitary');
    row.append(kPitch.el, disp, kMix.el);

    const stEl = disp.querySelector('.gs-st'), tuneEl = disp.querySelector('.gs-tune'), mixEl = disp.querySelector('.gs-mixbar em');
    function update() {
      const st = Math.round(state.values.pitch);
      stEl.textContent = (st > 0 ? '+' : '') + st + ' st';
      tuneEl.textContent = tuningText(st);
      mixEl.style.width = state.values.mix + '%';
      root.classList.toggle('shifted', st !== 0);
    }
    kPitch.set(state.values.pitch); kMix.set(state.values.mix); update();

    return {
      el: root, w: PITCH_W, h: PITCH_H, state,
      onChange: fn => listeners.push(fn),
      set: (vals, animate) => {
        Object.assign(state.values, vals);
        tweenKnobs(knobs, vals, animate ? 380 : 0);
        setTimeout(update, animate ? 400 : 0);
        update(); emit();
      },
      frame: () => {}, drawStatic: () => {}, destroy: () => {}
    };
  }

  /* ---------- dekoracje tła ---------- */
  function decoFor(kind) {
    switch (kind) {
      case 'arches': {
        let a = '';
        for (let i = 0; i < 9; i++) a += `<span style="left:${i * 11.5 - 2}%"></span>`;
        return `<div class="deco-arches">${a}</div><div class="deco-grain"></div>`;
      }
      case 'holo': return '<div class="deco-holo"></div><div class="deco-grain"></div>';
      case 'glass': return '<div class="deco-glass"></div><div class="deco-grain"></div>';
      case 'forest': {
        let t = '';
        for (let i = 0; i < 22; i++) {
          const x = (i * 4.7 + (i % 3) * 1.3) % 100, hgt = 45 + ((i * 37) % 40), w = 1 + (i % 4) * 0.6, o = 0.25 + ((i * 13) % 50) / 100;
          t += `<i style="left:${x.toFixed(1)}%;height:${hgt}%;width:${w.toFixed(1)}%;opacity:${o.toFixed(2)}"></i>`;
        }
        return `<div class="deco-forest">${t}</div><div class="deco-mist"></div><div class="deco-grain"></div>`;
      }
      default: return '<div class="deco-grain"></div>';
    }
  }

  /* ---------- skalowanie do kontenera ---------- */
  function fit(mk, container) {
    const holder = h('div', 'mk-fit');
    holder.appendChild(mk.el);
    container.appendChild(holder);
    const doFit = () => {
      const maxH = container.dataset.contain ? container.clientHeight
        : container.dataset.maxVh ? window.innerHeight * +container.dataset.maxVh : Infinity;
      const minS = container.dataset.minScale ? +container.dataset.minScale : 0.1;
      const s = Math.max(minS, Math.min(container.clientWidth / mk.w, maxH / mk.h)) || 0.1;
      mk.el.style.transform = `scale(${s.toFixed(4)})`;
      holder.style.width = (mk.w * s).toFixed(1) + 'px';
      holder.style.height = (mk.h * s).toFixed(1) + 'px';
    };
    doFit();
    const ro = new ResizeObserver(() => requestAnimationFrame(doFit));
    ro.observe(container);
    window.addEventListener('resize', doFit);
    mk.unfit = () => { ro.disconnect(); window.removeEventListener('resize', doFit); };
    return mk;
  }

  window.JDMockup = {
    create(plugin, opts) {
      opts = opts || {};
      return plugin.layout === 'pitch' ? buildPitch(plugin, opts) : buildRig(plugin, opts);
    },
    fit,
    themeOf,
    bindTip,
    makeKnob
  };
})();
