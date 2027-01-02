"""El meta que sale de juntar las cifras con lo escrito a mano."""

import sys

import pytest
import yaml

import build_meta
import check_meta
from conftest import write_yaml

MANUAL = {
    "tiers": {"S": ["Surge"], "D": ["Bo"]},
    "categories": {"Antitank": ["Surge"]},
    "counters": {"Bo": ["Piper"]},
    "notes": {"Surge": "Jumps walls."},
    "maps": {
        "Hard Rock Mine": {
            "first_pick": ["Surge"],
            "other_picks": ["Piper"],
            "last_pick": ["Mr. P"],
            "strategy": "Hold the mine.",
            "notes": {"Surge": "Strong here."},
        },
    },
}


def build(monkeypatch, project, manual) -> tuple[dict, list[dict]]:
    write_yaml(project / "docs/meta/may2027/manual.yaml", manual)
    monkeypatch.setattr(sys, "argv", ["build_meta.py", "may2027"])
    build_meta.main()
    folder = project / "backend/data/meta/may2027"
    return (
        yaml.safe_load((folder / "brawlers.yaml").read_text(encoding="utf-8")),
        yaml.safe_load((folder / "maps.yaml").read_text(encoding="utf-8")),
    )


def entries(data: list[dict]) -> dict[str, dict]:
    return {entry["name"]: entry for entry in data}


@pytest.fixture
def served(web, site, project):
    web.serve(site)
    return site


@pytest.mark.parametrize(
    ("stats", "pros", "expected"),
    [
        ("S", "S", "S"),
        ("S", "D", "B"),
        ("D", "S", "B"),
        ("A", "B", "A"),
        ("B", "A", "B"),
        ("E", None, "D"),
        (None, "A", "A"),
        (None, None, None),
    ],
)
def test_blend_averages_and_numbers_win_ties(stats, pros, expected):
    assert build_meta.blend(stats, pros) == expected


def test_writes_the_format_the_web_reads(served, project, monkeypatch):
    brawlers, maps = build(monkeypatch, project, MANUAL)
    assert set(brawlers) == {"categories", "brawlers"}
    assert entries(brawlers["brawlers"])["Surge"] == {
        "name": "Surge",
        # A en las cifras y S para los pros: en empate ganan las cifras.
        "tier": "A",
        "note": "Jumps walls.",
        "counters": ["Mr. P"],
    }
    assert list(maps[0]) == [
        "name",
        "mode",
        "indestructible_walls",
        "first_pick",
        "other_picks",
        "last_pick",
        "strategy",
        "notes",
    ]


def test_leaves_the_season_so_the_next_check_is_up_to_date(
    served, project, monkeypatch
):
    build(monkeypatch, project, MANUAL)
    season, brawlers, maps = check_meta.meta("may2027")
    assert season == 52
    assert brawlers == {"Surge", "Mr. P", "Bo", "Piper"}
    assert maps == {"hard-rock-mine", "belles-rock"}


def test_categories_come_from_the_previous_meta_and_the_manual(
    served, project, monkeypatch
):
    brawlers, _ = build(monkeypatch, project, MANUAL)
    assert brawlers["categories"] == {
        "Damage Dealer": ["Surge"],  # "Retired" ya no existe
        "Control": ["Bo", "Mr. P"],  # Mr. P es nuevo: su clase de BrawlZone
        "Antitank": ["Surge"],
        "Sniper": ["Piper"],
    }


def test_counters_need_enough_edge_and_enough_games(served, web, project, monkeypatch):
    surge = served.brawlers[0]
    surge.beaten_by = [
        ("Mr. P", 900, 9.0),
        ("Bo", 900, build_meta.MIN_EDGE - 0.1),
        ("Piper", build_meta.MIN_GAMES - 1, 9.0),
    ]
    web.serve(served)
    brawlers, _ = build(monkeypatch, project, {})
    assert entries(brawlers["brawlers"])["Surge"]["counters"] == ["Mr. P"]


def test_counters_also_come_from_who_each_one_beats(served, web, project, monkeypatch):
    served.brawlers[1].beats = [("Bo", 900, -6.0)]  # Mr. P gana a Bo
    web.serve(served)
    brawlers, _ = build(monkeypatch, project, {})
    assert entries(brawlers["brawlers"])["Bo"]["counters"] == ["Mr. P"]


