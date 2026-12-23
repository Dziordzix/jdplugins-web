/* Podmiana zrzutów na podstronach wtyczek i komunikat, gdy obrazek się nie wczyta.
   Nazwa zrzutu jest w data-shot; pliki: <nazwa>-800.webp, <nazwa>-1200.webp, <nazwa>.webp. */
(function () {
  'use strict';

  const v = '?v=12'; // podbij po podmianie zrzutów, inaczej przeglądarki pokażą stare

  function watch(img) {
    function fail() {
      if (img.hidden) return;
      const note = document.createElement('p');
      note.className = 'missing';
      note.textContent = 'Nie udało się wczytać zrzutu. Odśwież stronę, żeby spróbować ponownie.';
      img.hidden = true;
      img.after(note);
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail();
  }
  document.querySelectorAll('.mat img').forEach(watch);

  document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
    const shot = gallery.querySelector('.shot');
    const img = shot.querySelector('img');
    const caption = shot.querySelector('figcaption');
    const buttons = Array.from(gallery.querySelectorAll('[data-shot]'));

    gallery.addEventListener('click', function (e) {
      const button = e.target.closest('[data-shot]');
      if (!button) return;

      const base = 'assets/shots/' + button.dataset.shot;
      const title = button.querySelector('b').textContent;
      const extra = button.querySelector('span');
      const note = button.dataset.note || (extra ? extra.textContent : '');
      const old = shot.querySelector('.missing');
      if (old) old.remove();

      img.hidden = false;
      img.alt = 'Okno wtyczki: ' + title;
      img.srcset = base + '-800.webp' + v + ' 800w, ' + base + '-1200.webp' + v + ' 1200w, ' + base + '.webp' + v + ' ' + img.getAttribute('width') + 'w';
      img.src = base + '-1200.webp' + v;
      const b = document.createElement('b');
      b.textContent = title + '. ';
      caption.replaceChildren(b, note);
      buttons.forEach(function (l) {
        if (l === button) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
    });
  });
})();
