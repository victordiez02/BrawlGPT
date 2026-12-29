"""Carga de datos e integridad de los JSON que se despliegan."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from conftest import META_JSON

from app.data import load_meta, load_prompts


@pytest.fixture
def small_meta(tmp_path: Path) -> Path:
    file = tmp_path / "meta.json"
    file.write_text(
        json.dumps(
            {
                "categories": {"Tank": ["Bull", "Frank"]},
                "brawlers": [
                    {"name": "Bull", "tier": "A", "counters": ["Tank", "Nadie"]},
                    {"name": "Frank", "counters": ["Bull", "Tank", "Bull"]},
                ],
                "maps": [{"name": "Mapa", "mode": "Gem Grab", "first_pick": ["Bull"]}],
            }
        ),
        encoding="utf-8",
    )
    return file


def test_load_meta_assigns_category_from_the_category_list(small_meta: Path):
    brawlers, _ = load_meta(small_meta)

    assert brawlers["Bull"].category == "Tank"
    assert brawlers["Frank"].tier is None


def test_load_meta_expands_category_counters_without_self_or_duplicates(
    small_meta: Path,
):
    brawlers, _ = load_meta(small_meta)

    assert brawlers["Bull"].counters == ["Frank"]
    assert brawlers["Frank"].counters == ["Bull"]


def test_load_meta_fills_map_defaults(small_meta: Path):
    _, maps = load_meta(small_meta)

    assert maps["Mapa"].first_pick == ["Bull"]
    assert maps["Mapa"].last_pick == []
    assert maps["Mapa"].indestructible_walls is False


@pytest.mark.parametrize("loader", [load_meta, load_prompts])
def test_loaders_fail_clearly_when_the_file_is_missing(loader, tmp_path: Path):
    with pytest.raises(FileNotFoundError, match="no encontrado"):
        loader(tmp_path / "no-existe.json")


def test_active_meta_only_references_known_brawlers_and_categories():
    data = json.loads(META_JSON.read_text(encoding="utf-8"))
    names = [b["name"] for b in data["brawlers"]]
    categories = data["categories"]
    known = set(names)
    unknown: list[str] = []

    for category, members in categories.items():
        unknown += [f"{category}: {m}" for m in members if m not in known]
    for brawler in data["brawlers"]:
        unknown += [
            f"{brawler['name']} counters: {c}"
            for c in brawler.get("counters", [])
            if c not in known and c not in categories
        ]
    for game_map in data["maps"]:
        for field in ("first_pick", "other_picks", "last_pick"):
            unknown += [
                f"{game_map['name']} {field}: {n}"
                for n in game_map.get(field, [])
                if n not in known
            ]

    assert len(names) == len(known), "hay brawlers duplicados"
    assert unknown == []


def test_prompts_cover_the_four_draft_phases(prompts):
    assert set(prompts["phases"]) == {"1", "2", "3", "4"}
    for phase in prompts["phases"].values():
        assert phase["name"]
        assert phase["picks_to_make"] in (1, 2)
        assert phase["system"]
