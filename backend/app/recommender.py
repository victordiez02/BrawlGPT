"""Construye el payload para GPT y llama al modelo."""

from __future__ import annotations

import json
import logging
import os
from typing import Any

from openai import OpenAI

from app.models import Brawler, Map

logger = logging.getLogger(__name__)


# Slots cronológicos del primer equipo (los demás son del segundo equipo).
_FIRST_TEAM_SLOTS = {0, 3, 4}

# Índices cronológicos de los picks enemigos cuya información de counters
# entregamos al modelo en cada fase.
_ENEMY_INDICES_BY_PHASE: dict[int, list[int]] = {
    1: [],
    2: [0],
    3: [1, 2],
    4: [0, 3, 4],
}

# Recomendaciones del mapa relevantes en cada fase.
_MAP_RECS_BY_PHASE = {
    1: "first_pick",
    2: "other_picks",
    3: "other_picks",
    4: "last_pick",
}


_RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "gpt_suggestions": {
            "type": "array",
            "minItems": 1,
            "maxItems": 5,
            "items": {
                "type": "object",
                "properties": {
                    "brawlers": {"type": "string"},
                    "probability": {"type": "integer", "minimum": 0, "maximum": 100},
                    "explanationUSA": {"type": "string"},
                    "explanationESP": {"type": "string"},
                },
                "required": [
                    "brawlers",
                    "probability",
                    "explanationUSA",
                    "explanationESP",
                ],
                "additionalProperties": False,
            },
        }
    },
    "required": ["gpt_suggestions"],
    "additionalProperties": False,
}


def _split_picks_by_team(
    team: str, picks: list[str]
) -> tuple[list[str | None], list[str | None]]:
    """Devuelve (blue_team, red_team) en orden cronológico."""
    full = list(picks) + [None] * (6 - len(picks))
    first, second = [], []
    for i, value in enumerate(full):
        (first if i in _FIRST_TEAM_SLOTS else second).append(value)
    return (first, second) if team == "blue" else (second, first)


def _enemy_picks(phase: int, picks: list[str]) -> list[str]:
    return [picks[i] for i in _ENEMY_INDICES_BY_PHASE[phase] if i < len(picks)]


def _slim_available(
    brawlers: dict[str, Brawler],
    banned: list[str],
    picks: list[str],
    enemy_team: list[str],
) -> list[dict[str, Any]]:
    """Lista de brawlers disponibles. Sólo incluye `countered_by_enemies` si aplica."""
    excluded = set(banned) | set(picks)
    enemy_set = set(enemy_team)
    available: list[dict[str, Any]] = []
    for b in brawlers.values():
        if b.name in excluded:
            continue
        item: dict[str, Any] = {"name": b.name}
        if b.tier:
            item["tier"] = b.tier
        if b.category:
            item["category"] = b.category
        risky = [c for c in b.counters if c in enemy_set]
        if risky:
            item["countered_by_enemies"] = risky
        available.append(item)
    return available


def _enemy_block(
    enemy_team: list[str],
    brawlers: dict[str, Brawler],
    banned: list[str],
    picks: list[str],
) -> list[dict[str, Any]]:
    """Por cada enemigo, lista quién lo cuenta entre los pickeables."""
    excluded = set(banned) | set(picks) | set(enemy_team)
    out: list[dict[str, Any]] = []
    for name in enemy_team:
        b = brawlers.get(name)
        if not b:
            continue
        good = [c for c in b.counters if c not in excluded]
        out.append({"name": name, "countered_by": good})
    return out


def _map_block(selected: Map, phase: int) -> dict[str, Any]:
    rec_field = _MAP_RECS_BY_PHASE[phase]
    return {
        "name": selected.name,
        "mode": selected.mode,
        "indestructible_walls": selected.indestructible_walls,
        "recommended_picks": list(getattr(selected, rec_field)),
        "strategy": selected.strategy,
    }


def build_user_message(
    *,
    phase: int,
    selected_map: str,
    maps: dict[str, Map],
    brawlers: dict[str, Brawler],
    banned_brawlers: list[str],
    team: str,
    picks: list[str],
    phase_meta: dict[str, Any],
) -> str:
    """Construye el JSON que se envía como `input` a GPT."""
    if phase not in _ENEMY_INDICES_BY_PHASE:
        raise ValueError(f"Fase no válida: {phase} (esperado 1-4).")
    if selected_map not in maps:
        raise ValueError(f"Mapa no encontrado: '{selected_map}'.")

    other_color = "red" if team == "blue" else "blue"
    next_turn = team if phase % 2 else other_color
    blue_team, red_team = _split_picks_by_team(team, picks)
    enemies = _enemy_picks(phase, picks)

    payload: dict[str, Any] = {
        "phase_name": phase_meta["name"],
        "picks_to_make": phase_meta["picks_to_make"],
        "map": _map_block(maps[selected_map], phase),
        "draft": {
            "first_pick_team": team,
            "next_turn": next_turn,
            "banned": list(banned_brawlers),
            "blue_team": blue_team,
            "red_team": red_team,
        },
        "available_brawlers": _slim_available(
            brawlers, banned_brawlers, picks, enemies
        ),
    }
    if enemies:
        payload["enemy_picks"] = _enemy_block(enemies, brawlers, banned_brawlers, picks)
    return json.dumps(payload, ensure_ascii=False, indent=2)


def build_system_instruction(prompts: dict[str, Any], phase: int) -> str:
    return prompts["phases"][str(phase)]["system"]


_MODEL_NAME = os.getenv("GPT_MODEL", "gpt-6-luna")
_REASONING_EFFORT = "low"

_API_KEY = os.getenv("GPT_API_KEY")
if not _API_KEY:
    raise RuntimeError("GPT_API_KEY no está definida en las variables de entorno.")

_gpt_client = OpenAI(api_key=_API_KEY)


def call_gpt(system_instruction: str, user_message: str) -> dict[str, Any]:
    response = _gpt_client.responses.create(
        model=_MODEL_NAME,
        instructions=system_instruction,
        input=user_message,
        reasoning={"effort": _REASONING_EFFORT},
        text={
            "format": {
                "type": "json_schema",
                "name": "draft_recommendations",
                "strict": True,
                "schema": _RESPONSE_SCHEMA,
            }
        },
        store=False,
    )
    usage = response.usage
    if usage:
        logger.info(
            "Tokens GPT: entrada=%d salida=%d (razonamiento=%d)",
            usage.input_tokens,
            usage.output_tokens,
            usage.output_tokens_details.reasoning_tokens,
        )
    if response.status != "completed":
        raise RuntimeError(f"Respuesta incompleta de GPT (status={response.status}).")
    text = (response.output_text or "").strip()
    if not text:
        return {"gpt_suggestions": []}
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        # Sin envolverlo sería un ValueError y la ruta culparía al cliente (400).
        raise RuntimeError("GPT devolvió una respuesta que no es JSON.") from e


def recommend(
    *,
    phase: int,
    selected_map: str,
    team: str,
    banned_brawlers: list[str],
    picks: list[str],
    brawlers: dict[str, Brawler],
    maps: dict[str, Map],
    prompts: dict[str, Any],
) -> dict[str, Any]:
    """Genera la recomendación completa para un draft. Lo que llama la ruta."""
    phase_meta = prompts["phases"][str(phase)]
    system = build_system_instruction(prompts, phase)
    user_msg = build_user_message(
        phase=phase,
        selected_map=selected_map,
        maps=maps,
        brawlers=brawlers,
        banned_brawlers=banned_brawlers,
        team=team,
        picks=picks,
        phase_meta=phase_meta,
    )
    return call_gpt(system, user_msg)
