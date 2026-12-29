"""Llamada a OpenAI y validación de su respuesta."""

import logging
from typing import Any

from openai import OpenAI
from pydantic import ValidationError

from app.config import GPT_API_KEY, GPT_MODEL
from app.draft import DraftPrompt
from app.schemas import GPTResponse

logger = logging.getLogger(__name__)

# El cliente ya reintenta los fallos temporales; el frontend no debe repetirlos.
_client = OpenAI(api_key=GPT_API_KEY, timeout=60, max_retries=1)


class GPTError(RuntimeError):
    """GPT no ha devuelto una respuesta utilizable."""


def _response_schema(prompt: DraftPrompt) -> dict[str, Any]:
    """Esquema estricto: GPT solo puede nombrar brawlers disponibles."""
    suggestion = {
        "brawlers": {
            "type": "array",
            "items": {"type": "string", "enum": prompt.available},
            "minItems": prompt.picks_to_make,
            "maxItems": prompt.picks_to_make,
        },
        "probability": {"type": "integer", "minimum": 0, "maximum": 100},
        "explanationUSA": {"type": "string"},
        "explanationESP": {"type": "string"},
    }
    return _object(
        gpt_suggestions={
            "type": "array",
            "items": _object(**suggestion),
            "minItems": 5,
            "maxItems": 5,
        }
    )


def _object(**properties: Any) -> dict[str, Any]:
    return {
        "type": "object",
        "properties": properties,
        "required": list(properties),
        "additionalProperties": False,
    }


def ask_gpt(prompt: DraftPrompt) -> GPTResponse:
    response = _client.responses.create(
        model=GPT_MODEL,
        instructions=prompt.system,
        input=prompt.user,
        reasoning={"effort": "low"},
        text={
            "format": {
                "type": "json_schema",
                "name": "draft_recommendations",
                "strict": True,
                "schema": _response_schema(prompt),
            }
        },
        store=False,
    )
    if response.usage:
        logger.info(
            "Tokens GPT: entrada=%d salida=%d (razonamiento=%d)",
            response.usage.input_tokens,
            response.usage.output_tokens,
            response.usage.output_tokens_details.reasoning_tokens,
        )
    if response.status != "completed":
        raise GPTError(f"Respuesta incompleta de GPT (status={response.status}).")
    try:
        result = GPTResponse.model_validate_json(response.output_text)
    except ValidationError as e:
        raise GPTError("GPT ha devuelto una respuesta que no se puede leer.") from e

    # El esquema no puede impedir una pareja con el mismo brawler dos veces.
    result.gpt_suggestions = [
        s for s in result.gpt_suggestions if len(set(s.brawlers)) == len(s.brawlers)
    ]
    return result
