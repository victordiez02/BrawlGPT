"""Un BrawlZone inventado, con la misma estructura HTML que el de verdad."""

from dataclasses import dataclass, field

BASE = "https://brawlzone.net"
ICON = '<img alt="" width="44" height="44" src="/fankit/icon/16000006-6bca2f95.webp"/>'
RANKS = ["Diamond and below", "Mythic", "Legendary", "Masters to Pro"]


@dataclass
class Brawler:
    slug: str
    name: str
    tier: str | None = None
    kind: str = "Damage Dealer"
    rarity: str = "Epic"
    # (nombre, partidas, puntos de ventaja sobre lo esperable)
    beaten_by: list[tuple[str, int, float]] = field(default_factory=list)
    beats: list[tuple[str, int, float]] = field(default_factory=list)


@dataclass
class Map:
    mode: str
    slug: str
    top: list[str] = field(default_factory=list)
    legendary: list[str] = field(default_factory=list)


def brawlers_page(brawlers: list[Brawler]) -> str:
    # La web real abre con una lista de destacados cuyas imágenes no tienen nombre.
    featured = "".join(
        f'<a href="/brawlers/{b.slug}">{ICON}<span>{b.name}</span></a>'
        for b in brawlers[:3]
    )
    cards = []
    for number, b in enumerate(brawlers):
        tier = (
            f'<span title="{b.tier} tier in Ranked, meta score 5.0">{b.tier}</span>'
            if b.tier
            else ""
        )
        cards.append(
            f'<a href="/brawlers/{b.slug}">{tier}'
            f'<img alt="{b.name}" src="/fankit/icon/160000{number:02d}-abc.webp"/>'
            f'<span class="label-game">{b.rarity}</span>'
            f'<img alt="{b.kind}" src="/icons/class-x.png"/>'
            '<span title="Ranked win rate this week"><span>51.2%</span></span></a>'
        )
    return f"<html><body>{featured}{''.join(cards)}</body></html>"


def ranked_page(season: int, maps: list[Map]) -> str:
    links = "".join(f'<a href="/maps/{m.mode}/{m.slug}">{m.slug}</a>' for m in maps)
    return f"<html><body><h2>Ranked season {season}</h2>{links}{links}</body></html>"


def counters_page(brawler: Brawler) -> str:
    def rows(entries: list[tuple[str, int, float]]) -> str:
        return "".join(
            f'<li><a href="/brawlers/x"><span>{position}</span>{ICON}'
            f"<span><span>{name}</span>"
            f"<span>{games:,} Ranked games against {brawler.name}</span></span>"
            f"<span><span>52.0%</span><span>{'+' if edge >= 0 else '−'}<!-- -->"
            f"{abs(edge)}<!-- --> <!-- -->vs expected</span></span></a></li>"
            for position, (name, games, edge) in enumerate(entries, 1)
        )

    return (
        "<html><body>"
        f"<h2>Best counters</h2><ol>{rows(brawler.beaten_by)}</ol>"
        f"<h2>Don&#x27;t pick into {brawler.name}</h2><ol>{rows(brawler.beats)}</ol>"
        "<h2>Counters at your rank</h2></body></html>"
    )


def map_page(game_map: Map) -> str:
    # Las tablas escriben los nombres en minúsculas y los muestran con CSS.
    table = "".join(
        f"<li><span>{position}</span>{ICON}<span>{name.lower()}</span>"
        "<span>1,234 decided battles · </span><span>55.5% raw</span>"
        "<span>55.0%</span></li>"
        for position, name in enumerate(game_map.top, 1)
    )
    ranks = ""
    for rank in RANKS:
        names = game_map.legendary if rank == "Legendary" else game_map.top[:1]
        rows = "".join(
            f"<li><span>{position}</span>{ICON}<span>{name}</span>"
            "<span>57.0%</span></li>"
            for position, name in enumerate(names, 1)
        )
        ranks += f'<div><p><img alt="" src="r.png"/><span>{rank}</span></p>{rows}</div>'
    return (
        "<html><body><h2>Best brawlers here</h2>"
        f"<ol>{table}</ol><h2>What wins here</h2>"
        f"<h2>Best picks by rank</h2>{ranks}<h2>Best Ranked trios</h2>"
        "<h3> Layout </h3><p>Two long walls.</p><p>Layout description from</p>"
        "</body></html>"
    )


@dataclass
class Site:
    season: int
    brawlers: list[Brawler]
    maps: list[Map]

    def pages(self) -> dict[str, str]:
        pages = {
            f"{BASE}/brawlers": brawlers_page(self.brawlers),
            f"{BASE}/ranked": ranked_page(self.season, self.maps),
        }
        for b in self.brawlers:
            pages[f"{BASE}/brawlers/{b.slug}/counters"] = counters_page(b)
        for m in self.maps:
            pages[f"{BASE}/maps/{m.mode}/{m.slug}"] = map_page(m)
        return pages
