import { fireEvent, render, screen, within } from "@testing-library/react";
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

  return {
    user,
    /** Nombres de los brawlers de un equipo, de izquierda a derecha. */
    team: (name: string) =>
      within(screen.getByRole("group", { name }))
        .queryAllByRole("img")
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
    expect(screen.getByText("Add pick 3 to continue")).toBeInTheDocument();
  });

  it("removes a pick with a second click and says which one is missing", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Shelly");

    expect(screen.getByText("1/6 picks")).toBeInTheDocument();
    expect(
      screen.getByText("Fill the skipped picks first: 1"),
    ).toBeInTheDocument();
  });

  it("does not let the last pick be chosen by hand", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Bull", "Brock", "Nita", "Poco");

    expect(screen.getByText("5/6 picks")).toBeInTheDocument();
  });

  it("swaps two picks by dragging", async () => {
    const view = setup();
    await view.pick("Shelly", "Colt");
    const [blue] = screen.getAllByAltText("Shelly");
    const [red] = screen.getAllByAltText("Colt");

    fireEvent.dragStart(blue);
    fireEvent.dragEnter(red);
    fireEvent.dragOver(red);
    fireEvent.drop(red);

    expect(view.team("Blue Team")).toEqual(["Colt"]);
    expect(view.team("Red Team")).toEqual(["Shelly"]);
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

  it("explains that the daily limit was reached", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("", { status: 429 }));
    const view = setup();

    await view.generate();

    expect(await screen.findByText(/Come back tomorrow/)).toBeInTheDocument();
  });

  it("shows the draft in Spanish", async () => {
    await i18n.changeLanguage("es");
    setup();

    for (const english of ["Change map", "First pick", "Bans", "Blue"]) {
      expect(screen.queryByText(english)).not.toBeInTheDocument();
    }
  });
});
