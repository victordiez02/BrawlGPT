"""Rutas de la API."""

import logging
import secrets

from fastapi import APIRouter, Depends, Header, HTTPException

from app import config
from app.data import get_meta, get_prompts
from app.draft import InvalidDraftError, build_prompt
from app.gpt import ask_gpt
from app.schemas import DraftRequest, DraftResponse

logger = logging.getLogger(__name__)
router = APIRouter()


def _verify_api_key(x_api_key: str = Header(default="")) -> None:
    expected = config.BRAWLGPT_API_KEY
    if not expected or not secrets.compare_digest(
        x_api_key.encode(), expected.encode()
    ):
        raise HTTPException(status_code=403, detail="Forbidden: invalid API key")


@router.get("/", tags=["health"])
def root() -> dict[str, str]:
    return {"message": "Brawl Stars API is working"}


@router.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/draft", tags=["draft"], dependencies=[Depends(_verify_api_key)])
def recommend(draft: DraftRequest) -> DraftResponse:
    """Recommend the next pick(s) of a draft."""
    logger.info("Draft: %s", draft)
    try:
        prompt = build_prompt(draft, get_meta(), get_prompts())
    except InvalidDraftError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    try:
        return DraftResponse(gpt_response=ask_gpt(prompt))
    except Exception as e:
        # El motivo se queda en el log: puede contener detalles internos.
        logger.exception("Error generando la recomendación")
        raise HTTPException(status_code=502, detail="GPT error") from e
