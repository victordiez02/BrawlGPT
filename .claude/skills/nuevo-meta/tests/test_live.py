"""¿BrawlZone sigue teniendo la forma que esperamos?

Pide cuatro páginas de verdad, así que no se ejecuta con los demás tests:
    pytest -m live
"""

import pytest

import brawlzone

pytestmark = pytest.mark.live


def test_the_real_site_can_still_be_read(monkeypatch):
    monkeypatch.setattr(brawlzone, "PAUSE", 1.5)
    assert (brawlzone.ranked_season() or 0) >= 52

    roster = brawlzone.roster()
    assert len(roster) >= 100
    assert all(b["class"] and b["rarity"] for b in roster.values())
    assert sum(b["tier"] is not None for b in roster.values()) > len(roster) / 2
    names = {name.lower() for name in roster}

    data = brawlzone.counters(roster["Surge"]["slug"])
    rows = data["beaten_by"] + data["beats"]
    assert data["beaten_by"] and data["beats"]
    assert all(row["name"].lower() in names and row["games"] for row in rows)
    assert all(row["edge"] < 0 for row in data["beats"])

    mode, slug = brawlzone.ranked_maps()[0]
    stats = brawlzone.map_stats(mode, slug)
    assert len(stats["top"]) >= 5
    assert all(row["name"].lower() in names for row in stats["top"])
    assert all(stats["by_rank"].values())
