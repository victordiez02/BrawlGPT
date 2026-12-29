"""Modelos Pydantic v2 para la API (entradas / salidas HTTP)."""

from typing import Literal, Self

from pydantic import BaseModel, Field, field_validator, model_validator

# Picks ya hechos al empezar cada fase del draft.
_PICKS_BY_PHASE = {1: 0, 2: 1, 3: 3, 4: 5}


class DraftRequest(BaseModel):
    phase: int = Field(ge=1, le=4)
    selected_map: str = Field(min_length=1)
    banned_brawlers: list[str] = Field(default_factory=list, max_length=6)
    team: Literal["blue", "red"]
    picks: list[str] = Field(default_factory=list, max_length=5)

    @field_validator("banned_brawlers", "picks")
    @classmethod
    def _strip_and_unique(cls, v: list[str]) -> list[str]:
        cleaned = [s.strip() for s in v if s and s.strip()]
        if len(cleaned) != len(set(cleaned)):
            raise ValueError("Duplicate brawler names are not allowed")
        return cleaned

    @model_validator(mode="after")
    def _check_draft_is_consistent(self) -> Self:
        expected = _PICKS_BY_PHASE[self.phase]
        if len(self.picks) != expected:
            raise ValueError(
                f"Phase {self.phase} expects {expected} picks, got {len(self.picks)}"
            )
        if set(self.picks) & set(self.banned_brawlers):
            raise ValueError("A brawler cannot be both picked and banned")
        return self


class GPTSuggestion(BaseModel):
    brawlers: str
    probability: int = Field(ge=0, le=100)
    explanationUSA: str
    explanationESP: str


class GPTResponse(BaseModel):
    gpt_suggestions: list[GPTSuggestion]


class DraftResponse(BaseModel):
    gpt_response: GPTResponse
