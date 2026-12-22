"""Sprawdza stronę przed publikacją: python tools/check.py
Lokalne linki i kotwice, pliki z srcset, wielkość liter w ścieżkach (GitHub Pages ją rozróżnia),
wymiary obrazków, atrybuty alt, powtórzone id i nieużywane zrzuty."""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts}
errors, used = [], set()


class Page(HTMLParser):
    VOID = {"meta", "link", "img", "br", "base", "hr", "input"}

    def __init__(self, name):
        super().__init__()
        self.name, self.ids, self.refs, self.stack, self.h1 = name, [], [], [], 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in self.VOID:
            self.stack.append(tag)
        self.h1 += tag == "h1"
        if "id" in a:
            self.ids.append(a["id"])
        self.refs += [a[k] for k in ("href", "src") if k in a and tag != "base"]
        self.refs += [s.split()[0] for s in a.get("srcset", "").split(",") if s.strip()]
        if "data-shot" in a:
            self.refs += [f"assets/shots/{a['data-shot']}{s}.webp" for s in ("-800", "-1200", "")]
        if tag == "img" and not {"alt", "width", "height"} <= a.keys():
            errors.append(f"{self.name}: obrazek bez alt/width/height: {a.get('src')}")

    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop() != tag:
            errors.append(f"{self.name}: źle zamknięty znacznik </{tag}>, linia {self.getpos()[0]}")


pages = {}
for path in sorted(ROOT.glob("*.html")):
    page = pages[path.name] = Page(path.name)
    page.feed(path.read_text(encoding="utf-8"))
    if page.stack:
        errors.append(f"{path.name}: niezamknięte znaczniki {page.stack}")
    if page.h1 != 1:
        errors.append(f"{path.name}: nagłówków h1: {page.h1}")
    if len(page.ids) != len(set(page.ids)):
        errors.append(f"{path.name}: powtórzone id")

for name, page in pages.items():
    for ref in page.refs:
        if ref.startswith("https://"):
            continue
        if ref.startswith("/"):
            errors.append(f"{name}: ścieżka od korzenia domeny nie zadziała na Pages: {ref}")
            continue
        target, _, anchor = ref.partition("#")
        target = target.partition("?")[0]
        target = target or name
        used.add(target)
        if target not in FILES:
            errors.append(f"{name}: brak pliku {target}")
        elif anchor and anchor not in pages[target].ids:
            errors.append(f"{name}: brak kotwicy {ref}")

for ref in re.findall(r"url\('\.\./([^']+)'\)", (ROOT / "css/style.css").read_text(encoding="utf-8")):
    if ref not in FILES:
        errors.append(f"style.css: brak pliku {ref}")

for shot in sorted(f for f in FILES if f.startswith("assets/shots/")):
    if shot not in used:
        errors.append(f"nieużywany zrzut: {shot}")

print("\n".join(errors) or f"OK: {len(pages)} stron, {len(used)} plików z linków, brak błędów")
sys.exit(bool(errors))
