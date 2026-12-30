"""Desinstala del entorno virtual los paquetes que los requirements no piden.

`pip install` añade lo que falta y corrige versiones, pero no quita lo que sobra.
Se ejecuta después de instalar: `python scripts/sync_env.py requirements-dev.txt`.
"""

import subprocess
import sys
from collections.abc import Iterator
from importlib.metadata import distributions, requires
from pathlib import Path

from packaging.requirements import Requirement
from packaging.utils import canonicalize_name

# Vienen con el propio entorno virtual.
BASE = {"pip", "setuptools", "wheel"}


def leer(fichero: Path) -> Iterator[Requirement]:
    for linea in fichero.read_text(encoding="utf-8").splitlines():
        linea = linea.split("#")[0].strip()
        if linea.startswith("-r "):
            yield from leer(fichero.parent / linea[3:].strip())
        elif linea:
            yield Requirement(linea)


def necesarios(pedidos: Iterator[Requirement]) -> set[str]:
    """Los paquetes pedidos y todas sus dependencias, incluidas las de los extras."""
    pendientes = [(r.name, extra) for r in pedidos for extra in ("", *r.extras)]
    vistos: set[tuple[str, str]] = set()
    while pendientes:
        nombre, extra = pendientes.pop()
        clave = (canonicalize_name(nombre), extra)
        if clave in vistos:
            continue
        vistos.add(clave)
        for dependencia in map(Requirement, requires(nombre) or []):
            if dependencia.marker is None or dependencia.marker.evaluate(
                {"extra": extra}
            ):
                pendientes += [(dependencia.name, e) for e in ("", *dependencia.extras)]
    return {nombre for nombre, _ in vistos}


def main() -> None:
    if sys.prefix == sys.base_prefix:
        sys.exit("Ejecútalo con el Python del entorno virtual, no con el del sistema.")
    instalados = {canonicalize_name(d.metadata["Name"]) for d in distributions()}
    sobran = sorted(instalados - necesarios(leer(Path(sys.argv[1]))) - BASE)
    if sobran:
        print(f"Desinstalando lo que sobra: {', '.join(sobran)}")
        subprocess.run(
            [sys.executable, "-m", "pip", "uninstall", "-y", "-q", *sobran], check=True
        )


if __name__ == "__main__":
    main()
