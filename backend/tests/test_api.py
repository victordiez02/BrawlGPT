"""API HTTP de extremo a extremo, con OpenAI sustituido por un doble."""

from __future__ import annotations

import importlib
from unittest.mock import MagicMock

import dotenv
import pytest
from conftest import gpt_reply
from fastapi.testclient import TestClient

import main

HEADERS = {"x-api-key": "test-api-key"}

SUGGESTION = (
    '{"gpt_suggestions": [{"brawlers": "Spike", "probability": 80,'
    ' "explanationUSA": "Good", "explanationESP": "Bueno"}]}'
)


@pytest.fixture
def client():
    with TestClient(main.app) as test_client:
        yield test_client


def draft(**overrides) -> dict:
    body = {
        "phase": 1,
        "selected_map": "Hard Rock Mine",
        "banned_brawlers": [],
        "team": "blue",
        "picks": [],
    }
    return body | overrides


@pytest.mark.parametrize("path", ["/", "/health"])
def test_health_endpoints_do_not_need_a_key(client: TestClient, path: str):
    assert client.get(path).status_code == 200


@pytest.mark.parametrize("headers", [{}, {"x-api-key": "wrong"}])
def test_draft_requires_the_api_key(client, gpt_client: MagicMock, headers):
    response = client.post("/draft", json=draft(), headers=headers)

    assert response.status_code == 403
    gpt_client.responses.create.assert_not_called()


def test_draft_is_closed_when_the_server_has_no_key(client, monkeypatch):
    monkeypatch.delenv("BRAWLGPT_API_KEY")

    response = client.post("/draft", json=draft(), headers={"x-api-key": ""})

    assert response.status_code == 403


def test_draft_returns_the_suggestions(client, gpt_client: MagicMock):
    gpt_client.responses.create.return_value = gpt_reply(SUGGESTION)

    response = client.post("/draft", json=draft(), headers=HEADERS)

    assert response.status_code == 200
    assert response.json()["gpt_response"]["gpt_suggestions"][0]["brawlers"] == "Spike"


def test_unknown_map_is_a_client_error(client):
    response = client.post(
        "/draft", json=draft(selected_map="Inventado"), headers=HEADERS
    )

    assert response.status_code == 400


@pytest.mark.parametrize(
    "overrides",
    [
        {"phase": 5},
        {"team": "green"},
        {"picks": ["Spike", "Spike"], "phase": 3},
        # El número de picks no corresponde a la fase.
        {"phase": 1, "picks": ["Spike"]},
        {"phase": 4, "picks": []},
        # Un brawler baneado no puede estar además seleccionado.
        {"phase": 2, "picks": ["Spike"], "banned_brawlers": ["Spike"]},
    ],
)
def test_inconsistent_drafts_are_rejected_without_calling_gpt(
    client, gpt_client: MagicMock, overrides
):
    response = client.post("/draft", json=draft(**overrides), headers=HEADERS)

    assert response.status_code == 422
    gpt_client.responses.create.assert_not_called()


@pytest.mark.parametrize(
    ("phase", "picks"),
    [
        (1, []),
        (2, ["Spike"]),
        (3, ["Spike", "Crow", "Bea"]),
        (4, ["Spike", "Crow", "Bea", "Poco", "Rico"]),
    ],
)
def test_every_phase_accepts_its_number_of_picks(client, phase, picks):
    response = client.post(
        "/draft", json=draft(phase=phase, picks=picks), headers=HEADERS
    )

    assert response.status_code == 200


def test_openai_failure_is_a_bad_gateway(client, gpt_client: MagicMock):
    gpt_client.responses.create.side_effect = ConnectionError("detalle interno")

    response = client.post("/draft", json=draft(), headers=HEADERS)

    assert response.status_code == 502
    # El motivo se registra en el servidor, no se devuelve al cliente.
    assert response.json() == {"detail": "GPT error"}


def test_unreadable_gpt_reply_is_a_bad_gateway(client, gpt_client: MagicMock):
    gpt_client.responses.create.return_value = gpt_reply("esto no es JSON")

    response = client.post("/draft", json=draft(), headers=HEADERS)

    assert response.status_code == 502


def test_cors_allows_the_configured_origin(client):
    response = client.options(
        "/draft",
        headers={
            "Origin": "http://localhost:8080",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:8080"


def test_app_starts_without_allowed_origins(monkeypatch: pytest.MonkeyPatch):
    # Sin esto, un `.env` local volvería a definir la variable al recargar.
    monkeypatch.setattr(dotenv, "load_dotenv", lambda *a, **k: False)
    monkeypatch.delenv("ALLOWED_ORIGINS")
    try:
        importlib.reload(main)
    finally:
        monkeypatch.undo()
        importlib.reload(main)
