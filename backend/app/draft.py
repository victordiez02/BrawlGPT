"""Convierte un draft en el prompt que recibe GPT. No hace llamadas de red."""

from dataclasses import dataclass
from typing import Any

import yaml

from app.data import Map, Meta, Prompts
from app.schemas import DraftRequest

# Turnos (desde 0) del equipo que elige primero; los demás son del otro equipo.
_FIRST_TEAM_TURNS = {0, 3, 4}

# Con el último pick nadie puede responder a lo que se elija.
_LAST_TURN = 5

# Cuántos candidatos se envían, y cuántos tiene que haber que ganen a cada rival.
_MAX_CANDIDATES = 16
_ANSWERS_PER_ENEMY = 4

# Puntos para ordenar a los candidatos. Los brawlers para cerrar el draft solo valen
# tanto como los mejores del mapa en el último turno.
_FIT_POINTS = {"top": 3.0, "good": 2.0, "late": 0.5, "": 0.0}
_TIER_POINTS = {"S": 2.0, "A": 1.5, "B": 1.0, "C": 0.5, "D": 0.0, None: 1.0}
_MATCHUP_POINTS = 2.5
_THREAT_POINTS = 0.25


class InvalidDraftError(ValueError):
    """El draft recibido no se corresponde con los datos del meta."""


@dataclass(frozen=True)
class DraftPrompt:
    system: str
    user: str
    # Lo mismo que `user`, antes de pasarlo a YAML.
    data: dict[str, Any]
    # Lo que GPT puede responder.
    candidates: list[str]
    picks_to_make: int


def _map_fit(name: str, game_map: Map) -> str:
    """Lo bueno que es un brawler en un mapa, o "" si no destaca."""
    if name in game_map.first_pick:
        return "top"
    if name in game_map.other_picks:
        return "good"
    return "late" if name in game_map.last_pick else ""


def build_prompt(draft: DraftRequest, meta: Meta, prompts: Prompts) -> DraftPrompt:
    picks, banned = draft.picks, draft.banned_brawlers
    turn = len(picks)

    phase = next((p for p in prompts.phases if p.picks_made == turn), None)
    if phase is None:
        raise InvalidDraftError(f"Ninguna fase del draft empieza con {turn} picks.")
    game_map = meta.maps.get(draft.selected_map)
    if game_map is None:
        raise InvalidDraftError(f"Mapa no encontrado: '{draft.selected_map}'.")
    unknown = [name for name in picks + banned if name not in meta.brawlers]
    if unknown:
        raise InvalidDraftError(f"Brawlers no encontrados: {', '.join(unknown)}.")

    # El equipo al que le toca es el dueño del turno que viene.
    our_turn_is_first = turn in _FIRST_TEAM_TURNS
    allies, enemies = [], []
    for i, name in enumerate(picks):
        is_ally = (i in _FIRST_TEAM_TURNS) == our_turn_is_first
        (allies if is_ally else enemies).append(name)

    available = [name for name in meta.brawlers if name not in picks + banned]

    def beats(name: str) -> list[str]:
        return [e for e in enemies if name in meta.brawlers[e].counters]

    def loses_to(name: str) -> list[str]:
        return [e for e in enemies if e in meta.brawlers[name].counters]

    def threats(name: str) -> list[str]:
        """Los que el rival aún puede elegir contra él, si son de este mapa."""
        if turn == _LAST_TURN:
            return []
        counters = meta.brawlers[name].counters
        return [n for n in counters if n in available and _map_fit(n, game_map)]

    def score(name: str) -> float:
        fit = _map_fit(name, game_map)
        if fit == "late" and turn == _LAST_TURN:
            fit = "top"
        return (
            _FIT_POINTS[fit]
            + _TIER_POINTS[meta.brawlers[name].tier]
            + _MATCHUP_POINTS * (len(beats(name)) - len(loses_to(name)))
            - _THREAT_POINTS * len(threats(name))
        )

    ranking = sorted(available, key=score, reverse=True)
    shortlist = set(ranking[:_MAX_CANDIDATES])
    for enemy in enemies:
        answers = [name for name in ranking if enemy in beats(name)]
        shortlist.update(answers[:_ANSWERS_PER_ENEMY])
    candidates = [name for name in ranking if name in shortlist]

    def describe(name: str) -> dict[str, str]:
        brawler = meta.brawlers[name]
        fields = {
            "name": name,
            "tier": brawler.tier,
            "categories": ", ".join(brawler.categories),
        }
        if name in candidates:
            fields |= {
                "map_fit": _map_fit(name, game_map),
                "beats": ", ".join(beats(name)),
                "loses_to": ", ".join(loses_to(name)),
            }
        if name not in enemies:
            fields["threats"] = ", ".join(threats(name))
        fields["about"] = brawler.note
        fields["note"] = game_map.notes.get(name, "")
        return {key: value for key, value in fields.items() if value}

    message: dict[str, Any] = {
        "map": {
            "name": game_map.name,
            "mode": game_map.mode,
            "indestructible_walls": game_map.indestructible_walls,
            "strategy": game_map.strategy,
        },
        "banned": banned,
        "ally_picks": [describe(name) for name in allies],
        "enemy_picks": [describe(name) for name in enemies],
        "candidates": [describe(name) for name in candidates],
    }
    return DraftPrompt(
        system=prompts.system(phase),
        # `default_flow_style=None` deja cada brawler en una sola línea.
        user=yaml.safe_dump(
            message,
            sort_keys=False,
            allow_unicode=True,
            default_flow_style=None,
            width=float("inf"),
        ),
        data=message,
        candidates=candidates,
        picks_to_make=phase.picks_to_make,
    )
