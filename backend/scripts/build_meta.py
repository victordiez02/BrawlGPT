"""Escribe brawlers.yaml y maps.yaml juntando las estadísticas con lo escrito a mano.

Uso (desde la carpeta `backend/`):
    python -m scripts.build_meta

Las estadísticas se descargan de BrawlZone (ver `scripts/brawlzone.py`) y el resto,
sobre todo lo que cuentan los profesionales, está en `manual.yaml`, dentro de la
carpeta del meta. Los counters salen de las cifras; los escritos a mano solo se
añaden si no las contradicen. El tier es la media de los dos, y en caso de empate ganan las cifras.
"""

from typing import Any

import yaml

from app.config import DATA_DIR
from scripts import brawlzone

FOLDER = DATA_DIR / "meta" / "jan2027"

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
# Estuvo disponible solo unas semanas y ya no se puede elegir.
REMOVED = {"buzz-lightyear"}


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


def dump(data: Any, header: str) -> str:
    body = yaml.dump(
        data, Dumper=_Dumper, sort_keys=False, allow_unicode=True, width=88
    )
    return f"# Generado por scripts/build_meta.py: no editar, los cambios van en manual.yaml.\n{header}\n{body}"


def blend(stats: str | None, pros: str | None) -> str | None:
    if stats is None or pros is None:
        tier = stats or pros
        return TIERS[LEVELS[tier]] if tier else None
    first, second = LEVELS[stats], LEVELS[pros]
    level = (first + second) // 2
    if (first + second) % 2 and first > second:
        level += 1
    return TIERS[level]


def roster() -> dict[str, dict]:
    """Los brawlers, por su nombre tal como lo usa el proyecto."""
    found = {}
    for brawler in brawlzone.brawler_list():
        if brawler["slug"] in REMOVED:
            continue
        name = brawler["name"]
        if name.isupper() and "-" not in name:
            name = name.title()
        found[name] = brawler | {"name": name}
    return dict(sorted(found.items()))


def build_brawlers(found: dict[str, dict], manual: dict) -> dict[str, Any]:
    by_lower = {name.lower(): name for name in found}
    categories = manual["categories"]
    for name, brawler in found.items():
        if not any(name in members for members in categories.values()):
            kind = CLASSES.get(brawler["class"], brawler["class"])
            categories.setdefault(kind, []).append(name)

    # Quién gana a cada uno, según las partidas.
    counters: dict[str, dict[str, float]] = {name: {} for name in found}

    def add(loser: str, winner: str, edge: float, games: int) -> None:
        if edge >= MIN_EDGE and games >= MIN_GAMES:
            counters[loser][winner] = max(edge, counters[loser].get(winner, 0))

    for name, brawler in found.items():
        data = brawlzone.counters(brawler["slug"])
        for row in data["beaten_by"]:
            other = by_lower.get(row["name"].lower())
            if other:
                add(name, other, row["edge"], row["games"])
        for row in data["beats"]:
            other = by_lower.get(row["name"].lower())
            if other:
                add(other, name, -row["edge"], row["games"])

    for loser, winners in manual["counters"].items():
        for winner in winners:
            if loser in counters[winner]:
                print(f"  Las cifras contradicen que {winner} gane a {loser}.")
            else:
                counters[loser].setdefault(winner, 0)

    pro_tiers = {
        name: tier for tier, names in manual["tiers"].items() for name in names
    }
    brawlers = []
    for name, brawler in found.items():
        stats, pros = brawler["tier"], pro_tiers.get(name)
        if stats and pros and abs(LEVELS[stats] - LEVELS[pros]) >= 3:
            print(f"  Tier de {name}: {stats} en las cifras, {pros} para los pros.")
        entry: dict[str, Any] = {"name": name}
        if tier := blend(stats, pros):
            entry["tier"] = tier
        if note := manual["notes"].get(name):
            entry["note"] = note
        # Primero los que le ganan por más.
        entry["counters"] = sorted(counters[name], key=lambda w: -counters[name][w])
        brawlers.append(entry)

    ordered = {kind: sorted(members) for kind, members in categories.items()}
    return {"categories": ordered, "brawlers": brawlers}


def build_maps(found: dict[str, dict], manual: dict) -> list[dict[str, Any]]:
    by_lower = {name.lower(): name for name in found}
    names = {
        name.lower().replace("'", "").replace(" ", "-"): name for name in manual["maps"]
    }
    maps = []
    for mode, slug in brawlzone.ranked_maps():
        name = names.get(slug)
        if name is None:
            name = slug.replace("-", " ").title()
            print(f"  {name} no está en manual.yaml: solo tendrá cifras.")
        said = manual["maps"].get(name, {})
        stats = brawlzone.map_stats(mode, slug)
        top = [by_lower[row["name"].lower()] for row in stats["top"]]
        legendary = [
            by_lower[row["name"].lower()] for row in stats["by_rank"]["Legendary"]
        ]

        last = said.get("last_pick", [])
        first = [*said.get("first_pick", []), *top[:3]]
        first = [b for b in dict.fromkeys(first) if b not in last]
        other = [*said.get("other_picks", []), *top[3:], *legendary]
        other = [b for b in dict.fromkeys(other) if b not in first + last]
        maps.append(
            {
                "name": name,
                "mode": MODES[mode],
                "indestructible_walls": said.get("indestructible_walls", False),
                "first_pick": first,
                "other_picks": other,
                "last_pick": last,
                "strategy": said.get("strategy", ""),
                "notes": said.get("notes", {}),
            }
        )
    return maps


def check_names(found: dict[str, dict], manual: dict) -> None:
    """Un nombre mal escrito en manual.yaml se perdería sin avisar."""
    used = {n for names in manual["tiers"].values() for n in names}
    used |= {n for names in manual["categories"].values() for n in names}
    used |= {n for loser, names in manual["counters"].items() for n in [loser, *names]}
    used |= set(manual["notes"])
    for game_map in manual["maps"].values():
        for key in ("first_pick", "other_picks", "last_pick", "notes"):
            used |= set(game_map.get(key, []))
    if unknown := used - set(found):
        raise SystemExit(f"Brawlers desconocidos en manual.yaml: {sorted(unknown)}")


def main() -> None:
    manual = yaml.safe_load((FOLDER / "manual.yaml").read_text(encoding="utf-8"))
    found = roster()
    check_names(found, manual)
    brawlers = build_brawlers(found, manual)
    maps = build_maps(found, manual)
    files = {
        "brawlers.yaml": dump(
            brawlers,
            "# counters: quién gana a este brawler, del que más al que menos.",
        ),
        "maps.yaml": dump(
            maps,
            "# first_pick: los mejores del mapa. other_picks: buenas opciones.\n"
            "# last_pick: los que brillan sobre todo al cerrar el draft.",
        ),
    }
    for file_name, content in files.items():
        (FOLDER / file_name).write_text(content, encoding="utf-8", newline="\n")
    print(f"{len(brawlers['brawlers'])} brawlers y {len(maps)} mapas en {FOLDER}.")


if __name__ == "__main__":
    main()
