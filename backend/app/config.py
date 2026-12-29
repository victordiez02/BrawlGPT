"""Configuración: todas las variables de entorno se leen aquí."""

import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

DATA_DIR = Path(__file__).resolve().parents[1] / "data"

GPT_API_KEY = os.getenv("GPT_API_KEY", "")
GPT_MODEL = os.getenv("GPT_MODEL", "gpt-6-luna")
if not GPT_API_KEY:
    raise RuntimeError("GPT_API_KEY no está definida en las variables de entorno.")

# Clave que debe enviar el frontend. Sin ella, `/draft` rechaza todas las peticiones.
BRAWLGPT_API_KEY = os.getenv("BRAWLGPT_API_KEY", "")
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

META_VERSION = os.getenv("META_VERSION", "mar2025")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
