"""API HTTP de extremo a extremo, con OpenAI sustituido por un doble."""

import importlib
from datetime import date

import dotenv
import pytest
import yaml
from conftest import gpt_reply
from fastapi.testclient import TestClient

import main
from app import config, limits

DRAFT = {"selected_map": "Hard Rock Mine"}

client = TestClient(main.app)


def post_draft(**overrides):
    return client.post("/draft", json=DRAFT | overrides)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("name", ["DAILY_LIMIT", "DAILY_LIMIT_PER_IP"])
def test_draft_stops_at_the_daily_limit(gpt_create, monkeypatch, name):
    monkeypatch.setattr(config, name, 2)

    assert [post_draft().status_code for _ in range(3)] == [200, 200, 429]
    assert gpt_create.call_count == 2


def test_the_limit_starts_again_every_day(monkeypatch):
    monkeypatch.setattr(config, "DAILY_LIMIT", 1)
    post_draft()
    assert post_draft().status_code == 429

    monkeypatch.setattr(limits, "_day", date.min)

    assert post_draft().status_code == 200


def test_on_vercel_each_visitor_has_their_own_limit(monkeypatch):
    monkeypatch.setattr(config, "ON_VERCEL", True)
    monkeypatch.setattr(config, "DAILY_LIMIT_PER_IP", 1)

    statuses = [
        client.post(
            "/draft", json=DRAFT, headers={"x-vercel-forwarded-for": ip}
        ).status_code
        for ip in ("203.0.113.1", "203.0.113.1", "203.0.113.2")
    ]

    assert statuses == [200, 429, 200]


@pytest.mark.parametrize(
    "picks",
    [[], ["Spike"], ["Spike", "Crow", "Bea"], ["Spike", "Crow", "Bea", "Poco", "Rico"]],
)
def test_draft_returns_the_suggestions(gpt_create, picks):
    gpt_create.return_value = gpt_reply(["Shelly", "Colt"])

    response = post_draft(picks=picks, banned_brawlers=["Bull"])

    assert response.status_code == 200
    body = response.json()
    assert body["suggestions"] == [
        {
            "brawlers": ["Shelly", "Colt"],
            "probability": 80,
            "en": "Good",
            "es": "Bueno",
        }
    ]
    # También lo que se le ha enviado a GPT.
    sent = gpt_create.call_args.kwargs
    assert body["prompt"]["request"] == sent
    assert yaml.safe_load(sent["input"]) == body["prompt"]["data"]


@pytest.mark.parametrize(
    ("overrides", "status"),
    [
        ({"selected_map": "Inventado"}, 400),
        ({"picks": ["Inventado"]}, 400),
        # Ninguna fase empieza con dos picks.
        ({"picks": ["Spike", "Crow"]}, 400),
        ({"picks": ["Spike", "Crow", "Spike"]}, 422),
        ({"desconocido": 1}, 422),
        # Un brawler baneado no puede estar además seleccionado.
        ({"picks": ["Spike"], "banned_brawlers": ["Spike"]}, 422),
    ],
)
def test_invalid_drafts_are_rejected_without_calling_gpt(gpt_create, overrides, status):
    assert post_draft(**overrides).status_code == status
    gpt_create.assert_not_called()


def test_openai_failure_is_a_bad_gateway(gpt_create):
    gpt_create.side_effect = ConnectionError("detalle interno")

    response = post_draft()

    assert response.status_code == 502
    # El motivo se registra en el servidor, no se devuelve al cliente.
    assert response.json() == {"detail": "GPT error"}


def test_cors_allows_the_configured_origin():
    response = client.options(
        "/draft",
        headers={
            "Origin": "http://localhost:8080",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:8080"


def test_allowed_origins_are_optional(monkeypatch: pytest.MonkeyPatch):
    # Sin esto, un `.env` local volvería a definir la variable al recargar.
    monkeypatch.setattr(dotenv, "load_dotenv", lambda *a, **k: False)
    monkeypatch.delenv("ALLOWED_ORIGINS")
    try:
        assert importlib.reload(config).ALLOWED_ORIGINS == []
    finally:
        monkeypatch.undo()
        importlib.reload(config)
