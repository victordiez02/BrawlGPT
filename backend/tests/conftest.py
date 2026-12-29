"""Fixtures comunes. Ningún test sale a la red ni usa las claves reales."""

import os
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

# Deben fijarse antes de importar `app.*`: `app.config` lee el entorno al importarse
# y `load_dotenv()` no pisa las variables ya definidas.
os.environ["GPT_API_KEY"] = "test-gpt-key"
os.environ["GPT_MODEL"] = "test-model"
os.environ["ALLOWED_ORIGINS"] = "http://localhost:8080"
os.environ["META_VERSION"] = "mar2025"

from app import gpt, limits
from app.schemas import DraftResponse, Suggestion


def gpt_reply(*options: list[str], status: str = "completed", text: str | None = None):
    """Imita la parte de la respuesta de OpenAI que usa `ask_gpt`."""
    if text is None:
        text = DraftResponse(
            suggestions=[
                Suggestion(
                    brawlers=brawlers,
                    probability=80,
                    en="Good",
                    es="Bueno",
                )
                for brawlers in options
            ]
        ).model_dump_json()
    return SimpleNamespace(status=status, output_text=text, usage=None)


@pytest.fixture(autouse=True)
def gpt_create(monkeypatch: pytest.MonkeyPatch) -> MagicMock:
    """Sustituye la llamada a OpenAI por un doble en todos los tests."""
    client = MagicMock()
    client.responses.create.return_value = gpt_reply(["Shelly"])
    monkeypatch.setattr(gpt, "_client", client)
    return client.responses.create


@pytest.fixture(autouse=True)
def reset_limits():
    limits._used.clear()
