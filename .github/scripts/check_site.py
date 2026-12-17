"""Check the static site offline, using only the Python standard library."""

from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]


class Portfolio(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = set()
        self.errors = []
        self.references = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            name = values["id"]
            if name in self.ids:
                self.errors.append(f"Duplicate ID {name}")
            self.ids.add(name)
        if tag == "img" and "alt" not in values:
            self.errors.append(f"Missing alt attribute on line {self.getpos()[0]}")
        for attr in ("aria-labelledby", "aria-controls", "aria-describedby"):
            self.references.update((values.get(attr) or "").split())
        if tag == "a" and not (values.get("href") or "").strip():
            self.errors.append(f"Missing link on line {self.getpos()[0]}")
        if tag in ("img", "script") and "src" in values and not (values["src"] or "").strip():
            self.errors.append(f"Empty source on line {self.getpos()[0]}")
        for attr in ("href", "src"):
            if values.get(attr):
                self.links.add(values[attr])


def check():
    page = Portfolio()
    page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    page.close()
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    page.links.update(re.findall(r"""url\(\s*["']?([^"')]+)""", css))
    for link in sorted(page.links):
        target = urlsplit(link)
        if target.scheme or target.netloc:
            continue
        if target.path:
            path = ROOT / unquote(target.path.lstrip("/"))
            if not path.is_file() or path.stat().st_size == 0:
                page.errors.append(f"Missing or empty file {target.path}")
        elif target.fragment not in page.ids:
            page.errors.append(f"Unresolved link {link!r}")

    for name in sorted(page.references - page.ids):
        page.errors.append(f"Unresolved accessibility reference {name!r}")
    if (ROOT / "CNAME").read_text().strip() != "jflynn.dev":
        page.errors.append("Unexpected GitHub Pages domain")
    if page.errors:
        raise SystemExit("\n".join(page.errors))
    print("Portfolio checks passed.")


if __name__ == "__main__":
    check()
