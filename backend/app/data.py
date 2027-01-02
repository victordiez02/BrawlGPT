"""Carga y valida los YAML de `data/`: el meta (brawlers y mapas) y los prompts."""

from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

import yaml
from pydantic import BaseModel, ConfigDict, TypeAdapter

from app.config import DATA_DIR, META_VERSION


class _Strict(BaseModel):
    """Rechaza claves desconocidas, para detectar erratas en los YAML."""

    model_config = ConfigDict(extra="forbid")


class Brawler(_Strict):
    name: str
    tier: Literal["S", "A", "B", "C", "D"] | None = None
    categories: list[str] = []
    # Lo que dicen de él los jugadores, en cualquier mapa.
    note: str = ""
    # Brawlers que ganan a este.
    counters: list[str] = []


class Map(_Strict):
    name: str
    mode: str
    indestructible_walls: bool = False
    first_pick: list[str] = []
    other_picks: list[str] = []
    last_pick: list[str] = []
    strategy: str = ""
    # Qué hace en este mapa cada brawler.
    notes: dict[str, str] = {}


class Meta(BaseModel):
    brawlers: dict[str, Brawler]
    maps: dict[str, Map]


class Phase(_Strict):
    number: int
    # Picks que ya hay en el draft al empezar la fase.
    picks_made: int
    picks_to_make: int
    prompt: str


class Prompts(_Strict):
    intro: str
    output: str
    phases: list[Phase]

    def system(self, phase: Phase) -> str:
        return f"{self.intro}\n{phase.prompt}\n{self.output}"


def _read_yaml(path: Path) -> Any:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def _settle_mutual_counters(
    brawlers: dict[str, Brawler], explicit: dict[str, set[str]]
) -> None:
    """Decide quién gana cuando dos brawlers son counter el uno del otro.

    Un counter escrito por su nombre pesa más que el de una categoría. Si los dos
    son del mismo tipo, el enfrentamiento está igualado y se quita de ambos.
    """
    mutual = [
        (brawler.name, name)
        for brawler in brawlers.values()
        for name in brawler.counters
        if brawler.name in brawlers[name].counters
    ]
    for loser, winner in mutual:
        loses_by_name = winner in explicit[loser]
        wins_by_name = loser in explicit[winner]
        if not loses_by_name or wins_by_name:
            brawlers[loser].counters.remove(winner)


def load_meta(folder: Path) -> Meta:
    data = _read_yaml(folder / "brawlers.yaml")
    categories: dict[str, list[str]] = data["categories"]
    brawlers = {b["name"]: Brawler(**b) for b in data["brawlers"]}

    explicit = {name: set(b.counters) for name, b in brawlers.items()}
    for brawler in brawlers.values():
        brawler.categories = [
            c for c, names in categories.items() if brawler.name in names
        ]
        # Un counter puede ser un brawler o una categoría entera.
        expanded = [n for c in brawler.counters for n in categories.get(c, [c])]
        brawler.counters = [
            name
            for name in dict.fromkeys(expanded)
            if name in brawlers and name != brawler.name
        ]
    _settle_mutual_counters(brawlers, explicit)

    maps = TypeAdapter(list[Map]).validate_python(_read_yaml(folder / "maps.yaml"))
    return Meta(brawlers=brawlers, maps={m.name: m for m in maps})


@lru_cache
def get_meta() -> Meta:
    return load_meta(DATA_DIR / "meta" / META_VERSION)


@lru_cache
def get_prompts() -> Prompts:
    return Prompts(**_read_yaml(DATA_DIR / "prompts.yaml"))
