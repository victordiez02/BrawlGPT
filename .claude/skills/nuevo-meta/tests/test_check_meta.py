"""¿Hay meta nuevo? Lo que ve el usuario al preguntarlo y al abrir un chat."""

import json
import subprocess
import sys
from pathlib import Path

import pytest

import check_meta
from fake_site import Brawler, Map

SCRIPT = Path(check_meta.__file__)


def run(monkeypatch, capsys, *args: str) -> str:
    monkeypatch.setattr(sys, "argv", ["check_meta.py", *args])
    check_meta.main()
    return capsys.readouterr().out


@pytest.fixture
def game(web, site, project):
    """El juego tal como está en el meta del proyecto: sin novedades."""
    site.brawlers = [b for b in site.brawlers if b.name != "Piper"]
    web.serve(site)
    return site


def test_reads_the_active_meta(project):
    assert check_meta.active_version() == "jan2027"
    season, brawlers, maps = check_meta.meta("jan2027")
    assert season == 52
    assert brawlers == {"Surge", "Mr. P", "Bo"}
    assert maps == {"hard-rock-mine", "belles-rock"}


def test_up_to_date(game, monkeypatch, capsys):
    assert "está al día" in run(monkeypatch, capsys, "--force")


def test_hook_is_silent_when_up_to_date(game, monkeypatch, capsys):
    assert run(monkeypatch, capsys) == ""


@pytest.mark.parametrize(
    ("change", "expected"),
    [
        (lambda s: setattr(s, "season", 53), "temporada de Ranked 53"),
        (
            lambda s: s.brawlers.append(Brawler("nova", "Nova")),
            "brawlers nuevos: Nova",
        ),
        (lambda s: s.maps.append(Map("heist", "safe-zone")), "mapas nuevos"),
        (lambda s: s.maps.pop(), "mapas que salen de Ranked: belles-rock"),
    ],
)
def test_detects_what_changed(game, web, monkeypatch, capsys, change, expected):
    change(game)
    web.serve(game)
    assert expected in run(monkeypatch, capsys, "--force")


def test_hook_tells_both_the_user_and_claude(game, web, monkeypatch, capsys):
    game.season = 53
    web.serve(game)
    output = json.loads(run(monkeypatch, capsys))
    assert "/nuevo-meta" in output["systemMessage"]
    specific = output["hookSpecificOutput"]
    assert specific["hookEventName"] == "SessionStart"
    assert "temporada de Ranked 53" in specific["additionalContext"]


def test_hook_does_not_ask_again_for_a_while(game, web, monkeypatch, capsys):
    run(monkeypatch, capsys)
    web.requested.clear()
    run(monkeypatch, capsys)
    assert web.requested == []
    run(monkeypatch, capsys, "--force")
    assert web.requested


def test_hook_asks_again_when_the_result_is_old(game, web, monkeypatch, capsys):
    run(monkeypatch, capsys)
    state = json.loads(check_meta.STATE.read_text(encoding="utf-8"))
    state["at"] -= (check_meta.HOURS + 1) * 3600
    check_meta.STATE.write_text(json.dumps(state), encoding="utf-8")
    web.requested.clear()
    run(monkeypatch, capsys)
    assert web.requested


def test_hook_recovers_from_a_broken_state_file(game, monkeypatch, capsys):
    check_meta.STATE.parent.mkdir(parents=True)
    check_meta.STATE.write_text("{a medias", encoding="utf-8")
    assert run(monkeypatch, capsys) == ""
    assert json.loads(check_meta.STATE.read_text(encoding="utf-8"))["found"]


def test_hook_is_silent_offline(game, web, monkeypatch, capsys):
    web.offline = True
    assert run(monkeypatch, capsys) == ""


def test_hook_warns_when_the_site_can_no_longer_be_read(game, web, monkeypatch, capsys):
    web.pages = dict.fromkeys(web.pages, "<html>otro diseño</html>")
    output = json.loads(run(monkeypatch, capsys))
    assert "No se pudo comprobar" in output["systemMessage"]


def test_asking_by_hand_shows_the_error(game, web, monkeypatch, capsys):
    web.offline = True
    with pytest.raises(OSError):
        run(monkeypatch, capsys, "--force")


def test_the_shared_settings_run_this_script_when_a_chat_opens():
    root = SCRIPT.parents[4]
    settings = json.loads((root / ".claude/settings.json").read_text(encoding="utf-8"))
    (entry,) = settings["hooks"]["SessionStart"]
    command = entry["hooks"][0]["command"]
    assert SCRIPT.relative_to(root).as_posix() in command


def test_the_hook_needs_only_the_standard_library():
    # -S deja fuera las librerías instaladas: el hook usa el Python del sistema.
    result = subprocess.run(
        [sys.executable, "-S", "-B", str(SCRIPT), "--help"],
        capture_output=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
