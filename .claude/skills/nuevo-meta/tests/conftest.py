"""Ningún test sale a internet ni toca el proyecto de verdad."""

import io
import urllib.error
import urllib.request
from pathlib import Path

import pytest
import yaml

import brawlzone
import build_meta
import check_meta
from fake_site import Brawler, Map, Site

REAL_URLOPEN = urllib.request.urlopen


class Web:
    """Sirve las páginas de un `Site` en lugar de BrawlZone."""

    def __init__(self) -> None:
        self.pages: dict[str, str] = {}
        self.requested: list[str] = []
        self.offline = False

    def serve(self, site: Site) -> None:
        self.pages = site.pages()

    def urlopen(self, request, timeout=None):
        url = request.full_url
        self.requested.append(url)
        if self.offline or url not in self.pages:
            raise urllib.error.URLError(f"sin respuesta: {url}")
        return io.BytesIO(self.pages[url].encode("utf-8"))


@pytest.fixture(autouse=True)
def web(monkeypatch, request) -> Web:
    fake = Web()
    if "live" not in request.keywords:
        monkeypatch.setattr(urllib.request, "urlopen", fake.urlopen)
    # Los scripts cambian estos ajustes; cada test empieza con los originales.
    monkeypatch.setattr(brawlzone, "CACHE", None)
    monkeypatch.setattr(brawlzone, "TIMEOUT", brawlzone.TIMEOUT)
    monkeypatch.setattr(brawlzone, "PAUSE", 0)
    return fake


@pytest.fixture
def site() -> Site:
    return Site(
        season=52,
        brawlers=[
            Brawler("surge", "Surge", tier="A", beaten_by=[("Mr. P", 900, 5.0)]),
            Brawler("mr-p", "Mr. P", tier="S", kind="Controller"),
            Brawler("bo", "Bo", tier="S", kind="Controller"),
            Brawler("piper", "Piper", tier="E", kind="Marksman"),
            Brawler("buzz-lightyear", "Buzz Lightyear", tier="S"),
        ],
        maps=[
            Map(
                "gem-grab",
                "hard-rock-mine",
                top=["Bo", "Mr. P", "Surge", "Piper"],
                legendary=["Piper", "Mr. P"],
            ),
            Map("knockout", "belles-rock", top=["Piper"], legendary=["Bo"]),
        ],
    )


def write_yaml(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(yaml.safe_dump(data, sort_keys=False), encoding="utf-8")


@pytest.fixture
def project(tmp_path, monkeypatch) -> Path:
    """Un proyecto mínimo con un meta activo, `jan2027`."""
    config = tmp_path / "backend" / "app" / "config.py"
    config.parent.mkdir(parents=True)
    config.write_text(
        'META_VERSION = os.getenv("META_VERSION", "jan2027")\n', encoding="utf-8"
    )
    folder = tmp_path / "backend" / "data" / "meta" / "jan2027"
    write_yaml(
        folder / "brawlers.yaml",
        {
            "categories": {"Damage Dealer": ["Surge", "Retired"], "Control": ["Bo"]},
            "brawlers": [{"name": "Surge"}, {"name": "Mr. P"}, {"name": "Bo"}],
        },
    )
    write_yaml(
        folder / "maps.yaml",
        [
            {"name": "Hard Rock Mine", "indestructible_walls": True},
            {"name": "Belle's Rock", "indestructible_walls": True},
        ],
    )
    maps = (folder / "maps.yaml").read_text(encoding="utf-8")
    (folder / "maps.yaml").write_text(
        f"# Temporada de Ranked: 52\n{maps}", encoding="utf-8"
    )

    monkeypatch.setattr(check_meta, "ROOT", tmp_path)
    monkeypatch.setattr(check_meta, "STATE", tmp_path / "docs/meta/.revision.json")
    monkeypatch.setattr(build_meta, "ROOT", tmp_path)
    monkeypatch.setattr(build_meta, "META", tmp_path / "backend" / "data" / "meta")
    return tmp_path
