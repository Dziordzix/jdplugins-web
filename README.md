# JD Plugins

Strona-portfolio moich autorskich wtyczek VST3 (gitara, bas, narzędzia studyjne).
Czysty HTML/CSS/JS, bez budowania i bez zależności – działa od razu na GitHub Pages.

## Wtyczki

| Wtyczka | Inspiracja | Folder źródłowy |
|---|---|---|
| TON Studio Suite | Type O Negative · gothic doom | `wtyczka_T0N` |
| Death Studio Suite | Death · death metal | `wtyczka_death_public` |
| Corpse Studio Suite | Cannibal Corpse · brutal death metal | `wtyczka_corpse_public` |
| DSBM Guitar Rig | Depresyjny black metal | `Claude_wtyczka` |
| GraveShift | Niskie stroje, pitch shifter | `wtyczka_pitch` |

## Zdjęcia GUI

W folderach wtyczek nie ma gotowych zrzutów z FL Studio ani innych grafik. Zdjęcia w `assets/shots/`
to prawdziwe okna wtyczek zapisane do PNG przez ich własne programy testowe (ten sam kod edytora,
który rysuje okno w FL Studio), potem przekonwertowane do WebP:

```powershell
# TON (zapisuje ui_0..6.png do podanego folderu)
TON_Studio_Suite_Public\build\TONPublicOfflineTest_artefacts\Release\TONPublicOfflineTest.exe <folder> --ui
# Death (album_1..7.png)
build\DSSTests_artefacts\Release\DSSTests.exe --only none --snapshots <folder>
# Corpse (ui_01..16.png)
build\CorpseStudioTests_artefacts\Release\CorpseStudioTests.exe ui <folder> 1
# DSBM (<prefix>_main.png + _edit1..3.png)
build\DSBMTests_artefacts\Release\DSBMTests.exe --dump-gui <folder>\dsbm
```

GraveShift nie ma takiego trybu, więc jego zdjęcie to zrzut okna działającej wersji Standalone
(`build\GraveShift_artefacts\Release\Standalone\GraveShift.exe`), przycięty do samego interfejsu.
Na stronie ma podpis „Zrzut okna wtyczki” (w `js/data.js` trzeci element `'app'`).

Żeby dodać lub podmienić zdjęcie: zapisz je jako `assets/shots/<nazwa>.webp` (oraz mniejsze
`<nazwa>-sm.webp`, ok. 720 px szerokości) i dopisz w `js/data.js` do listy `shots`
wpis `['<nazwa>', 'Opis zdjęcia']`.

## Struktura

```
index.html            strona
css/style.css         wygląd (jasny, statyczne kolory, bez animacji)
js/data.js            DANE: nazwy, opisy, lista zdjęć – tu zmieniasz teksty
js/main.js            filtry, karty, okno podglądu
assets/shots/         zdjęcia GUI (pełne + *-sm.webp do kart)
assets/               favicon, ikona, obrazek podglądu linku (og-image.png)
.nojekyll             GitHub Pages serwuje pliki 1:1 (bez Jekylla)
```

## Podgląd lokalny

Wystarczy otworzyć `index.html` w przeglądarce. Albo (lepiej) uruchomić mały serwer:

```powershell
cd jdplugins-web
python -m http.server 8000
# potem otwórz http://localhost:8000
```

## Wdrożenie na GitHub Pages

Strona jest już wdrożona: repozytorium `Dziordzix/jdplugins-web`, GitHub Pages z gałęzi `main`
(folder `/`). Adres: **https://dziordzix.github.io/jdplugins-web/**

Aktualizacja po zmianach (np. w `js/data.js`):

```powershell
cd jdplugins-web
git add .
git commit -m "Opis zmiany"
git push
```

Po ok. minucie nowa wersja jest na żywo (postęp: zakładka **Actions** → *pages build and deployment*).

Od zera, na nowym koncie (dla przypomnienia):

```powershell
git init -b main; git add .; git commit -m "Pierwsza wersja"
gh repo create jdplugins-web --public --source . --push
gh api -X POST repos/{owner}/jdplugins-web/pages -f "source[branch]=main" -f "source[path]=/"
```

Link do konkretnej wtyczki: dopisz `#ton`, `#death`, `#corpse`, `#dsbm` albo `#graveshift`
(np. `.../jdplugins-web/#graveshift`). Przycisk **Kopiuj link** w oknie podglądu kopiuje taki link.

## Uwaga

Nazwy zespołów służą tylko do opisu inspiracji. Projekt prywatny, niezwiązany z wykonawcami
ani producentami sprzętu.
