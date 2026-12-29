"""Modelos de dominio: `Brawler` y `Map` (dataclasses)."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Brawler:
    name: str
    tier: str | None = None
    category: str = ""
    counters: list[str] = field(default_factory=list)


@dataclass
class Map:
    name: str
    mode: str = ""
    indestructible_walls: bool = False
    first_pick: list[str] = field(default_factory=list)
    last_pick: list[str] = field(default_factory=list)
    other_picks: list[str] = field(default_factory=list)
    strategy: str = ""
