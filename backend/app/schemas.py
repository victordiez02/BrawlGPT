"""Entrada y salida de la API."""

from typing import Self

from pydantic import BaseModel, ConfigDict, Field, model_validator


class DraftRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    selected_map: str
    banned_brawlers: list[str] = Field(default=[], max_length=6)
    # En orden cronológico. De cuántos hay se deduce la fase y a quién le toca.
    picks: list[str] = Field(default=[], max_length=5)

    @model_validator(mode="after")
    def _no_repeated_brawlers(self) -> Self:
        names = self.picks + self.banned_brawlers
        if len(names) != len(set(names)):
            raise ValueError("A brawler can only be picked or banned once")
        return self


class Suggestion(BaseModel):
    brawlers: list[str]
    probability: int = Field(ge=0, le=100)
    # Explicación en cada idioma.
    en: str
    es: str


class DraftResponse(BaseModel):
    suggestions: list[Suggestion]
