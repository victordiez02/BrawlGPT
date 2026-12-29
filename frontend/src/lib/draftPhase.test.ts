import { describe, expect, it, vi } from "vitest";
import {
  findTeamByIndex,
  getCurrentDraftPhase,
  getMissingPicksMessage,
  getPickOrder,
  isPhaseValid,
} from "./draftPhase";

const draft = (...filled: number[]) =>
  Array.from({ length: 6 }, (_, slot) =>
    filled.includes(slot) ? slot + 1 : null,
  );

describe("getPickOrder", () => {
  it("follows the snake order for each starting team", () => {
    expect(getPickOrder("blue")).toEqual([0, 3, 4, 1, 2, 5]);
    expect(getPickOrder("red")).toEqual([3, 0, 1, 4, 5, 2]);
  });
});

describe("findTeamByIndex", () => {
  it("assigns the first three slots to blue", () => {
    expect([0, 1, 2, 3, 4, 5].map(findTeamByIndex)).toEqual([
      "blue",
      "blue",
      "blue",
      "red",
      "red",
      "red",
    ]);
  });
});

describe("getCurrentDraftPhase", () => {
  it.each([
    [0, 1],
    [1, 2],
    [2, 0],
    [3, 3],
    [4, 0],
    [5, 4],
    [6, 0],
  ])("with %i picks returns phase %i", (picks, phase) => {
    expect(getCurrentDraftPhase(picks)).toBe(phase);
  });
});

describe("isPhaseValid", () => {
  const order = getPickOrder("blue");

  it("accepts slots filled in pick order", () => {
    expect(isPhaseValid(draft(), order)).toBe(true);
    expect(isPhaseValid(draft(0, 3, 4), order)).toBe(true);
  });

  it("rejects a skipped slot", () => {
    expect(isPhaseValid(draft(3), order)).toBe(false);
    expect(isPhaseValid(draft(0, 1, 2), order)).toBe(false);
  });
});

describe("getMissingPicksMessage", () => {
  const order = getPickOrder("blue");
  const message = (filled: number[]) => {
    const t = vi.fn((key: string, _opts?: Record<string, unknown>) => key);
    const selectedBrawlers = draft(...filled);
    getMissingPicksMessage({
      selectedBrawlers,
      pickOrder: order,
      isValid: isPhaseValid(selectedBrawlers, order),
      t,
    });
    return t.mock.calls[0];
  };

  it.each([
    [[], "select_first_pick"],
    [[3], "select_first_pick_brawler"],
    [[0], "select_second_pick_brawler"],
    [[0, 4], "select_first_second_pick_brawlers"],
    [[0, 3], "select_third_pick_brawler"],
    [[0, 3, 4, 1], "select_fifth_pick_brawler"],
  ])("with slots %j asks for %s", (filled, key) => {
    expect(message(filled)[0]).toBe(key);
  });

  it("lists the picks that were skipped", () => {
    expect(message([0, 1, 2])).toEqual([
      "incorrect_pick_order",
      { missingPicks: "2º, 3" },
    ]);
  });
});
