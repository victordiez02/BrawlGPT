import { describe, expect, it } from "vitest";
import { brawlers } from "./brawlers";
import {
  EMPTY_PICKS,
  getPhase,
  getSkippedTurns,
  getTeamTurns,
  placePicks,
} from "./draft";

const [a, b] = brawlers;
const draft = (...turns: number[]) =>
  placePicks(
    EMPTY_PICKS,
    turns,
    turns.map(() => a),
  );

describe("getTeamTurns", () => {
  it("follows the snake order", () => {
    expect(getTeamTurns("blue", "blue")).toEqual([0, 3, 4]);
    expect(getTeamTurns("red", "blue")).toEqual([1, 2, 5]);
    expect(getTeamTurns("red", "red")).toEqual([0, 3, 4]);
  });
});

describe("getPhase", () => {
  it.each([
    [0, 1],
    [1, 2],
    [2, 0],
    [3, 3],
    [4, 0],
    [5, 4],
    [6, 0],
  ])("with %i picks is %i", (count, phase) => {
    expect(getPhase(draft(...Array(count).keys()))).toBe(phase);
  });

  it("is 0 when a pick was skipped", () => {
    expect(getPhase(draft(1))).toBe(0);
    expect(getPhase(draft(0, 1, 3))).toBe(0);
  });
});

describe("getSkippedTurns", () => {
  it("lists the gaps before the last pick", () => {
    expect(getSkippedTurns(draft())).toEqual([]);
    expect(getSkippedTurns(draft(0, 1))).toEqual([]);
    expect(getSkippedTurns(draft(0, 2, 5))).toEqual([1, 3, 4]);
  });
});

describe("placePicks", () => {
  it("replaces only the given turns, emptying the ones left over", () => {
    const picks = placePicks(draft(0, 1, 2), [1, 2], [b]);

    expect(picks).toEqual([a, b, null, null, null, null]);
  });
});
