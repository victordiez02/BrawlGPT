import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { gameMaps, isMapUnlocked } from "@/lib/maps";
import { gptResponse, suggestion } from "@/test/responses";
import DraftSimulator from "./DraftSimulator";

const setup = () => {
  const { container } = render(
    <DraftSimulator initialMap={gameMaps.find(isMapUnlocked)} />,
  );
  const user = userEvent.setup();
  const grid = () =>
    within(container.querySelector<HTMLElement>(".brawler-grid")!);
  const team = (name: string) =>
    within(screen.getByRole("heading", { name }).parentElement!.parentElement!);

  return {
    user,
    team,
    pick: (name: string) => user.click(grid().getByAltText(name)),
    rightClick: (name: string) =>
      user.pointer({
        keys: "[MouseRight]",
        target: grid().getByAltText(name),
      }),
    generate: async () => {
      await user.click(screen.getByRole("button", { name: /first phase/ }));
      await screen.findByText("Why Shelly");
    },
    applyRecommendation: (name: string) =>
      user.click(screen.getByText(`Why ${name}`).closest("button")!),
    expandRecommendations: () =>
      user.click(
        screen
          .getByRole("heading", { name: "AI Recommendations" })
          .closest("div.relative")!
          .querySelector("button")!,
      ),
  };
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  vi.mocked(fetch).mockResolvedValue(
    gptResponse(suggestion("Shelly"), suggestion("Colt")),
  );
});

describe("DraftSimulator", () => {
  it("fills the slots in pick order", async () => {
    const { pick, team } = setup();

    await pick("Shelly");
    await pick("Colt");

    expect(team("Blue Team").getByAltText("Shelly")).toBeInTheDocument();
    expect(team("Red Team").getByAltText("Colt")).toBeInTheDocument();
    expect(screen.getByText("2/6 picks")).toBeInTheDocument();
  });

  it("bans and unbans with the right button", async () => {
    const { rightClick } = setup();

    await rightClick("Shelly");
    expect(screen.getByText(/Banned Brawlers \(1\/6\)/)).toBeInTheDocument();

    await rightClick("Shelly");
    expect(screen.getByText(/Banned Brawlers \(0\/6\)/)).toBeInTheDocument();
  });

  it("moves a picked brawler to the bans with the right button", async () => {
    const { pick, rightClick } = setup();

    await pick("Shelly");
    await rightClick("Shelly");

    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
    expect(screen.getByText(/Banned Brawlers \(1\/6\)/)).toBeInTheDocument();
  });

  it("applies a recommendation to the pick it was asked for", async () => {
    const view = setup();
    await view.generate();

    await view.applyRecommendation("Shelly");
    await view.expandRecommendations();
    await view.applyRecommendation("Colt");

    // Cambiar de opinión sustituye el primer pick; no rellena el segundo.
    expect(view.team("Blue Team").getByAltText("Colt")).toBeInTheDocument();
    expect(screen.getByText("1/6 picks")).toBeInTheDocument();
  });

  it("does not apply a recommendation that has been banned since", async () => {
    const view = setup();
    await view.generate();

    await view.rightClick("Shelly");
    await view.applyRecommendation("Shelly");

    expect(screen.getByText("0/6 picks")).toBeInTheDocument();
  });

  it("shows the draft in Spanish", async () => {
    await i18n.changeLanguage("es");
    setup();

    for (const english of ["Battle Setup", "Map", "First Pick", "Bans"]) {
      expect(screen.queryByText(english)).not.toBeInTheDocument();
    }
    expect(screen.queryByText("1° Pick")).not.toBeInTheDocument();
  });
});
