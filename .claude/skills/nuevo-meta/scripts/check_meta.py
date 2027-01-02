"""Comprueba si el juego ha cambiado respecto al meta activo del proyecto.

Lo ejecuta un hook al abrir una sesión de Claude Code (sin argumentos: no escribe
nada si no hay novedades ni si no hay conexión). A mano:
    python check_meta.py --force     mira BrawlZone ahora y cuenta el resultado
"""

import argparse
import io
import json
import re
import sys
import time
from pathlib import Path

import brawlzone

ROOT = Path(__file__).resolve().parents[4]
STATE = ROOT / "docs" / "meta" / ".revision.json"
# Para no pedir las páginas en cada chat que se abre.
HOURS = 12


def active_version() -> str:
    config = (ROOT / "backend" / "app" / "config.py").read_text(encoding="utf-8")
    found = re.search(r'"META_VERSION", "(\w+)"', config)
    if not found:
        raise ValueError("No se encuentra META_VERSION en backend/app/config.py")
    return found[1]


def meta(version: str) -> tuple[int | None, set[str], set[str]]:
    """Temporada, brawlers y mapas (como en las URL) de un meta del proyecto."""
    folder = ROOT / "backend" / "data" / "meta" / version
    brawlers = (folder / "brawlers.yaml").read_text(encoding="utf-8")
    maps = (folder / "maps.yaml").read_text(encoding="utf-8")
    season = re.search(r"^# Temporada de Ranked: (\d+)", maps, re.MULTILINE)
    return (
        int(season[1]) if season else None,
        set(re.findall(r"^ *- name: (.+?)\s*$", brawlers, re.MULTILINE)),
        {
            brawlzone.map_slug(name.strip("\"'"))
            for name in re.findall(r"^ *- name: (.+?)\s*$", maps, re.MULTILINE)
        },
    )


def current() -> dict:
    """Lo que hay ahora en el juego según BrawlZone."""
    brawlzone.TIMEOUT = 8
    # Son solo tres páginas y no debe retrasar el arranque.
    brawlzone.PAUSE = 0.3
    found = {
        "season": brawlzone.ranked_season(),
        "brawlers": list(brawlzone.roster()),
        "maps": [slug for _, slug in brawlzone.ranked_maps()],
    }
    if not all(found.values()):
        raise ValueError("BrawlZone ha cambiado y no se puede leer")
    return found


def cached(force: bool) -> dict:
    if not force:
        try:
            state = json.loads(STATE.read_text(encoding="utf-8"))
            if time.time() - state["at"] < HOURS * 3600:
                return state["found"]
        except (OSError, ValueError, KeyError, TypeError):
            pass  # No hay nada guardado, o se quedó a medias.
    found = current()
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps({"at": time.time(), "found": found}), "utf-8")
    return found


def changes(version: str, found: dict) -> list[str]:
    season, brawlers, maps = meta(version)
    news = []
    if season is None or found["season"] > season:
        news.append(
            f"temporada de Ranked {found['season']} (el meta es de la "
            f"{season or 'desconocida'})"
        )
    if added := sorted(set(found["brawlers"]) - brawlers):
        news.append(f"brawlers nuevos: {', '.join(added)}")
    if new_maps := sorted(set(found["maps"]) - maps):
        news.append(f"mapas nuevos en Ranked: {', '.join(new_maps)}")
    if gone := sorted(maps - set(found["maps"])):
        news.append(f"mapas que salen de Ranked: {', '.join(gone)}")
    return news


def say(data: dict) -> None:
    # Solo ASCII en la salida: así no depende de la codificación de la consola.
    print(json.dumps(data, ensure_ascii=True))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--version", help="meta con el que comparar")
    args = parser.parse_args()
    manual = args.force or args.version is not None
    if manual and isinstance(sys.stdout, io.TextIOWrapper):
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        version = args.version or active_version()
        news = changes(version, cached(args.force))
    except OSError:
        # Sin conexión: no es motivo para molestar al abrir un chat.
        if manual:
            raise
        return
    except Exception as error:
        if manual:
            raise
        say({"systemMessage": f"No se pudo comprobar si hay meta nuevo: {error}"})
        return

    if not news:
        if manual:
            print(f"El meta {version} está al día.")
        return
    summary = "; ".join(news)
    if manual:
        print(f"Hay novedades respecto al meta {version}: {summary}.")
        return
    say(
        {
            "systemMessage": f"Hay meta nuevo: {summary}. Usa /nuevo-meta.",
            "hookSpecificOutput": {
                "hookEventName": "SessionStart",
                "additionalContext": (
                    f"El juego ha cambiado respecto al meta activo ({version}): "
                    f"{summary}. En tu primera respuesta, díselo al usuario en una "
                    "o dos frases y pregúntale si quiere generar el meta nuevo con "
                    "la skill nuevo-meta. Si te ha pedido otra cosa, atiéndela "
                    "primero y menciona esto al final."
                ),
            },
        }
    )


if __name__ == "__main__":
    main()
