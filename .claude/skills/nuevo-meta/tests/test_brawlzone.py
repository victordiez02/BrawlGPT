"""Lectura de las páginas y caché de descargas."""

import brawlzone


def test_brawler_list_reads_each_card_once(web, site):
    web.serve(site)
    found = {b["slug"]: b for b in brawlzone.brawler_list()}
    assert len(found) == len(site.brawlers)
    assert found["mr-p"] == {
        "slug": "mr-p",
        "name": "Mr. P",
        "id": 16000001,
        "rarity": "Epic",
        "class": "Controller",
        "tier": "S",
        "score": 5.0,
        "win_rate": 51.2,
    }


def test_roster_drops_removed_brawlers_and_fixes_shouted_names(web, site):
    site.brawlers[0].name = "SURGE"
    web.serve(site)
    assert list(brawlzone.roster()) == ["Bo", "Mr. P", "Piper", "Surge"]


def test_counters_keep_games_and_the_sign_of_the_edge(web, site):
    surge = site.brawlers[0]
    surge.beaten_by = [("Mr. P", 1264, 9.8)]
    surge.beats = [("Larry & Lawrie", 19537, -14.0)]
    surge.name = "8-Bit"
    web.serve(site)
    data = brawlzone.counters("surge")
    assert data["beaten_by"] == [{"name": "Mr. P", "games": 1264, "edge": 9.8}]
    assert data["beats"] == [{"name": "Larry & Lawrie", "games": 19537, "edge": -14.0}]


def test_ranked_page_gives_season_and_maps_without_duplicates(web, site):
    web.serve(site)
    assert brawlzone.ranked_season() == 52
    assert brawlzone.ranked_maps() == [
        ("gem-grab", "hard-rock-mine"),
        ("knockout", "belles-rock"),
    ]


def test_ranked_season_is_none_when_the_page_does_not_say_it(web):
    web.pages = {f"{brawlzone.BASE}/ranked": "<html><h2>Maps</h2></html>"}
    assert brawlzone.ranked_season() is None


def test_map_stats_reads_the_table_and_each_rank(web, site):
    web.serve(site)
    stats = brawlzone.map_stats("gem-grab", "hard-rock-mine")
    assert [row["name"] for row in stats["top"]] == ["bo", "mr. p", "surge", "piper"]
    assert stats["top"][0]["games"] == 1234
    assert [row["name"] for row in stats["by_rank"]["Legendary"]] == ["Piper", "Mr. P"]
    assert [row["name"] for row in stats["by_rank"]["Mythic"]] == ["Bo"]
    assert stats["layout"] == "Two long walls."


def test_map_slug_matches_the_urls():
    assert brawlzone.map_slug("Belle's Rock") == "belles-rock"
    assert brawlzone.map_slug("Out in the Open") == "out-in-the-open"


def test_download_asks_once_with_a_cache_folder(web, tmp_path, monkeypatch):
    url = f"{brawlzone.BASE}/ranked"
    web.pages = {url: "<html>ñ</html>"}
    monkeypatch.setattr(brawlzone, "CACHE", tmp_path / "cache")
    for _ in range(2):
        assert brawlzone.download(url, "ranked.html") == "<html>ñ</html>"
    assert web.requested == [url]


def test_download_always_asks_without_a_cache_folder(web):
    url = f"{brawlzone.BASE}/ranked"
    web.pages = {url: "<html></html>"}
    brawlzone.download(url, "ranked.html")
    brawlzone.download(url, "ranked.html")
    assert web.requested == [url, url]
