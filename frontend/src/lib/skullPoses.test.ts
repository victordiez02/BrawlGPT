import { describe, expect, it } from "vitest";
import { POSE, startOf } from "./skullPoses";

describe("skull poses", () => {
  it("every movement ends where it starts, so repeating it never jumps", () => {
    for (const [mood, { head, eyes, jaw }] of Object.entries(POSE)) {
      for (const [part, target] of Object.entries({ head, eyes, jaw })) {
        for (const [key, value] of Object.entries(target)) {
          if (Array.isArray(value)) {
            expect(value.at(-1), `${mood}.${part}.${key}`).toBe(value[0]);
          }
        }
      }
    }
  });

  it("starts each movement at the first value of its path", () => {
    expect(
      startOf({ x: [3, 5, 3], y: 2, transition: { repeat: Infinity } }),
    ).toEqual({ x: 3, y: 2 });
  });
});