def test_manual_counters_are_added_unless_the_numbers_say_otherwise(
    served, project, monkeypatch, capsys
):
    # Las cifras dicen que Mr. P gana a Surge; a mano se dice lo contrario.
    manual = {"counters": {"Mr. P": ["Surge"], "Bo": ["Piper"]}}
    brawlers, _ = build(monkeypatch, project, manual)
    found = entries(brawlers["brawlers"])
    assert found["Bo"]["counters"] == ["Piper"]
    assert found["Mr. P"]["counters"] == []
    assert "contradicen que Surge gane a Mr. P" in capsys.readouterr().out


def test_picks_put_the_manual_first_and_complete_with_numbers(
    served, project, monkeypatch
):
    _, maps = build(monkeypatch, project, MANUAL)
    mine = entries(maps)["Hard Rock Mine"]
    # Mr. P va para el último pick aunque las cifras lo pongan entre los mejores.
    assert mine["first_pick"] == ["Surge", "Bo"]
    assert mine["other_picks"] == ["Piper"]
    assert mine["last_pick"] == ["Mr. P"]
    assert mine["strategy"] == "Hold the mine."


def test_maps_keep_name_and_walls_from_the_previous_meta(
    served, project, monkeypatch, capsys
):
    _, maps = build(monkeypatch, project, {})
    rock = entries(maps)["Belle's Rock"]
    assert rock["indestructible_walls"] is True
    assert rock["mode"] == "Knockout"
    assert "Belle's Rock no está en manual.yaml" in capsys.readouterr().out


def test_warns_about_a_new_map_without_walls(served, web, project, monkeypatch, capsys):
    served.maps[0].slug = "new-place"
    web.serve(served)
    _, maps = build(monkeypatch, project, {})
    assert entries(maps)["New Place"]["indestructible_walls"] is False
    assert "New Place: falta indestructible_walls" in capsys.readouterr().out


def test_warns_about_a_misspelled_map_in_the_manual(
    served, project, monkeypatch, capsys
):
    manual = {"maps": {"Hard Rok Mine": {"strategy": "Lost otherwise."}}}
    build(monkeypatch, project, manual)
    assert "Hard Rok Mine no está en Ranked" in capsys.readouterr().out


def test_empty_sections_in_the_manual_are_allowed(served, project, monkeypatch):
    manual = {
        "tiers": None,
        "counters": None,
        "notes": None,
        "categories": {"Tank": None},
        "maps": {"Hard Rock Mine": {"first_pick": None}, "Belle's Rock": None},
    }
    brawlers, maps = build(monkeypatch, project, manual)
    assert len(brawlers["brawlers"]) == 4
    assert len(maps) == 2


def test_an_empty_manual_uses_only_numbers(served, project, monkeypatch):
    brawlers, _ = build(monkeypatch, project, None)
    assert entries(brawlers["brawlers"])["Surge"]["tier"] == "A"


def test_a_misspelled_brawler_stops_everything(served, project, monkeypatch):
    with pytest.raises(SystemExit, match="Serious"):
        build(monkeypatch, project, {"tiers": {"S": ["Serious"]}})
    assert not (project / "backend/data/meta/may2027").exists()


def test_stops_without_manual(served, project, monkeypatch):
    monkeypatch.setattr(sys, "argv", ["build_meta.py", "may2027"])
    with pytest.raises(SystemExit, match="manual.yaml"):
        build_meta.main()


def test_stops_on_a_new_game_mode(served, web, project, monkeypatch):
    served.maps[0].mode = "hockey"
    web.serve(served)
    with pytest.raises(SystemExit, match="hockey"):
        build(monkeypatch, project, {})


def test_stops_if_counters_can_no_longer_be_read(served, web, project, monkeypatch):
    served.brawlers[0].beaten_by = []
    web.serve(served)
    with pytest.raises(SystemExit, match="counter"):
        build(monkeypatch, project, {})


def test_stops_if_the_season_can_no_longer_be_read(served, web, project, monkeypatch):
    url = f"{build_meta.brawlzone.BASE}/ranked"
    web.pages[url] = web.pages[url].replace("Ranked season 52", "")
    with pytest.raises(SystemExit, match="temporada"):
        build(monkeypatch, project, {})
