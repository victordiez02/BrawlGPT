"""Carga de datos e integridad de los YAML que se despliegan."""

from pathlib import Path

import pytest
import yaml
from pydantic import ValidationError

from app.config import DATA_DIR
from app.data import get_meta, get_prompts, load_meta

ACTIVE_META = DATA_DIR / "meta" / "mar2025"

BRAWLERS = """
categories:
  Tank: [Bull, Frank]
  Healer: [Frank]
brawlers:
  - {name: Bull, tier: A, counters: [Tank, Nadie]}
  - {name: Frank, counters: [Bull, Tank, Bull]}
"""


def write_meta(folder: Path, maps: str) -> Path:
    (folder / "brawlers.yaml").write_text(BRAWLERS, encoding="utf-8")
    (folder / "maps.yaml").write_text(maps, encoding="utf-8")
    return folder


def test_load_meta_reads_brawlers_and_maps(tmp_path: Path):
    folder = write_meta(tmp_path, "- {name: Mapa, mode: Gem Grab, first_pick: [Bull]}")

    meta = load_meta(folder)

    assert meta.brawlers["Bull"].categories == ["Tank"]
    assert meta.brawlers["Frank"].categories == ["Tank", "Healer"]
    assert meta.brawlers["Frank"].tier is None
    assert meta.maps["Mapa"].first_pick == ["Bull"]
    assert meta.maps["Mapa"].last_pick == []


def test_category_counters_are_expanded_without_self_or_duplicates(tmp_path: Path):
    meta = load_meta(write_meta(tmp_path, "[]"))

    # Frank es counter de Bull por ser Tank; Bull lo es de Frank por su nombre.
    assert meta.brawlers["Bull"].counters == []
    assert meta.brawlers["Frank"].counters == ["Bull"]


def test_active_meta_has_no_contradictions_or_gaps():
    brawlers = get_meta().brawlers

    for brawler in brawlers.values():
        assert brawler.categories, f"{brawler.name} no tiene categoría"
        for name in brawler.counters:
            assert brawler.name not in brawlers[name].counters


def test_a_typo_in_a_key_is_an_error(tmp_path: Path):
    folder = write_meta(tmp_path, "- {name: Mapa, mode: Gem Grab, firstpick: [Bull]}")

    with pytest.raises(ValidationError, match="firstpick"):
        load_meta(folder)


def test_active_meta_only_references_known_brawlers_and_categories():
    # Se lee el YAML en bruto porque `load_meta` descarta los nombres desconocidos.
    data = yaml.safe_load((ACTIVE_META / "brawlers.yaml").read_text(encoding="utf-8"))
    names = [b["name"] for b in data["brawlers"]]
    known = set(names)
    unknown = [n for members in data["categories"].values() for n in members]
    unknown += [
        n
        for b in data["brawlers"]
        for n in b["counters"]
        if n not in data["categories"]
    ]
    for game_map in get_meta().maps.values():
        unknown += game_map.first_pick + game_map.other_picks + game_map.last_pick
        unknown += game_map.notes

    assert len(names) == len(known), "hay brawlers duplicados"
    assert set(unknown) - known == set()


def test_prompts_cover_the_whole_draft():
    phases = get_prompts().phases

    assert [p.number for p in phases] == [1, 2, 3, 4]
    # Cada fase empieza donde acaba la anterior, hasta completar los 6 picks.
    made = 0
    for phase in phases:
        assert phase.picks_made == made
        made += phase.picks_to_make
    assert made == 6
