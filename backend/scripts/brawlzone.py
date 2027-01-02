"""Descarga y lee las estadísticas de Ranked de brawlzone.net.

Las páginas se guardan en `backend/.cache/`, así que solo se piden una vez: para
refrescar los datos hay que borrar esa carpeta.
"""

import html
import re
import time
import urllib.request
from pathlib import Path

BASE = "https://brawlzone.net"
CACHE = Path(__file__).resolve().parents[1] / ".cache" / "brawlzone"

# Segundos entre peticiones: sus condiciones piden no sobrecargar el sitio.
PAUSE = 1.5


def download(url: str, file_name: str) -> str:
    path = CACHE / file_name
    if not path.exists():
        request = urllib.request.Request(
            url, headers={"User-Agent": "meta-builder/1.0"}
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            content = response.read()
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)
        time.sleep(PAUSE)
    return path.read_text(encoding="utf-8")


def _text(page: str) -> str:
    """La página sin etiquetas, con el nombre de cada imagen entre corchetes."""
    page = re.sub(r"(?s)<(script|style|svg)\b.*?</\1>", " ", page)
    page = page.replace("<!-- -->", "")
    page = re.sub(r'<img\b[^>]*?\balt="([^"]*)"[^>]*>', r" [\1] ", page)
    page = html.unescape(re.sub(r"<[^>]+>", " ", page))
    return re.sub(r"\s+", " ", page)


def _between(text: str, start: str, end: str) -> str:
    _, found, rest = text.partition(start)
    return rest.partition(end)[0] if found else ""


def brawler_list() -> list[dict]:
    """Nombre, rareza, clase, tier y número de imagen de cada brawler."""
    page = download(f"{BASE}/brawlers", "brawlers.html").replace("<!-- -->", "")
    found = {}
    for card in page.split('href="/brawlers/')[1:]:
        slug = card.partition('"')[0]
        card = card.partition("</a>")[0]
        image = re.search(r'src="[^"]*?(160\d{5})', card)
        name = re.search(r'<img alt="([^"]+)"', card)
        if not image or not name or slug in found:
            continue
        tier = re.search(r'title="([SABCD]) tier in Ranked, meta score ([\d.]+)"', card)
        rarity = re.search(r"label-game[^>]*>([^<]+)<", card)
        kind = re.search(r'<img alt="([^"]+)"[^>]*?/icons/class-', card)
        win = re.search(r'title="Ranked win rate this week"><span[^>]*>([\d.]+)%', card)
        found[slug] = {
            "slug": slug,
            "name": html.unescape(name[1]),
            "id": int(image[1]),
            "rarity": rarity[1] if rarity else None,
            "class": kind[1] if kind else None,
            "tier": tier[1] if tier else None,
            "score": float(tier[2]) if tier else None,
            "win_rate": float(win[1]) if win else None,
        }
    return list(found.values())


def counters(slug: str) -> dict[str, list[dict]]:
    """Quién gana a un brawler y a quién gana él.

    `edge` son los puntos de victoria por encima de lo esperable para los dos.
    """
    url = f"{BASE}/brawlers/{slug}/counters"
    text = _text(download(url, f"counters-{slug}.html"))
    row = (
        r"\[[^\]]*\] (.+?) ([\d,]+) Ranked games against .+? "
        r"[\d.]+% ([+−±-]) ?([\d.]+)"
    )

    def rows(section: str) -> list[dict]:
        return [
            {
                "name": name,
                "games": int(games.replace(",", "")),
                "edge": float(edge) * (-1 if sign in "−-" else 1),
            }
            for name, games, sign, edge in re.findall(row, section)
        ]

    return {
        "beaten_by": rows(_between(text, "Best counters", "Don't pick into")),
        "beats": rows(_between(text, "Don't pick into", "Counters at your rank")),
    }


def ranked_maps() -> list[tuple[str, str]]:
    """Modo y mapa, en formato de URL, de cada mapa de la temporada de Ranked."""
    page = download(f"{BASE}/ranked", "ranked.html")
    return list(dict.fromkeys(re.findall(r'href="/maps/([a-z-]+)/([a-z0-9-]+)"', page)))


def map_stats(mode: str, slug: str) -> dict:
    """Los mejores de un mapa: en general y a cada altura de Ranked."""
    text = _text(download(f"{BASE}/maps/{mode}/{slug}", f"map-{slug}.html"))
    best = _between(text, "Best brawlers here", "What wins here")
    top = re.findall(
        r"(\d+) (?:\[[^\]]*\] )?([^\[\]]+?) ([\d,]+) decided battles · "
        r"[\d.]+% raw ([\d.]+)%",
        best,
    )
    ranks = _between(text, "Best picks by rank", "Best Ranked trios")
    labels = ["Diamond and below", "Mythic", "Legendary", "Masters to Pro"]
    by_rank = {}
    for label, following in zip(labels, [*labels[1:], None], strict=True):
        section = ranks.partition(label)[2]
        if following:
            section = section.partition(following)[0]
        by_rank[label] = [
            {"name": name.strip(), "win_rate": float(win)}
            for name, win in re.findall(
                r"\d+ (?:\[[^\]]*\] )?([^\[\]%]+?) ([\d.]+)%", section
            )
        ]
    return {
        "top": [
            {
                "name": name.strip(),
                "games": int(games.replace(",", "")),
                "win_rate": float(win),
            }
            for _, name, games, win in top
        ],
        "by_rank": by_rank,
        "layout": _between(text, " Layout ", "Layout description from").strip(),
    }
