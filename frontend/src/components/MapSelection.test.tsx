import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import i18n from "@/i18n";
import { gameMaps } from "@/lib/maps";
import MapSelection from "./MapSelection";

const setup = () => {
  const onSelect = vi.fn();
  render(<MapSelection onSelect={onSelect} />);
  return { onSelect, user: userEvent.setup() };
};

const map = (name: string | RegExp) => screen.getByRole("button", { name });
const mode = (name: RegExp) => screen.getByRole("radio", { name });

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

describe("MapSelection", () => {
  it("shows the maps of one mode and lets one be chosen", async () => {
    const { onSelect, user } = setup();
    expect(screen.queryByText("Center Stage")).not.toBeInTheDocument();

    await user.click(mode(/Brawl Ball/));
    await user.click(map("Center Stage"));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Center Stage" }),
    );
  });

  it("keeps a mode chosen when it is clicked again", async () => {
    const { user } = setup();

    await user.click(mode(/Gem Grab/));

    expect(mode(/Gem Grab/)).toBeChecked();
    expect(map("Undermine")).toBeEnabled();
  });

  it("shows the maps without data, but does not let them be chosen", async () => {
    // Ahora todos tienen datos: se bloquea un modo entero para probarlo.
    const knockout = gameMaps.filter(({ mode }) => mode.name === "Knockout");
    for (const locked of knockout) locked.status = "locked";
    onTestFinished(() => {
      for (const unlocked of knockout) unlocked.status = "ready";
    });
    const { user } = setup();

    await user.click(mode(/Knockout/));

    expect(map("New Horizons")).toBeDisabled();
    expect(screen.getByText("Not available yet")).toBeInTheDocument();
  });

  it("searches in every mode", async () => {
    const { user } = setup();
    const search = screen.getByRole("searchbox");

    await user.type(search, "pinball");
    expect(map(/Pinball Dreams/)).toBeEnabled();

    // Elegir un modo deja la búsqueda.
    await user.click(mode(/Hot Zone/));
    expect(search).toHaveValue("");
    expect(map("Open Business")).toBeEnabled();
  });

  it("says when nothing matches", async () => {
    const { user } = setup();

    await user.type(screen.getByRole("searchbox"), "zzz");

    expect(screen.getByText("No maps found")).toBeInTheDocument();
  });
});
