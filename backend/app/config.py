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

# Recomendaciones al día (cada una cuesta unos 0,0005 $).
DAILY_LIMIT = int(os.getenv("DAILY_LIMIT", "500"))
DAILY_LIMIT_PER_IP = int(os.getenv("DAILY_LIMIT_PER_IP", "50"))

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

# La define Vercel en sus despliegues.
ON_VERCEL = os.getenv("VERCEL") == "1"

META_VERSION = os.getenv("META_VERSION", "mar2025")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
