"""Límite de peticiones al día, para que nadie pueda gastar el saldo de OpenAI."""

from collections import Counter
from datetime import date

from fastapi import HTTPException, Request

from app import config

_day = date.min
_used: Counter[str] = Counter()


# Es `async` para que se ejecute en el bucle de eventos: así no hay dos a la vez.
async def check_daily_limit(request: Request) -> None:
    global _day
    if _day != date.today():
        _day = date.today()
        _used.clear()

    ip = request.client.host if request.client else ""
    if _used[ip] >= config.DAILY_LIMIT_PER_IP or _used.total() >= config.DAILY_LIMIT:
        raise HTTPException(status_code=429, detail="Daily limit reached")
    _used[ip] += 1
