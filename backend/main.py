"""Punto de entrada FastAPI para BrawlGPT."""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.data import get_meta, get_prompts
from app.routes import router

logging.basicConfig(
    level=config.LOG_LEVEL,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

# Se cargan ya para que un YAML con errores impida arrancar, no falle al usarlo.
get_meta()
get_prompts()

app = FastAPI(
    title="BrawlGPT API",
    description="API que recomienda picks óptimos de Brawl Stars usando OpenAI GPT.",
    version="2.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
app.include_router(router)
