/* Podmiana zrzutów na podstronach wtyczek i komunikat, gdy obrazek się nie wczyta.
   Bez JavaScriptu strona działa dalej: pozycje listy są zwykłymi linkami do zdjęć. */
(function () {
  'use strict';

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
    const full = shot.querySelector('a');
    const caption = shot.querySelector('figcaption');
    const links = Array.from(gallery.querySelectorAll('.pick a'));

    gallery.addEventListener('click', function (e) {
      const link = e.target.closest('.pick a');
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();

      const src = link.getAttribute('href');
      const title = link.querySelector('b').textContent;
      const extra = link.querySelector('span');
      const note = link.dataset.note || (extra ? extra.textContent : '');
      const old = shot.querySelector('.missing');
      if (old) old.remove();

      img.hidden = false;
      img.alt = 'Okno wtyczki: ' + title;
      img.srcset = src.replace('.webp', '-sm.webp') + ' 800w, ' + src + ' ' + img.getAttribute('width') + 'w';
      img.src = src;
      full.href = src;
      const b = document.createElement('b');
      b.textContent = title + '. ';
      caption.replaceChildren(b, note);
      links.forEach(function (l) {
        if (l === link) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
    });
  });
})();
