"""Construcción del prompt a partir de un draft."""

import pytest
import yaml

from app.data import Brawler, Map, Meta, get_meta, get_prompts
from app.draft import DraftPrompt, InvalidDraftError, build_prompt
from app.schemas import DraftRequest

# Cinco picks en orden cronológico (A = primer pick).
PICKS = ["A", "B", "C", "D", "E"]

META = Meta(
    brawlers={
        "A": Brawler(
            name="A", tier="S", categories=["Tank", "Healer"], counters=["F", "B"]
        ),
        "B": Brawler(name="B", counters=["G"], note="Lo que dicen de B"),
        "C": Brawler(name="C"),
        "D": Brawler(name="D"),
        "E": Brawler(name="E"),
        "F": Brawler(name="F"),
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
            notes={"A": "Nota de A", "C": "Nota de C"},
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
    prompt = build(PICKS[:turn])

    assert f"PHASE {phase}" in prompt.system
    assert prompt.picks_to_make == to_make
    assert [b["name"] for b in prompt.data["ally_picks"]] == allies
    assert [b["name"] for b in prompt.data["enemy_picks"]] == enemies


def test_system_prompt_has_the_common_texts_and_only_its_phase():
    system = build(["A"]).system

    assert "expert Brawl Stars drafting assistant" in system
    assert "PHASE 2" in system
    assert "PHASE 3" not in system
    assert "OUTPUT" in system


def candidates(picks=(), banned=()) -> dict[str, dict]:
    return {b["name"]: b for b in message(picks, banned)["candidates"]}


def test_banned_and_picked_brawlers_are_not_candidates():
    prompt = build(["A"], banned=["C"])

    assert set(prompt.candidates) == {"B", "D", "E", "F", "G"}
    assert [b["name"] for b in prompt.data["candidates"]] == prompt.candidates
    assert prompt.data["banned"] == ["C"]


def test_candidates_are_sorted_by_matchups_map_and_tier():
    # A es lo mejor del mapa y además tier S; E y F no destacan en él.
    assert list(candidates())[:2] == ["A", "B"]
    assert set(list(candidates())[-2:]) == {"E", "F"}
    # Con A de rival, los que le ganan pasan delante.
    assert list(candidates(["A"]))[:2] == ["B", "F"]


def test_matchups_against_the_enemies_are_already_calculated():
    after_a = candidates(["A"])

    assert after_a["B"]["beats"] == "A"
    assert "loses_to" not in after_a["B"]
    # G gana a B, que ahora es rival.
    assert candidates(["A", "B", "C"])["G"]["beats"] == "B"
    # Y A pierde contra B cuando B es el primer pick.
    assert candidates(["B"])["A"]["loses_to"] == "B"


def test_threats_are_the_map_counters_the_enemy_can_still_pick():
    # A pierde contra F (que no es del mapa) y contra B.
    assert candidates()["A"]["threats"] == "B"
    assert "threats" not in candidates(banned=["B"])["A"]
    # Nadie responde al último pick.
    last = candidates(["A", "C", "D", "E", "F"])
    assert all("threats" not in brawler for brawler in last.values())


def test_map_fit_and_notes_describe_the_brawler_on_this_map():
    first = candidates()

    fits = {name: b["map_fit"] for name, b in first.items() if "map_fit" in b}
    assert fits == {
        "A": "top",
        "B": "top",
        "C": "good",
        "D": "good",
        "G": "late",
    }
    assert first["A"]["note"] == "Nota de A"
    assert "note" not in first["B"]
    assert first["B"]["about"] == "Lo que dicen de B"
    assert "about" not in first["A"]
    assert message(["A"])["enemy_picks"] == [
        {
            "name": "A",
            "tier": "S",
            "categories": "Tank, Healer",
            "note": "Nota de A",
        }
    ]


def test_every_enemy_has_answers_among_the_real_candidates():
    meta = get_meta()
    for game_map in meta.maps.values():
        best = game_map.first_pick + game_map.other_picks
        draft = DraftRequest(
            selected_map=game_map.name, banned_brawlers=best[:6], picks=best[6:9]
        )
        prompt = build_prompt(draft, meta, get_prompts())
        enemies = [b["name"] for b in prompt.data["enemy_picks"]]

        assert 16 <= len(prompt.candidates) <= 24
        for enemy in enemies:
            answers = set(meta.brawlers[enemy].counters) - set(best[:9])
            assert len(answers & set(prompt.candidates)) >= min(4, len(answers))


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
