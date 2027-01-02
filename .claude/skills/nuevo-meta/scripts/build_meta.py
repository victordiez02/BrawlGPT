"""Escribe brawlers.yaml y maps.yaml de un meta nuevo.

Uso (con el Python del backend, que tiene PyYAML):
    python build_meta.py may2027

Junta las estadísticas de BrawlZone con `docs/meta/<version>/manual.yaml`, donde
está lo sacado de los vídeos. Las categorías y los muros indestructibles que no
aparezcan ahí se toman del meta anterior. Los counters salen de las cifras; los
de `manual.yaml` solo se añaden si no las contradicen. El tier es la media de los
dos, y en caso de empate ganan las cifras.
"""

import argparse
from pathlib import Path
from typing import Any

import yaml

import brawlzone
from check_meta import ROOT, active_version

META = ROOT / "backend" / "data" / "meta"

# Un enfrentamiento cuenta si se sale al menos estos puntos de lo esperable, con
# al menos estas partidas.
MIN_EDGE = 3.0
MIN_GAMES = 200

# BrawlZone llega hasta la F: D, E y F son aquí el mismo escalón.
LEVELS = {"S": 4, "A": 3, "B": 2, "C": 1, "D": 0, "E": 0, "F": 0}
TIERS = "DCBAS"

MODES = {
    "gem-grab": "Gem Grab",
    "heist": "Heist",
    "bounty": "Bounty",
    "brawl-ball": "Brawl Ball",
    "hot-zone": "Hot Zone",
    "knockout": "Knockout",
}
CLASSES = {"Controller": "Control", "Marksman": "Sniper", "Artillery": "Thrower"}

BRAWLERS_HEADER = """\
# Categorías: un brawler puede estar en varias. En `counters` se puede usar el
# nombre de una categoría para referirse a todos sus miembros.
"""
TIERS_HEADER = """
# tier: S > A > B > C > D (sin tier = sin valorar).
# note: lo que dicen los profesionales de él, valga para el mapa que valga.
# counters: quién gana a este brawler, del que más al que menos. Si dos se ganan
# entre sí, manda el que está escrito por su nombre; si lo están los dos, se cuenta
# como igualado.
"""
MAPS_HEADER = """\
# Temporada de Ranked: {season}
# first_pick: los mejores del mapa en cualquier momento del draft.
# other_picks: buenas opciones. last_pick: los que brillan sobre todo al cerrar.
# strategy: el plan general del mapa, sin hablar de brawlers concretos.
# notes: qué hace cada brawler en este mapa. Solo se envían a GPT las de los que
# siguen libres o ya están elegidos.

"""


class _Dumper(yaml.SafeDumper):
    pass


# Las listas, en una sola línea cada una.
_Dumper.add_representer(
    list,
    lambda dumper, data: dumper.represent_sequence(
        "tag:yaml.org,2002:seq",
        data,
        flow_style=all(isinstance(item, str) for item in data),
    ),
)


def dump(data: Any) -> str:
    return yaml.dump(
        data, Dumper=_Dumper, sort_keys=False, allow_unicode=True, width=88
    )


def load(path: Path) -> Any:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def clean(data: Any) -> Any:
    """Quita lo que se ha dejado en blanco: en YAML una clave sin nada es `None`."""
    if not isinstance(data, dict):
        return data
    return {key: clean(value) for key, value in data.items() if value is not None}


def blend(stats: str | None, pros: str | None) -> str | None:
    if stats is None or pros is None:
        tier = stats or pros
        return TIERS[LEVELS[tier]] if tier else None
    first, second = LEVELS[stats], LEVELS[pros]
    level = (first + second) // 2
    if (first + second) % 2 and first > second:
        level += 1
    return TIERS[level]


def build_brawlers(
    found: dict[str, dict], manual: dict, previous: dict
) -> tuple[dict, list[dict]]:
    by_lower = {name.lower(): name for name in found}
    categories = previous["categories"] | manual.get("categories", {})
    categories = {
        kind: [name for name in members if name in found]
        for kind, members in categories.items()
    }
    for name, brawler in found.items():
        if not any(name in members for members in categories.values()):
            kind = CLASSES.get(brawler["class"], brawler["class"])
            categories.setdefault(kind, []).append(name)
            print(f"  {name} no tenía categoría: queda como {kind}.")

    # Quién gana a cada uno, según las partidas.
    counters: dict[str, dict[str, float]] = {name: {} for name in found}

    def add(loser: str, winner: str, edge: float, games: int) -> None:
        if edge >= MIN_EDGE and games >= MIN_GAMES:
            counters[loser][winner] = max(edge, counters[loser].get(winner, 0))

    for name, brawler in found.items():
        data = brawlzone.counters(brawler["slug"])
        for row in data["beaten_by"]:
            if other := by_lower.get(row["name"].lower()):
                add(name, other, row["edge"], row["games"])
        for row in data["beats"]:
            if other := by_lower.get(row["name"].lower()):
                add(other, name, -row["edge"], row["games"])
    if not any(counters.values()):
        raise SystemExit("Ningún counter: BrawlZone ha cambiado, revisa brawlzone.py")

    for loser, winners in manual.get("counters", {}).items():
        for winner in winners:
            if loser in counters[winner]:
                print(f"  Las cifras contradicen que {winner} gane a {loser}.")
            else:
                counters[loser].setdefault(winner, 0)

    pro_tiers = {
        name: tier for tier, names in manual.get("tiers", {}).items() for name in names
    }
    brawlers = []
    for name, brawler in found.items():
        stats, pros = brawler["tier"], pro_tiers.get(name)
        if stats and pros and abs(LEVELS[stats] - LEVELS[pros]) >= 3:
            print(f"  Tier de {name}: {stats} en las cifras, {pros} para los pros.")
        entry: dict[str, Any] = {"name": name}
        if tier := blend(stats, pros):
            entry["tier"] = tier
        if note := manual.get("notes", {}).get(name):
            entry["note"] = note
        # Primero los que le ganan por más.
        entry["counters"] = sorted(counters[name], key=lambda w: -counters[name][w])
        brawlers.append(entry)

    return {kind: sorted(members) for kind, members in categories.items()}, brawlers


