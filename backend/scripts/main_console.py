"""Muestra el prompt exacto de un draft y, si se quiere, lo envía a GPT.

Uso (desde la carpeta `backend/`):
    python -m scripts.main_console
"""

from pydantic import ValidationError
from rich.console import Console
from rich.prompt import Confirm, Prompt
from rich.table import Table

from app.data import get_meta, get_prompts
from app.draft import DraftPrompt, InvalidDraftError, build_prompt
from app.gpt import ask_gpt
from app.schemas import DraftRequest, Suggestion

console = Console()


def ask_names(label: str) -> list[str]:
    raw = Prompt.ask(f"{label} (separados por comas)", default="")
    return [name.strip() for name in raw.split(",") if name.strip()]


def ask_prompt() -> DraftPrompt:
    """Pregunta el draft hasta que sea válido."""
    meta = get_meta()
    while True:
        selected_map = Prompt.ask("Mapa", choices=list(meta.maps))
        try:
            draft = DraftRequest(
                selected_map=selected_map,
                banned_brawlers=ask_names("Baneos"),
                picks=ask_names("Picks en orden: 0, 1, 3 o 5"),
            )
            return build_prompt(draft, meta, get_prompts())
        except (ValidationError, InvalidDraftError) as e:
            console.print(f"[red]{e}[/red]")


def print_suggestions(suggestions: list[Suggestion]) -> None:
    table = Table(show_lines=True)
    for column in ("Brawlers", "%", "English", "Español"):
        table.add_column(column)
    for s in suggestions:
        table.add_row(
            " + ".join(s.brawlers),
            str(s.probability),
            s.explanationUSA,
            s.explanationESP,
        )
    console.print(table)


def main() -> None:
    prompt = ask_prompt()
    console.rule("System")
    console.print(prompt.system, markup=False, highlight=False)
    console.rule("User")
    console.print(prompt.user, markup=False, highlight=False)
    if Confirm.ask("¿Enviar a GPT?", default=False):
        print_suggestions(ask_gpt(prompt).gpt_suggestions)


if __name__ == "__main__":
    main()
