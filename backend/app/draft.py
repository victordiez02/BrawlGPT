"""Convierte un draft en el prompt que recibe GPT. No hace llamadas de red."""

from dataclasses import dataclass
from typing import Any

import yaml

from app.data import Meta, Prompts
from app.schemas import DraftRequest

# Turnos (desde 0) del equipo que elige primero; los demás son del otro equipo.
_FIRST_TEAM_TURNS = {0, 3, 4}


class InvalidDraftError(ValueError):
    """El draft recibido no se corresponde con los datos del meta."""


@dataclass(frozen=True)
class DraftPrompt:
    system: str
    user: str
    # Lo mismo que `user`, antes de pasarlo a YAML.
    data: dict[str, Any]
    # Lo que GPT puede responder.
    available: list[str]
    picks_to_make: int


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

    def only_available(names: list[str]) -> str:
        return ", ".join(name for name in names if name in available)

    def describe(name: str) -> dict[str, str]:
        brawler = meta.brawlers[name]
        threats = [enemy for enemy in enemies if enemy in brawler.counters]
        fields = {
            "name": name,
            "tier": brawler.tier,
            "categories": ", ".join(brawler.categories),
            "countered_by_enemies": ", ".join(threats),
        }
        return {key: value for key, value in fields.items() if value}

    message: dict[str, Any] = {
        "phase": phase.number,
        "picks_to_make": phase.picks_to_make,
        "map": {
            "name": game_map.name,
            "mode": game_map.mode,
            "indestructible_walls": game_map.indestructible_walls,
            "recommended_picks": only_available(getattr(game_map, phase.map_picks)),
            "strategy": game_map.strategy,
        },
        "banned": banned,
        "ally_picks": allies,
        "enemy_picks": [
            {
                "name": name,
                "countered_by": only_available(meta.brawlers[name].counters),
            }
            for name in enemies
        ],
        "available_brawlers": [describe(name) for name in available],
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
        available=available,
        picks_to_make=phase.picks_to_make,
    )
