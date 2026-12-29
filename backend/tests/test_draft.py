"""Construcción del prompt a partir de un draft."""

import pytest
import yaml

from app.data import Brawler, Map, Meta, get_prompts
from app.draft import DraftPrompt, InvalidDraftError, build_prompt
from app.schemas import DraftRequest

# Cinco picks en orden cronológico (A = primer pick).
PICKS = ["A", "B", "C", "D", "E"]

META = Meta(
    brawlers={
        "A": Brawler(
            name="A", tier="S", categories=["Tank", "Healer"], counters=["F", "B"]
        ),
        "B": Brawler(name="B", counters=["G"]),
        "C": Brawler(name="C"),
        "D": Brawler(name="D"),
        "E": Brawler(name="E"),
        "F": Brawler(name="F", counters=["A"]),
        "G": Brawler(name="G"),
    },
    maps={
        "Mapa": Map(
            name="Mapa",
            mode="Gem Grab",
            first_pick=["A", "B"],
            other_picks=["C", "D"],
            last_pick=["G"],
            strategy="Controlar el centro",
        )
    },
)


def build(picks=(), banned=(), selected_map="Mapa") -> DraftPrompt:
    draft = DraftRequest(
        selected_map=selected_map, picks=list(picks), banned_brawlers=list(banned)
    )
    return build_prompt(draft, META, get_prompts())


def message(picks=(), banned=()) -> dict:
    return yaml.safe_load(build(picks, banned).user)


@pytest.mark.parametrize(
    ("turn", "phase", "to_make", "allies", "enemies"),
    [
        (0, 1, 1, [], []),
        (1, 2, 2, [], ["A"]),
        (3, 3, 2, ["A"], ["B", "C"]),
        (5, 4, 1, ["B", "C"], ["A", "D", "E"]),
    ],
)
def test_phase_and_teams_follow_the_snake_order(turn, phase, to_make, allies, enemies):
    payload = message(PICKS[:turn])

    assert payload["phase"] == phase
    assert payload["picks_to_make"] == to_make
    assert payload["ally_picks"] == allies
    assert [e["name"] for e in payload["enemy_picks"]] == enemies


def test_system_prompt_has_the_common_texts_and_only_its_phase():
    system = build(["A"]).system

    assert "expert Brawl Stars drafting assistant" in system
    assert "PHASE 2" in system
    assert "PHASE 3" not in system
    assert "OUTPUT" in system


def test_banned_and_picked_brawlers_are_not_available():
    prompt = build(["A"], banned=["C"])
    payload = yaml.safe_load(prompt.user)

    assert prompt.available == ["B", "D", "E", "F", "G"]
    assert [b["name"] for b in payload["available_brawlers"]] == prompt.available
    assert payload["banned"] == ["C"]


def test_available_brawlers_only_carry_the_fields_that_apply():
    first = {b["name"]: b for b in message()["available_brawlers"]}
    second = {b["name"]: b for b in message(["A"])["available_brawlers"]}

    assert first["A"] == {"name": "A", "tier": "S", "categories": "Tank, Healer"}
    assert first["F"] == {"name": "F"}
    assert second["F"] == {"name": "F", "countered_by_enemies": "A"}


def test_enemies_only_list_counters_that_can_still_be_picked():
    payload = message(["A"], banned=["F"])

    assert payload["enemy_picks"] == [{"name": "A", "countered_by": "B"}]


@pytest.mark.parametrize(
    ("picks", "banned", "expected"),
    [
        ([], ["A"], "B"),
        (["A"], [], "C, D"),
        (["A", "B", "C"], [], "D"),
        (PICKS, [], "G"),
    ],
)
def test_map_recommendations_match_the_phase_and_are_available(picks, banned, expected):
    assert message(picks, banned)["map"]["recommended_picks"] == expected


@pytest.mark.parametrize(
    ("kwargs", "error"),
    [
        ({"selected_map": "Inventado"}, "Mapa no encontrado"),
        ({"picks": ["Z"]}, "Brawlers no encontrados: Z"),
        ({"banned": ["Z"]}, "Brawlers no encontrados: Z"),
        ({"picks": ["A", "B"]}, "Ninguna fase"),
    ],
)
def test_drafts_that_do_not_match_the_meta_are_rejected(kwargs, error):
    with pytest.raises(InvalidDraftError, match=error):
        build(**kwargs)
