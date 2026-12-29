"""Fixtures comunes. Ningún test sale a la red ni usa las claves reales."""

from __future__ import annotations

import os
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

# Deben fijarse antes de importar `app.*`: `app.recommender` lee el entorno al
# importarse y `load_dotenv()` no pisa las variables ya definidas.
os.environ["GPT_API_KEY"] = "test-gpt-key"
os.environ["GPT_MODEL"] = "test-model"
os.environ["BRAWLGPT_API_KEY"] = "test-api-key"
os.environ["ALLOWED_ORIGINS"] = "http://localhost:8080"
os.environ["META_VERSION"] = "mar2025"

from app import recommender
from app.data import load_meta, load_prompts

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
META_JSON = DATA_DIR / "meta" / "mar2025" / "meta.json"
PROMPTS_JSON = DATA_DIR / "prompts" / "prompts.json"


def gpt_reply(text: str, status: str = "completed") -> SimpleNamespace:
    """Imita la parte de la respuesta de OpenAI que usa `call_gpt`."""
    return SimpleNamespace(status=status, output_text=text, usage=None)


@pytest.fixture(autouse=True)
def gpt_client(monkeypatch: pytest.MonkeyPatch) -> MagicMock:
    """Sustituye el cliente de OpenAI por un doble en todos los tests."""
    client = MagicMock()
    client.responses.create.return_value = gpt_reply('{"gpt_suggestions": []}')
    monkeypatch.setattr(recommender, "_gpt_client", client)
    return client


@pytest.fixture(scope="session")
def meta():
    return load_meta(META_JSON)


@pytest.fixture(scope="session")
def prompts():
    return load_prompts(PROMPTS_JSON)
