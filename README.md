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

Podglądy GUI to interaktywne mockupy w HTML/CSS/SVG. Zakresy gałek, presety i palety kolorów
są przepisane z kodu wtyczek (`Parameters.cpp`, `FactoryBanks.cpp`, `AlbumData.cpp`, `FactoryPresets.h`).

## Struktura

```
index.html            strona
css/style.css         wygląd (jasny metal, perła, brokat) + mockupy wtyczek
js/data.js            DANE: nazwy, opisy, gałki, presety – tu zmieniasz teksty
js/mockup.js          silnik mockupów (gałki, przełączniki, presety, scope)
js/main.js            karty, filtry, okno szczegółów, efekty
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
(np. `.../jdplugins-web/#graveshift`). Przycisk **Udostępnij** w oknie wtyczki kopiuje taki link.

## Uwaga

Nazwy zespołów służą tylko do opisu inspiracji. Projekt prywatny, niezwiązany z wykonawcami
ani producentami sprzętu.
