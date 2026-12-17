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
        self.filters = set()
        self.categories = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            name = values["id"]
            if name in self.ids:
                self.errors.append(f"Duplicate ID {name}")
            self.ids.add(name)
        if tag == "img" and "alt" not in values:
            self.errors.append(f"Missing alt attribute on line {self.getpos()[0]}")
        if "data-filter" in values:
            self.filters.add(values["data-filter"])
        if "data-kind" in values:
            self.categories.add(values["data-kind"])
        for attr in ("href", "src"):
            if attr in values:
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

    if page.filters != page.categories | {"all"}:
        page.errors.append("Project filters and categories do not match")
    if (ROOT / "CNAME").read_text().strip() != "jflynn.dev":
        page.errors.append("Unexpected GitHub Pages domain")
    if page.errors:
        raise SystemExit("\n".join(page.errors))
    print("Portfolio checks passed.")


if __name__ == "__main__":
    check()