def build_maps(
    found: dict[str, dict], manual: dict, previous: list[dict]
) -> list[dict[str, Any]]:
    by_lower = {name.lower(): name for name in found}
    before = {brawlzone.map_slug(m["name"]): m for m in previous}
    said_maps = {
        brawlzone.map_slug(name): (name, said)
        for name, said in manual.get("maps", {}).items()
    }
    rotation = brawlzone.ranked_maps()
    if unknown := {mode for mode, _ in rotation} - set(MODES):
        raise SystemExit(f"Modos nuevos, añádelos a MODES y a la web: {unknown}")

    maps = []
    for mode, slug in rotation:
        old = before.get(slug, {})
        default = old.get("name") or slug.replace("-", " ").title()
        name, said = said_maps.get(slug, (default, {}))
        if slug not in said_maps:
            print(f"  {name} no está en manual.yaml: solo tendrá cifras.")
        walls = said.get("indestructible_walls", old.get("indestructible_walls"))
        if walls is None:
            print(f"  {name}: falta indestructible_walls en manual.yaml.")
        stats = brawlzone.map_stats(mode, slug)
        top = [by_lower.get(row["name"].lower()) for row in stats["top"]]
        legendary = [
            by_lower.get(row["name"].lower()) for row in stats["by_rank"]["Legendary"]
        ]
        top = [b for b in top if b]
        if not top:
            print(f"  {name}: BrawlZone aún no tiene cifras de este mapa.")

        last = said.get("last_pick", [])
        first = [*said.get("first_pick", []), *top[:3]]
        first = [b for b in dict.fromkeys(first) if b not in last]
        other = [*said.get("other_picks", []), *top[3:], *filter(None, legendary)]
        other = [b for b in dict.fromkeys(other) if b not in first + last]
        maps.append(
            {
                "name": name,
                "mode": MODES[mode],
                "indestructible_walls": bool(walls),
                "first_pick": first,
                "other_picks": other,
                "last_pick": last,
                "strategy": said.get("strategy", ""),
                "notes": said.get("notes", {}),
            }
        )
    for slug, (name, _) in said_maps.items():
        if slug not in {slug for _, slug in rotation}:
            print(f"  {name} no está en Ranked: lo escrito sobre él no se usa.")
    return maps


def check_names(found: dict[str, dict], manual: dict) -> None:
    """Un nombre mal escrito en manual.yaml se perdería sin avisar."""
    used = {n for names in manual.get("tiers", {}).values() for n in names}
    used |= {n for names in manual.get("categories", {}).values() for n in names}
    used |= {
        n
        for loser, names in manual.get("counters", {}).items()
        for n in [loser, *names]
    }
    used |= set(manual.get("notes", {}))
    for game_map in manual.get("maps", {}).values():
        for key in ("first_pick", "other_picks", "last_pick", "notes"):
            used |= set(game_map.get(key, []))
    # Los brawlers retirados pueden seguir en las categorías heredadas.
    if unknown := used - set(found):
        raise SystemExit(f"Brawlers desconocidos en manual.yaml: {sorted(unknown)}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("version", help="carpeta del meta nuevo, como may2027")
    parser.add_argument("--base", help="meta anterior; por defecto, el activo")
    parser.add_argument("--out", type=Path, help="carpeta de salida, para probar")
    args = parser.parse_args()

    inputs = ROOT / "docs" / "meta" / args.version
    source = inputs / "manual.yaml"
    if not source.exists():
        raise SystemExit(f"Falta {source}")
    brawlzone.CACHE = inputs / "cache"
    base = META / (args.base or active_version())
    output = args.out or META / args.version

    manual = clean(load(source) or {})
    # Sin ella, la comprobación avisaría de meta nuevo en cada chat.
    season = brawlzone.ranked_season()
    if season is None:
        raise SystemExit("No se lee la temporada de Ranked: revisa brawlzone.py")
    found = brawlzone.roster()
    check_names(found, manual)
    categories, brawlers = build_brawlers(found, manual, load(base / "brawlers.yaml"))
    maps = build_maps(found, manual, load(base / "maps.yaml"))

    files = {
        "brawlers.yaml": BRAWLERS_HEADER
        + dump({"categories": categories})
        + TIERS_HEADER
        + dump({"brawlers": brawlers}),
        "maps.yaml": MAPS_HEADER.format(season=season) + dump(maps),
    }
    output.mkdir(parents=True, exist_ok=True)
    for file_name, content in files.items():
        (output / file_name).write_text(content, encoding="utf-8", newline="\n")
    print(f"{len(brawlers)} brawlers y {len(maps)} mapas en {output}.")


if __name__ == "__main__":
    main()
