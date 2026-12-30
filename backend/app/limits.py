"""Límite de peticiones al día, para que nadie pueda gastar el saldo de OpenAI."""

from collections import Counter
from datetime import date

from fastapi import HTTPException, Request

from app import config

# La cuenta vive en memoria. En Vercel cada instancia lleva la suya y la pierde al
# apagarse, así que el tope de gasto real es el saldo de OpenAI.
_day = date.min
_used: Counter[str] = Counter()


def _client_ip(request: Request) -> str:
    # En Vercel la conexión llega desde su proxy. Esta cabecera la escribe él, así
    # que el cliente no puede falsearla; fuera de Vercel sí podría, y no se mira.
    if config.ON_VERCEL:
        return request.headers.get("x-vercel-forwarded-for", "")
    return request.client.host if request.client else ""


# Es `async` para que se ejecute en el bucle de eventos: así no hay dos a la vez.
async def check_daily_limit(request: Request) -> None:
    global _day
    if _day != date.today():
        _day = date.today()
        _used.clear()

    ip = _client_ip(request)
    if _used[ip] >= config.DAILY_LIMIT_PER_IP or _used.total() >= config.DAILY_LIMIT:
        raise HTTPException(status_code=429, detail="Daily limit reached")
    _used[ip] += 1
