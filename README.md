# JD Plugins

Portfolio autorskich wtyczek VST3 do gitary i basu: **https://jdplugins.pl/**

Czysty HTML, CSS i odrobina JavaScriptu. Bez budowania; jedyna zewnętrzna część to licznik odwiedzin (PostHog).

| Podstrona | Wtyczka | Folder źródłowy |
|---|---|---|
| `ton.html` | TON Studio Suite | `wtyczka_T0N/TON_Studio_Suite_Public` |
| `death.html` | Death Studio Suite | `wtyczka_death_public` |
| `corpse.html` | Corpse Studio Suite | `wtyczka_corpse_public` |
| `dsbm.html` | DSBM Guitar Rig | `Claude_wtyczka` |
| `graveshift.html` | GraveShift | `wtyczka_pitch/GraveShift` |

## Struktura

```
index.html        strona główna: do czego służą wtyczki i karty wtyczek
*.html            podstrony wtyczek, teksty zmieniasz bezpośrednio w nich
404.html          strona błędu (ma <base href="/">, bo strona stoi w katalogu głównym domeny)
css/style.css     wygląd; kolory wtyczek są na górze pliku (.ton, .death, ...)
js/main.js        podmiana zrzutów i komunikat, gdy obraz się nie wczyta
js/licznik.js     licznik odwiedzin: wejścia, kliknięcia „Sprawdź”, moment wyjścia; bez ciasteczek
js/posthog.js     biblioteka PostHoga, z której korzysta licznik; nie edytować
assets/shots/     zrzuty: <nazwa>.webp (pełny), <nazwa>-1200.webp i <nazwa>-800.webp
assets/fonts/     Archivo (licencja OFL), okrojone do znaków używanych na stronie
favicon.ico       ikonka strony dla Google i starszych przeglądarek; to samo logo: assets/favicon.svg i favicon-192.png
sitemap.xml       lista stron dla Google; nową podstronę dopisz też tutaj
robots.txt        pozwala wyszukiwarkom czytać stronę i wskazuje sitemap.xml
tools/check.py    test linków, plików i obrazków
.nojekyll         GitHub Pages podaje pliki 1:1
CNAME             własna domena (jdplugins.pl), nie usuwać
```

Font zawiera litery polskie i podstawową łacinę. Inne znaki (np. `é`) pokażą się fontem systemowym.

Po zmianie `css/style.css` lub `js/main.js` podbij `?v=12` w plikach HTML, żeby przeglądarki pobrały nową wersję.
Po podmianie zrzutów podbij też `v` na początku `js/main.js`.

## Licznik odwiedzin

Statystyki pokazuje aplikacja JD Stats. Żeby nie liczyć własnych wejść, otwórz raz w każdej swojej przeglądarce
https://jdplugins.pl/?nie-licz=1 (cofnięcie: `?nie-licz=0`). Po zmianie `js/licznik.js` podbij jego `?v=1` w plikach HTML.
Licznik działa tylko pod adresem jdplugins.pl, więc podgląd na komputerze niczego nie wysyła.

## Zrzuty

W folderach wtyczek nie ma zrzutów z FL Studio. Obrazy to prawdziwe okna wtyczek zapisane przez ich
programy testowe:

```powershell
TONPublicOfflineTest.exe <folder> --ui 2
DSSTests.exe --only none --snapshots <folder>
CorpseStudioTests.exe ui <folder> 2
DSBMTests.exe --dump-gui <folder>\dsbm
```

Obrazy na stronie są wyrenderowane tą samą metodą w skali 2x (GraveShift 3x), z kopii tych programów
ze zmienionym trzecim argumentem `createComponentSnapshot`. GraveShift nie ma własnego programu do zrzutów.

Nowa pozycja w galerii to jeden `<li>` z przyciskiem `data-shot="<nazwa>"` w liście `.pick`, na wzór pozostałych.

## Podgląd i publikacja

```powershell
python -m http.server 8000     # http://localhost:8000/
python tools/check.py          # przed publikacją
git add -A
git commit -m "Opis zmiany"
git push
```

Pages publikuje gałąź `main`, zwykle po około minucie.

JD Plugins nie jest związane z producentami sprzętu.
