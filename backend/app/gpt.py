"""Llamada a OpenAI y validación de su respuesta."""

import logging
from typing import Any

from openai import OpenAI
from pydantic import ValidationError

from app.config import GPT_API_KEY, GPT_MODEL
from app.draft import DraftPrompt
from app.schemas import DraftResponse, GPTReply, SentPrompt, Suggestion

logger = logging.getLogger(__name__)

# El cliente ya reintenta los fallos temporales; el frontend no debe repetirlos.
_client = OpenAI(api_key=GPT_API_KEY, timeout=60, max_retries=1)


class GPTError(RuntimeError):
    """GPT no ha devuelto una respuesta utilizable."""


def _response_schema(prompt: DraftPrompt) -> dict[str, Any]:
    """Esquema estricto: GPT solo puede nombrar a los candidatos."""
    suggestion = {
        "brawlers": {
            "type": "array",
            "items": {"type": "string", "enum": prompt.candidates},
            "minItems": prompt.picks_to_make,
            "maxItems": prompt.picks_to_make,
        },
        "probability": {"type": "integer", "minimum": 0, "maximum": 100},
        "en": {"type": "string"},
        "es": {"type": "string"},
    }
    return _object(
        suggestions={
            "type": "array",
            "items": _object(**suggestion),
            "minItems": 4,
            "maxItems": 4,
        }
    )


def _object(**properties: Any) -> dict[str, Any]:
    return {
        "type": "object",
        "properties": properties,
        "required": list(properties),
        "additionalProperties": False,
    }


def _request(prompt: DraftPrompt) -> dict[str, Any]:
    """Los argumentos de la llamada a OpenAI: todo lo que recibe GPT."""
    return {
        "model": GPT_MODEL,
        "instructions": prompt.system,
        "input": prompt.user,
        "reasoning": {"effort": "low"},
        "text": {
            "format": {
                "type": "json_schema",
                "name": "draft_recommendations",
                "strict": True,
                "schema": _response_schema(prompt),
            }
        },
        # Sin puntos de caché no se escribe en ella: escribir cuesta un 25 % más y dos
        # drafts casi nunca empiezan igual.
        "prompt_cache_options": {"mode": "explicit"},
        "store": False,
    }


def _clean(suggestions: list[Suggestion]) -> list[Suggestion]:
    """Lo que el esquema no puede asegurar: ni brawlers ni opciones repetidas, y de
    mayor a menor probabilidad."""
    unique: dict[frozenset[str], Suggestion] = {}
    for suggestion in suggestions:
        names = frozenset(suggestion.brawlers)
        if len(names) == len(suggestion.brawlers):
            unique.setdefault(names, suggestion)
    return sorted(unique.values(), key=lambda s: s.probability, reverse=True)


def ask_gpt(prompt: DraftPrompt) -> DraftResponse:
    request = _request(prompt)
    response = _client.responses.create(**request)
    if usage := response.usage:
        logger.info(
            "Tokens GPT: entrada=%(input)d (caché: leídos=%(cached)d "
            "escritos=%(written)d) salida=%(output)d (razonamiento=%(reasoning)d)",
            {
                "input": usage.input_tokens,
                "cached": usage.input_tokens_details.cached_tokens,
                "written": usage.input_tokens_details.cache_write_tokens,
                "output": usage.output_tokens,
                "reasoning": usage.output_tokens_details.reasoning_tokens,
            },
        )
    if response.status != "completed":
        raise GPTError(f"Respuesta incompleta de GPT (status={response.status}).")
    try:
        reply = GPTReply.model_validate_json(response.output_text)
    except ValidationError as e:
        raise GPTError("GPT ha devuelto una respuesta que no se puede leer.") from e

    return DraftResponse(
        suggestions=_clean(reply.suggestions),
        prompt=SentPrompt(request=request, data=prompt.data),
    )
