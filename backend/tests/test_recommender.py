"""Construcción del payload para GPT y lectura de su respuesta."""

from __future__ import annotations

import json
from unittest.mock import MagicMock

import pytest
from conftest import gpt_reply

from app import recommender
from app.models import Brawler, Map

# Cinco picks en orden cronológico (A = primer pick).
PICKS = ["A", "B", "C", "D", "E"]

BRAWLERS = {
    "A": Brawler(name="A", tier="S", category="Tank", counters=["F", "B"]),
    "B": Brawler(name="B", counters=["G"]),
    "C": Brawler(name="C"),
    "D": Brawler(name="D"),
    "E": Brawler(name="E"),
    "F": Brawler(name="F", counters=["A"]),
    "G": Brawler(name="G"),
}

MAPS = {
    "Mapa": Map(
        name="Mapa",
        mode="Gem Grab",
        first_pick=["A"],
        other_picks=["C"],
        last_pick=["G"],
        strategy="Controlar el centro",
    )
}


def build(phase: int, picks: list[str], team: str = "blue", banned=()) -> dict:
    message = recommender.build_user_message(
        phase=phase,
        selected_map="Mapa",
        maps=MAPS,
        brawlers=BRAWLERS,
        banned_brawlers=list(banned),
        team=team,
        picks=picks,
        phase_meta={"name": "Fase", "picks_to_make": 1},
    )
    return json.loads(message)


def test_picks_are_split_following_the_snake_draft_order():
    draft = build(4, PICKS, team="blue")["draft"]

    assert draft["blue_team"] == ["A", "D", "E"]
    assert draft["red_team"] == ["B", "C", None]


def test_teams_are_swapped_when_red_picks_first():
    draft = build(4, PICKS, team="red")["draft"]

    assert draft["red_team"] == ["A", "D", "E"]
    assert draft["blue_team"] == ["B", "C", None]


@pytest.mark.parametrize(
    ("phase", "team", "next_turn"),
    [(1, "blue", "blue"), (2, "blue", "red"), (3, "red", "red"), (4, "red", "blue")],
)
def test_next_turn_alternates_between_teams(phase: int, team: str, next_turn: str):
    assert build(phase, [], team=team)["draft"]["next_turn"] == next_turn


@pytest.mark.parametrize(
    ("phase", "picks", "enemies"),
    [
        (1, [], []),
        (2, ["A"], ["A"]),
        (3, ["A", "B", "C"], ["B", "C"]),
        (4, PICKS, ["A", "D", "E"]),
    ],
)
def test_enemy_picks_depend_on_the_phase(phase, picks, enemies):
    payload = build(phase, picks)

    assert [e["name"] for e in payload.get("enemy_picks", [])] == enemies


def test_banned_and_picked_brawlers_are_not_available():
    payload = build(2, ["A"], banned=["C"])
    available = {b["name"] for b in payload["available_brawlers"]}

    assert available == {"B", "D", "E", "F", "G"}


def test_available_brawlers_are_flagged_when_an_enemy_counters_them():
    available = {b["name"]: b for b in build(2, ["A"])["available_brawlers"]}

    assert available["F"]["countered_by_enemies"] == ["A"]
    assert "countered_by_enemies" not in available["C"]
    assert "tier" not in available["C"]


def test_enemy_block_only_offers_counters_that_can_still_be_picked():
    payload = build(2, ["A"], banned=["F"])

    assert payload["enemy_picks"] == [{"name": "A", "countered_by": ["B"]}]


@pytest.mark.parametrize(("phase", "expected"), [(1, "A"), (2, "C"), (4, "G")])
def test_map_recommendations_match_the_phase(phase: int, expected: str):
    assert build(phase, [])["map"]["recommended_picks"] == [expected]


def test_invalid_phase_is_rejected():
    with pytest.raises(ValueError, match="Fase no válida"):
        build(5, [])


def test_unknown_map_is_rejected(prompts):
    with pytest.raises(ValueError, match="Mapa no encontrado"):
        recommender.recommend(
            phase=1,
            selected_map="Inventado",
            team="blue",
            banned_brawlers=[],
            picks=[],
            brawlers=BRAWLERS,
            maps=MAPS,
            prompts=prompts,
        )


def test_call_gpt_sends_a_strict_schema_and_parses_the_reply(gpt_client: MagicMock):
    gpt_client.responses.create.return_value = gpt_reply(
        '{"gpt_suggestions": [{"brawlers": "A"}]}'
    )

    result = recommender.call_gpt("sistema", "usuario")

    assert result == {"gpt_suggestions": [{"brawlers": "A"}]}
    sent = gpt_client.responses.create.call_args.kwargs
    assert sent["instructions"] == "sistema"
    assert sent["input"] == "usuario"
    assert sent["text"]["format"]["strict"] is True
    assert sent["store"] is False


def test_call_gpt_treats_an_empty_reply_as_no_suggestions(gpt_client: MagicMock):
    gpt_client.responses.create.return_value = gpt_reply("  ")

    assert recommender.call_gpt("s", "u") == {"gpt_suggestions": []}


@pytest.mark.parametrize(
    "reply",
    [gpt_reply("{}", status="incomplete"), gpt_reply("esto no es JSON")],
    ids=["incomplete", "invalid-json"],
)
def test_call_gpt_reports_a_bad_reply_as_a_runtime_error(gpt_client, reply):
    gpt_client.responses.create.return_value = reply

    with pytest.raises(RuntimeError):
        recommender.call_gpt("s", "u")
