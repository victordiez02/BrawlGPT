"""Rutas de la API."""

import logging

from fastapi import APIRouter, Depends, HTTPException

from app.data import get_meta, get_prompts
from app.draft import InvalidDraftError, build_prompt
from app.gpt import ask_gpt
from app.limits import check_daily_limit
from app.schemas import DraftRequest, DraftResponse

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/draft", tags=["draft"], dependencies=[Depends(check_daily_limit)])
def recommend(draft: DraftRequest) -> DraftResponse:
    """Recommend the next pick(s) of a draft."""
    logger.info("Draft: %s", draft)
    try:
        prompt = build_prompt(draft, get_meta(), get_prompts())
    except InvalidDraftError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    try:
        return ask_gpt(prompt)
    except Exception as e:
        # El motivo se queda en el log: puede contener detalles internos.
        logger.exception("Error generando la recomendación")
        raise HTTPException(status_code=502, detail="GPT error") from e
