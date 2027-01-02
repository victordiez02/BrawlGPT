"""Compara versiones del prompt con los mismos drafts de prueba.

Uso (desde la carpeta `backend/`):
    python -m scripts.eval_prompts run antes.json    pregunta a GPT (cuesta dinero)
    python -m scripts.eval_prompts score antes.json despues.json

`run` guarda las respuestas y `score` las puntúa con el meta actual, sin red.
"""

import json
import logging
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from statistics import mean
from typing import Any

from rich.console import Console
from rich.table import Table

from app.data import Meta, get_meta, get_prompts
from app.draft import build_prompt
from app.gpt import ask_gpt
from app.schemas import DraftRequest

# Mapa, baneos y picks: cuatro drafts por turno, con los baneos habituales.
DRAFTS: list[tuple[str, str, str]] = [
    ("Hard Rock Mine", "Ollie, Hank, Stu, Kenji", ""),
    ("Center Stage", "Ollie, Hank, Lou, Janet, Stu, Frank", ""),
    ("Dueling Beetles", "Berry, Ollie, Hank, Melodie", ""),
    ("Double Swoosh", "", ""),
    ("Hard Rock Mine", "Ollie, Hank, Kenji, Juju", "Mr. P"),
    ("Sneaky Fields", "Ollie, Hank, Kenji, Ash", "Bea"),
    ("Parallel Plays", "Ollie, Berry, Hank, Stu", "Meeple"),
    ("Undermine", "Hank, Juju, Stu, Ash", "Ollie"),
    ("Hard Rock Mine", "Kenji, Shade, Draco, Juju", "Mr. P, Ollie, Penny"),
    ("Pinball Dreams", "Ollie, Hank, Stu, Kenji", "Lou, Bea, Ash"),
    ("Open Business", "Ollie, Berry, Hank, Janet", "Meeple, Frank, Poco"),
    ("Double Swoosh", "Ollie, Hank, Kenji, Juju", "Janet, Mr. P, Stu"),
    ("Center Stage", "Ollie, Hank, Kenji, Juju", "Lou, Griff, Sandy, Berry, Ash"),
    ("Undermine", "Ollie, Hank, Kenji, Stu", "Janet, Mr. P, Gus, Ruffs, Bea"),
    ("Dueling Beetles", "Ollie, Berry, Hank, Juju", "Lou, Draco, Byron, Penny, Bea"),
    ("Sneaky Fields", "Ollie, Hank, Lou, Kenji", "Bea, Poco, Max, Ash, Janet"),
]

# Dólares por millón de tokens de GPT-6 Luna: entrada, leída y escrita en caché, salida.
PRICES = {"input": 0.10, "cached": 0.01, "written": 0.125, "output": 0.50}

# Palabras del prompt que no deben llegar al jugador.
LEAKS = ["tier", "recommended", "map_fit", "map fit", "loses_to", "candidat", "listed"]
LEAKS += ["indicad", "categor", "the strategy", "la estrategia", "the plan", "el plan"]

console = Console()


def split(names: str) -> list[str]:
    return [name for name in names.split(", ") if name]


class _UsageLog(logging.Handler):
    """Se queda con el uso de tokens que registra `ask_gpt`."""

    def __init__(self) -> None:
        super().__init__()
        self.usages: list[dict[str, Any]] = []

    def emit(self, record: logging.LogRecord) -> None:
        if isinstance(record.args, dict):
            self.usages.append(dict(record.args))


def cost(usage: dict[str, int]) -> float:
    plain = usage["input"] - usage["cached"] - usage["written"]
    tokens = usage | {"input": plain}
    return sum(PRICES[kind] * tokens[kind] for kind in PRICES) / 1e6


def ask(draft: tuple[str, str, str]) -> dict[str, Any]:
    selected_map, bans, picks = draft
    request = DraftRequest(
        selected_map=selected_map, banned_brawlers=split(bans), picks=split(picks)
    )
    start = time.monotonic()
    reply = ask_gpt(build_prompt(request, get_meta(), get_prompts()))
    return {
        "map": selected_map,
        "picks": request.picks,
        "seconds": time.monotonic() - start,
        "suggestions": [s.model_dump() for s in reply.suggestions],
    }


def run(path: Path) -> None:
    log = _UsageLog()
    logger = logging.getLogger("app.gpt")
    logger.addHandler(log)
    logger.setLevel(logging.INFO)
    with ThreadPoolExecutor(max_workers=8) as pool:
        replies = list(pool.map(ask, DRAFTS))
    result = {"replies": replies, "usages": log.usages}
    path.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    console.print(f"Coste: {sum(map(cost, log.usages)):.4f} $")


def score(path: Path, meta: Meta) -> dict[str, float]:
    """Medias de todas las opciones de una tanda."""
    data = json.loads(path.read_text(encoding="utf-8"))
    rows: dict[str, list[float]] = {}

    def add(metric: str, value: float) -> None:
        rows.setdefault(metric, []).append(value)

    def beats(a: str, b: str) -> bool:
        return a in meta.brawlers[b].counters

    for reply in data["replies"]:
        picks, options = reply["picks"], reply["suggestions"]
        first_team = [name for i, name in enumerate(picks) if i in {0, 3, 4}]
        others = [name for name in picks if name not in first_team]
        enemies = first_team if len(picks) in {1, 5} else others
        game_map = meta.maps[reply["map"]]
        good = {*game_map.first_pick, *game_map.other_picks, *game_map.last_pick}

        add("segundos", reply["seconds"])
        add("opciones distintas", len({frozenset(o["brawlers"]) for o in options}))
        chances = [o["probability"] for o in options]
        add("probabilidad media", mean(chances))
        add("bien ordenadas (%)", 100 * (chances == sorted(chances, reverse=True)))
        for option in options:
            names = option["brawlers"]
            add("del mapa (%)", 100 * mean(name in good for name in names))
            if enemies:
                won = {e for e in enemies if any(beats(n, e) for n in names)}
                add("rivales ganados (%)", 100 * len(won) / len(enemies))
                losses = [beats(e, n) for n in names for e in enemies]
                add("enfrentamientos perdidos (%)", 100 * mean(losses))
            else:
                add("counters del primer pick", len(meta.brawlers[names[0]].counters))
            if len(names) == 2:
                shared = set(meta.brawlers[names[0]].counters) & set(
                    meta.brawlers[names[1]].counters
                )
                add("debilidades compartidas", len(shared - set(picks)))
            for language in ("en", "es"):
                text = option[language]
                add("textos largos (%)", 100 * (len(text.split()) > 25))
                leaked = any(word in text.lower() for word in LEAKS)
                add("textos con jerga (%)", 100 * leaked)
    for usage in data["usages"]:
        for kind, tokens in usage.items():
            add(f"tokens: {kind}", tokens)
        add("milésimas de $ por pregunta", 1000 * cost(usage))
    return {metric: mean(values) for metric, values in rows.items()}


def main() -> None:
    action, *paths = sys.argv[1:]
    if action == "run":
        run(Path(paths[0]))
        return
    scores = [score(Path(path), get_meta()) for path in paths]
    table = Table("", *(Path(path).stem for path in paths))
    for metric in scores[0]:
        table.add_row(metric, *(f"{s.get(metric, 0):.2f}" for s in scores))
    console.print(table)


if __name__ == "__main__":
    main()
