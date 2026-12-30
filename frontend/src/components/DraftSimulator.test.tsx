import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { gameMaps } from "@/lib/maps";
import { draftResponse } from "@/test/responses";
import DraftSimulator from "./DraftSimulator";

const setup = () => {
  const { container } = render(
    <DraftSimulator map={gameMaps[0]} onChangeMap={vi.fn()} />,
  );
  const user = userEvent.setup();
  const inGrid = (name: string) =>
    within(container.querySelector<HTMLElement>(".brawler-grid")!).getByAltText(
      name,
    );

  const slot = (pick: number) =>
    container.querySelector<HTMLElement>(`[data-slot="${pick - 1}"]`)!;

  return {
    user,
    slot,
    /** Arrastra con el ratón el brawler puesto hasta `target`. */
    drag: async (name: string, target: HTMLElement) => {
      // jsdom no calcula posiciones: el destino se pone en un sitio conocido.
      vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
        ...{ x: 100, y: 0, left: 100, top: 0, right: 200, bottom: 100 },
        width: 100,
        height: 100,
      } as DOMRect);
      const source = within(
        screen.getByRole("region", { name: "Current Draft" }),
      ).getByAltText(name);
      fireEvent.mouseDown(source, { clientX: 0, clientY: 0 });
      // Cada movimiento espera a que se midan los destinos.
      for (const x of [150, 151]) {
        await act(async () => {
          fireEvent.mouseMove(document, { clientX: x, clientY: 50 });
        });
      }
      await act(async () => {
        fireEvent.mouseUp(document);
      });
    },
    /** Nombres de los brawlers de un equipo, de izquierda a derecha. */
    team: (name: string, options?: { hidden: boolean }) =>
      within(screen.getByRole("group", { name, ...options }))
        .queryAllByRole("img", options)
        .map((img) => img.getAttribute("alt")),
    pick: async (...names: string[]) => {
      for (const name of names) await user.click(inGrid(name));
    },
    ban: (name: string) =>
      user.pointer({ keys: "[MouseRight]", target: inGrid(name) }),
    generate: () =>
      user.click(screen.getByRole("button", { name: /^Recommend/ })),
    apply: async (text: string) => user.click(await screen.findByText(text)),
    mood: () =>
      container.querySelector("[data-mood]")!.getAttribute("data-mood"),
  };
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  vi.mocked(fetch).mockImplementation(async () =>
    draftResponse(["Shelly"], ["Colt"]),
  );
});

