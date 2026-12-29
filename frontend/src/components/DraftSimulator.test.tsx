import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
      within(
        screen.getByRole("heading", { name }).parentElement!.parentElement!,
      )
        .queryAllByRole("img")
        .map((img) => img.getAttribute("alt")),
    pick: async (...names: string[]) => {
      for (const name of names) await user.click(inGrid(name));
    },
    ban: (name: string) =>
      user.pointer({ keys: "[MouseRight]", target: inGrid(name) }),
    generate: () =>
      user.click(screen.getByRole("button", { name: /^Generate/ })),
    apply: async (text: string) => user.click(await screen.findByText(text)),
    expand: () =>
      user.click(screen.getByRole("button", { name: /recommendations/ })),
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
    await view.user.click(screen.getByRole("button", { name: "Red Team" }));

    expect(view.team("Red Team")).toEqual(["Shelly"]);
    expect(view.team("Blue Team")).toEqual(["Colt"]);
    expect(
      screen.getByText("Select the brawler for pick 3"),
    ).toBeInTheDocument();
  });

  it("removes a pick with a second click and says which one is missing", async () => {
    const view = setup();

    await view.pick("Shelly", "Colt", "Shelly");

    expect(screen.getByText("1/6 picks")).toBeInTheDocument();
    expect(
      screen.getByText("Incorrect pick order. Missing: 1"),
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
    expect(screen.getByText(/Banned Brawlers \(1\/6\)/)).toBeInTheDocument();

    await view.ban("Shelly");
    expect(screen.getByText(/Banned Brawlers \(0\/6\)/)).toBeInTheDocument();
  });

  it("moves a picked brawler to the bans with the right button", async () => {
    const view = setup();

    await view.pick("Shelly");
    await view.ban("Shelly");

    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
    expect(screen.getByText(/Banned Brawlers \(1\/6\)/)).toBeInTheDocument();
  });

  it("applies a recommendation to the pick it was asked for", async () => {
    const view = setup();
    await view.generate();

    await view.apply("Why Shelly");
    await view.expand();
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

    const dialog = within(await screen.findByRole("dialog"));
    expect(
      dialog.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Bull", "Poco", "Rosa", "Brock", "Nita", "Shelly"]);
  });

  it("explains that the daily limit was reached", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("", { status: 429 }));
    const view = setup();

    await view.generate();

    expect(await screen.findByText(/Daily limit reached/)).toBeInTheDocument();
  });

  it("shows the draft in Spanish", async () => {
    await i18n.changeLanguage("es");
    setup();

    for (const english of ["Battle Setup", "Map", "First Pick", "Bans"]) {
      expect(screen.queryByText(english)).not.toBeInTheDocument();
    }
  });
});
