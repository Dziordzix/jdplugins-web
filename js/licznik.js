/* Licznik odwiedzin: bez ciasteczek i bez zapisywania czegokolwiek u odwiedzających.
   Dane trafiają do PostHoga (serwery w UE), ogląda się je w aplikacji JD Stats.

   Żeby nie liczyć własnych wejść, otwórz na danym urządzeniu https://jdplugins.pl/?nie-licz=1
   (z powrotem: ?nie-licz=0). Tylko wtedy w przeglądarce zostaje jeden znacznik. */
(function () {
  'use strict';

  const KLUCZ = 'phc_wgzfUSQHmso2UKeyaJJUXfgBk3QfhtGYR4m6UMQoRuN2'; // publiczny klucz: pozwala tylko wysyłać zdarzenia
  const ZNACZNIK = 'jd-nie-licz';

  function pamiec(fn) { try { return fn(window.localStorage); } catch (e) { return null; } }

  const wybor = new URLSearchParams(location.search).get('nie-licz');
  if (wybor === '1') pamiec(function (s) { s.setItem(ZNACZNIK, '1'); });
  if (wybor === '0') pamiec(function (s) { s.removeItem(ZNACZNIK); });
  const pomijaj = pamiec(function (s) { return s.getItem(ZNACZNIK); }) === '1';

  if (wybor === '1' || wybor === '0') {
    const info = document.createElement('p');
    info.setAttribute('role', 'status');
    info.style.cssText = 'max-width:none;padding:.75rem 1.25rem;background:#1c1b20;color:#fff;text-align:center';
    info.textContent = pomijaj
      ? 'Gotowe. Wejścia z tej przeglądarki nie są liczone.'
      : wybor === '1'
        ? 'Nie udało się tego zapamiętać. Wyłącz tryb prywatny i otwórz link jeszcze raz.'
        : 'Wejścia z tej przeglądarki są znowu liczone.';
    document.body.prepend(info);
    history.replaceState(null, '', location.pathname + location.hash);
  }

  if (pomijaj || location.hostname !== 'jdplugins.pl') return;

  const naglowek = document.querySelector('h1 .sr') || document.querySelector('h1');
  const strona = location.pathname === '/' || location.pathname === '/index.html' ? 'Strona główna' : naglowek.textContent.trim();

  /* ---- gdzie ktoś jest na stronie ---- */
  const sekcje = Array.from(document.querySelectorAll('main section, footer'));
  function nazwa(el) {
    if (el.matches('footer')) return 'Stopka';
    if (el.classList.contains('hero')) return 'Góra strony';
    const h2 = el.querySelector('h2');
    return el.getAttribute('aria-label') || (h2 ? h2.textContent.trim() : 'Góra strony');
  }
  function gdzie() {
    const dol = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (dol && window.scrollY > 0) return nazwa(sekcje[sekcje.length - 1]);
    const linia = window.innerHeight * 0.6;
    let wynik = 'Góra strony';
    sekcje.forEach(function (el) { if (el.getBoundingClientRect().top <= linia) wynik = nazwa(el); });
    return wynik;
  }
  let najdalej = 0;
  function przewin() {
    const calosc = document.documentElement.scrollHeight;
    najdalej = Math.max(najdalej, Math.min(100, Math.round((window.scrollY + window.innerHeight) / calosc * 100)));
  }
  window.addEventListener('scroll', przewin, { passive: true });

  /* ---- ile sekund strona była na ekranie ---- */
  let suma = 0;
  let od = document.visibilityState === 'visible' ? performance.now() : null;
  function sekundy() { return Math.round((suma + (od === null ? 0 : performance.now() - od)) / 1000); }

  const wejscie = Math.random().toString(36).slice(2) + Date.now().toString(36);
  let naInstagram = false;

  function start() {
    const ph = window.posthog;
    if (!ph) return;
    ph.init(KLUCZ, {
      api_host: 'https://eu.i.posthog.com',
      defaults: '2026-08-30',
      cookieless_mode: 'always',
      person_profiles: 'never',
      autocapture: false,
      rageclick: false,
      capture_pageview: false,
      capture_pageleave: true,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true,
      disable_external_dependency_loading: true
    });

    function wyslij(zdarzenie, dane, odRazu) {
      ph.capture(zdarzenie, Object.assign({ strona: strona, wejscie: wejscie }, dane),
        odRazu ? { send_instantly: true, transport: 'sendBeacon' } : undefined);
    }
    wyslij('$pageview');

    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href*="instagram.com/jdplugins"]');
      if (link) {
        naInstagram = true;
        wyslij('klik_instagram', { przycisk: link.closest('.buy') ? 'Sprawdź' : '@jdplugins' }, true);
        return;
      }
      const zrzut = e.target.closest('[data-shot]');
      if (zrzut) wyslij('klik_preset', { preset: zrzut.querySelector('b').textContent });
    });
    document.querySelectorAll('.faq details').forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) wyslij('otwarte_pytanie', { pytanie: d.querySelector('summary').textContent });
      });
    });

    // Telefony często ubijają kartę bez ostrzeżenia, więc stan idzie przy każdym schowaniu strony.
    // Zliczane jest tylko ostatnie zgłoszenie z danego wejścia.
    function schowana() {
      if (od === null) return;
      suma += performance.now() - od;
      od = null;
      przewin();
      wyslij('koniec_ogladania', { sekcja: gdzie(), przewiniete: najdalej, sekundy: sekundy(), na_instagram: naInstagram }, true);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') schowana();
      else if (od === null) { od = performance.now(); naInstagram = false; }
    });
    window.addEventListener('pagehide', schowana);
    window.addEventListener('pageshow', function (e) { if (e.persisted && od === null) od = performance.now(); });
  }

  const s = document.createElement('script');
  s.src = 'js/posthog.js?v=1';
  s.onload = start;
  document.head.append(s);
})();
