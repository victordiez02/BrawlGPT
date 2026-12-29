"""API HTTP de extremo a extremo, con OpenAI sustituido por un doble."""

import importlib

import dotenv
import pytest
from conftest import gpt_reply
from fastapi.testclient import TestClient

import main
from app import config

HEADERS = {"x-api-key": "test-api-key"}
DRAFT = {"selected_map": "Hard Rock Mine"}

client = TestClient(main.app)


def post_draft(**overrides):
    return client.post("/draft", json=DRAFT | overrides, headers=HEADERS)


@pytest.mark.parametrize("path", ["/", "/health"])
def test_health_endpoints_do_not_need_a_key(path: str):
    assert client.get(path).status_code == 200


@pytest.mark.parametrize("headers", [{}, {"x-api-key": "wrong"}])
def test_draft_requires_the_api_key(gpt_create, headers):
    assert client.post("/draft", json=DRAFT, headers=headers).status_code == 403
    gpt_create.assert_not_called()


def test_draft_is_closed_when_the_server_has_no_key(monkeypatch):
    monkeypatch.setattr(config, "BRAWLGPT_API_KEY", "")

    response = client.post("/draft", json=DRAFT, headers={"x-api-key": ""})

    assert response.status_code == 403


@pytest.mark.parametrize(
    "picks",
    [[], ["Spike"], ["Spike", "Crow", "Bea"], ["Spike", "Crow", "Bea", "Poco", "Rico"]],
)
def test_draft_returns_the_suggestions(gpt_create, picks):
    gpt_create.return_value = gpt_reply(["Shelly", "Colt"])

    response = post_draft(picks=picks, banned_brawlers=["Bull"])

    assert response.status_code == 200
    assert response.json() == {
        "gpt_response": {
            "gpt_suggestions": [
                {
                    "brawlers": ["Shelly", "Colt"],
                    "probability": 80,
                    "explanationUSA": "Good",
                    "explanationESP": "Bueno",
                }
            ]
        }
    }


def test_clients_that_still_send_phase_and_team_are_accepted():
    assert post_draft(phase=2, team="red", picks=["Spike"]).status_code == 200


@pytest.mark.parametrize(
    ("overrides", "status"),
    [
        ({"selected_map": "Inventado"}, 400),
        ({"picks": ["Inventado"]}, 400),
        # Ninguna fase empieza con dos picks.
        ({"picks": ["Spike", "Crow"]}, 400),
        ({"picks": ["Spike", "Crow", "Spike"]}, 422),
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
