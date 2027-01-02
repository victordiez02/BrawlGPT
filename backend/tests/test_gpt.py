"""Petición a OpenAI y lectura de su respuesta."""

import json

import pytest
from conftest import gpt_reply

from app.draft import DraftPrompt
from app.gpt import GPTError, ask_gpt

PROMPT = DraftPrompt(
    system="sistema",
    user="usuario",
    data={"banned": []},
    candidates=["A", "B", "C"],
    picks_to_make=2,
)


def test_the_schema_only_allows_the_candidates(gpt_create):
    gpt_create.return_value = gpt_reply(["A", "B"])

    assert ask_gpt(PROMPT).suggestions[0].brawlers == ["A", "B"]

    sent = gpt_create.call_args.kwargs
    assert sent["instructions"] == "sistema"
    assert sent["input"] == "usuario"
    assert sent["store"] is False
    assert sent["text"]["format"]["strict"] is True
    suggestions = sent["text"]["format"]["schema"]["properties"]["suggestions"]
    assert suggestions["items"]["properties"]["brawlers"] == {
        "type": "array",
        "items": {"type": "string", "enum": ["A", "B", "C"]},
        "minItems": 2,
        "maxItems": 2,
    }


def test_the_reply_includes_what_was_sent(gpt_create):
    gpt_create.return_value = gpt_reply(["A", "B"])

    sent = ask_gpt(PROMPT).prompt

    assert sent.request == gpt_create.call_args.kwargs
    assert sent.data == {"banned": []}


def test_a_pair_with_the_same_brawler_twice_is_discarded(gpt_create):
    gpt_create.return_value = gpt_reply(["A", "A"], ["A", "B"])

    assert [s.brawlers for s in ask_gpt(PROMPT).suggestions] == [["A", "B"]]


def test_a_repeated_option_is_discarded_even_in_another_order(gpt_create):
    gpt_create.return_value = gpt_reply(["A", "B"], ["B", "A"], ["A", "C"])

    brawlers = [s.brawlers for s in ask_gpt(PROMPT).suggestions]
    assert brawlers == [["A", "B"], ["A", "C"]]


def test_the_options_go_from_most_to_least_likely_to_win(gpt_create):
    reply = {
        "suggestions": [
            {"brawlers": names, "probability": chance, "en": "", "es": ""}
            for names, chance in ((["A", "B"], 52), (["A", "C"], 55))
        ]
    }
    gpt_create.return_value = gpt_reply(text=json.dumps(reply))

    assert [s.probability for s in ask_gpt(PROMPT).suggestions] == [55, 52]


@pytest.mark.parametrize(
    "reply",
    [
        gpt_reply(["A", "B"], status="incomplete"),
        gpt_reply(text=""),
        gpt_reply(text="esto no es JSON"),
        gpt_reply(text='{"suggestions": [{"brawlers": ["A"]}]}'),
    ],
    ids=["incomplete", "empty", "invalid-json", "missing-fields"],
)
def test_an_unusable_reply_is_an_error(gpt_create, reply):
    gpt_create.return_value = reply

    with pytest.raises(GPTError):
        ask_gpt(PROMPT)