describe("DraftSimulator", () => {
  it("fills the slots in pick order", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Bull", "Brock");

    expect(view.team("Blue Team")).toEqual(["Shelly", "Brock"]);
    expect(view.team("Red Team")).toEqual(["Colt", "Bull"]);
    expect(screen.getByText("4/6 picks")).toBeInTheDocument();
  });

  it("keeps the pick order when the other team starts", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt");
    await view.user.click(screen.getByRole("radio", { name: "Red" }));

    expect(view.team("Red Team")).toEqual(["Shelly"]);
    expect(view.team("Blue Team")).toEqual(["Colt"]);
    expect(screen.getByText("Turn half done")).toBeInTheDocument();
  });

  it("removes a pick with a second click and says which one is missing", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Shelly");

    expect(screen.getByText("1/6 picks")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Turns go in order. To ask the AI, fill these picks: 1.",
      ),
    ).toBeInTheDocument();
  });

  it("lets the last pick be chosen by hand, which completes the draft", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Bull", "Brock", "Nita", "Poco");

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(view.team("Red Team", { hidden: true })).toContain("Poco");
  });

  it("has nothing to click in the empty slots", () => {
    const view = setup();

    expect(within(view.slot(1)).queryByRole("button")).not.toBeInTheDocument();
    expect(view.slot(6)).toHaveTextContent(/^$/);
  });

  it("swaps two picks by dragging", async () => {
    const view = setup();
    await view.pick("Shelly", "Colt");

    await view.drag("Shelly", view.slot(2));

    expect(view.team("Blue Team")).toEqual(["Colt"]);
    expect(view.team("Red Team")).toEqual(["Shelly"]);
  });

  it("marks the gaps left by moving a pick further on", async () => {
    const view = setup();
    await view.pick("Shelly", "Colt");

    await view.drag("Colt", view.slot(5));

    expect(view.team("Blue Team")).toEqual(["Shelly", "Colt"]);
    for (const pick of [2, 3, 4]) {
      expect(view.slot(pick)).toHaveTextContent(/\?/);
    }
    expect(view.slot(3)).toHaveTextContent("Missing");
    expect(view.slot(6)).not.toHaveTextContent("?");
  });

  it("removes a pick dropped on Reset", async () => {
    const view = setup();
    await view.pick("Shelly", "Colt");

    await view.drag("Colt", screen.getByRole("button", { name: "Reset" }));

    expect(view.team("Red Team")).toEqual([]);
    expect(view.team("Blue Team")).toEqual(["Shelly"]);
  });

  it("swaps with the last pick too", async () => {
    const view = setup();
    await view.pick("Bull", "Brock", "Nita", "Poco", "Rosa");
    await view.generate();
    await view.apply("Why Shelly");

    await view.drag("Bull", view.slot(6));

    expect(view.team("Blue Team")).toEqual(["Shelly", "Poco", "Rosa"]);
    expect(view.team("Red Team")).toEqual(["Brock", "Nita", "Bull"]);
  });

  it("filters the brawlers by name and brings them back", async () => {
    const view = setup();
    const search = screen.getByPlaceholderText("Search brawlers...");
    const titles = () =>
      within(screen.getByRole("region", { name: "Brawlers" }))
        .getAllByRole("heading")
        .map((heading) => heading.textContent);

    await view.user.type(search, "shel");

    // Comunes y raros comparten fila; el título solo nombra lo que queda.
    await waitFor(() => expect(titles()).toEqual(["Common"]));
    await view.user.clear(search);
    await waitFor(() => expect(titles()[0]).toBe("CommonRare"));
  });

  it("bans and unbans with the right button", async () => {
    const view = setup();

    await view.ban("Shelly");
    expect(screen.getByText("1/6")).toBeInTheDocument();

    await view.ban("Shelly");
    expect(screen.getByText("0/6")).toBeInTheDocument();
  });

  it("bans with a click in ban mode, up to six brawlers", async () => {
    const view = setup();

    await view.user.click(screen.getByRole("radio", { name: "Ban" }));
    await view.pick("Shelly", "Colt", "Bull", "Brock", "Nita", "Poco");
    expect(screen.getByText("6/6")).toBeInTheDocument();

    // Con los seis baneos puestos, el clic vuelve a elegir.
    await view.pick("Rosa");
    expect(view.team("Blue Team")).toEqual(["Rosa"]);
  });

  it("restores the draft when the reset is undone", async () => {
    render(<Toaster />);
    const view = setup();
    await view.pick("Shelly");
    await view.ban("Bull");

    await view.user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
    await view.user.click(await screen.findByRole("button", { name: "Undo" }));

    expect(view.team("Blue Team")).toEqual(["Shelly"]);
    expect(screen.getByText("1/6")).toBeInTheDocument();
  });

  it("moves a picked brawler to the bans with the right button", async () => {
    const view = setup();

    await view.pick("Shelly");
    await view.ban("Shelly");

    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
    expect(screen.getByText("1/6")).toBeInTheDocument();
  });

  it("applies a recommendation to the pick it was asked for", async () => {
    const view = setup();
    await view.generate();

    await view.apply("Why Shelly");
    await view.apply("Why Colt");

    // Cambiar de opinión sustituye el primer pick; no rellena el segundo.
    expect(view.team("Blue Team")).toEqual(["Colt"]);
    expect(screen.getByText("1/6 picks")).toBeInTheDocument();
  });

  it("does not apply a recommendation that has been banned since", async () => {
    const view = setup();
    await view.generate();
    await screen.findByText("Why Shelly");

    await view.ban("Shelly");
    await view.apply("Why Shelly");

    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
  });

  it("drops the recommendation when an earlier pick changes", async () => {
    const view = setup();
    await view.pick("Bull");
    await view.generate();
    await screen.findByText("Why Shelly");

    await view.pick("Bull");

    expect(screen.queryByText("Why Shelly")).not.toBeInTheDocument();
  });

  it("completes the draft with the last recommendation", async () => {
    const view = setup();
    await view.pick("Bull", "Brock", "Nita", "Poco", "Rosa");
    await view.generate();
    await view.apply("Why Shelly");

    // Sale después de ver entrar el pick.
    const dialog = within(
      await screen.findByRole("dialog", {}, { timeout: 3000 }),
    );
    expect(
      dialog.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Bull", "Poco", "Rosa", "Brock", "Nita", "Shelly"]);
  });

  it("gets angry when another brawler takes a recommended pick", async () => {
    const view = setup();
    await view.generate();
    await screen.findByText("Why Shelly");

    await view.pick("Bull");

    expect(view.mood()).toBe("angry");
  });

  it("is fine with a recommended brawler, and with any later pick", async () => {
    const view = setup();
    await view.generate();
    await screen.findByText("Why Shelly");

    await view.pick("Colt");
    expect(view.mood()).toBe("found");

    // El pick 2 ya no es de los que recomendó.
    await view.pick("Bull");
    expect(view.mood()).toBe("found");
  });

  it("gets angry when two recommended pairs are mixed", async () => {
    vi.mocked(fetch).mockResolvedValue(
      draftResponse(["Colt", "Bull"], ["Brock", "Nita"]),
    );
    const view = setup();
    await view.pick("Shelly");
    await view.generate();
    await screen.findByText("Why Colt + Bull");

    await view.pick("Colt");
    expect(view.mood()).toBe("found");
    await view.pick("Brock");

    expect(view.mood()).toBe("angry");
  });

  it("shows what the AI is looking at while it thinks", async () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));
    const view = setup();
    await view.pick("Bull");

    await view.generate();

    expect(screen.getByText("Studying Double Swoosh")).toBeInTheDocument();
    expect(
      await screen.findByText(
        "Looking for counters to Bull",
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
  });

  it("keeps showing what it was asked about if the draft changes", async () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));
    const view = setup();
    await view.pick("Bull");
    await view.generate();

    // Con Colt puesto, a quien le toca sería su compañero, no su rival.
    await view.pick("Colt");

    expect(
      await screen.findByText("Choosing the best four", {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Matching with Colt")).not.toBeInTheDocument();
  });

  it("explains that the daily limit was reached", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("", { status: 429 }));
    const view = setup();

    await view.generate();

    expect(await screen.findByText(/Come back tomorrow/)).toBeInTheDocument();
  });

  it("says whose turn it is and which picks the AI can recommend", async () => {
    const view = setup();
    expect(screen.getByText("Blue team's turn")).toBeInTheDocument();
    expect(screen.getAllByTitle("The AI can recommend this pick")).toHaveLength(
      1,
    );

    await view.pick("Shelly");

    // Los dos picks del equipo rojo van juntos.
    expect(screen.getByText("Red team's turn")).toBeInTheDocument();
    expect(screen.getAllByTitle("The AI can recommend this pick")).toHaveLength(
      2,
    );
  });

  it("explains why it cannot be asked mid-turn and offers to go back", async () => {
    const view = setup();
    await view.pick("Shelly", "Colt");

    expect(screen.getByText("Turn half done")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Recommend/ })).toBeDisabled();
    expect(
      screen.queryByTitle("The AI can recommend this pick"),
    ).not.toBeInTheDocument();

    await view.user.click(
      screen.getByRole("button", { name: "Remove pick 2" }),
    );

    expect(
      screen.getByRole("button", {
        name: "Recommend with AI for picks 2 and 3",
      }),
    ).toBeEnabled();
  });

  it("previews a recommendation in the slot it would fill", async () => {
    const view = setup();
    await view.generate();
    const card = (await screen.findByText("Why Shelly")).closest("button")!;
    const slots = screen.getByRole("group", { name: "Blue Team" });

    await view.user.hover(card);
    expect(within(slots).getByText("Shelly")).toBeInTheDocument();
    expect(screen.getByText("0/6 picks")).toBeInTheDocument();

    await view.user.unhover(card);
    expect(within(slots).queryByText("Shelly")).not.toBeInTheDocument();
  });

  it("shows what was sent to GPT, formatted or as it is", async () => {
    const view = setup();
    const promptButton = () =>
      screen.queryByRole("button", { name: "See the prompt sent to GPT" });
    expect(promptButton()).not.toBeInTheDocument();

    await view.generate();
    await screen.findByText("Why Shelly");
    await view.user.click(promptButton()!);

    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText("Gem Grab")).toBeInTheDocument();
    expect(dialog.queryByText(/picks_to_make: 1/)).not.toBeInTheDocument();

    await view.user.click(dialog.getByRole("radio", { name: "Raw" }));
    expect(dialog.getByText(/picks_to_make: 1/)).toBeInTheDocument();
    expect(dialog.queryByText("Gem Grab")).not.toBeInTheDocument();
  });

  it("shows the draft in Spanish", async () => {
    await i18n.changeLanguage("es");
    setup();

    for (const english of ["Change map", "First pick", "Bans", "Blue"]) {
      expect(screen.queryByText(english)).not.toBeInTheDocument();
    }
  });
});
