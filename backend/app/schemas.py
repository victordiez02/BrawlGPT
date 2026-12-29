"""Entrada y salida de la API."""

from typing import Self

from pydantic import BaseModel, Field, model_validator


class DraftRequest(BaseModel):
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
    explanationUSA: str
    explanationESP: str


class GPTResponse(BaseModel):
    gpt_suggestions: list[Suggestion]


class DraftResponse(BaseModel):
    gpt_response: GPTResponse
