import { describe, expect, it } from "vitest";
// Meta activo del backend (`META_VERSION` por defecto).
import meta from "../../../backend/data/meta/mar2025/meta.json";
import { brawlers } from "./brawlers";
import { allGameMaps, gameMaps, gameModes, isMapUnlocked } from "./maps";

const unique = (values: unknown[]) => new Set(values).size === values.length;

describe("frontend data", () => {
  it("has no duplicated ids or names", () => {
    expect(unique(brawlers.map((b) => b.id))).toBe(true);
    expect(unique(brawlers.map((b) => b.name))).toBe(true);
    expect(unique(allGameMaps.map((m) => m.id))).toBe(true);
    expect(unique(allGameMaps.map((m) => m.name))).toBe(true);
  });

  it("defines the game mode of every map", () => {
    const modes = gameModes.map((mode) => mode.name);

    expect(allGameMaps.filter((m) => !modes.includes(m.mode))).toEqual([]);
  });
});

describe("contract with the backend meta", () => {
  it("names every brawler the same way", () => {
    expect(brawlers.map((b) => b.name).sort()).toEqual(
      meta.brawlers.map((b) => b.name).sort(),
    );
  });

  it("unlocks exactly the maps that have data", () => {
    expect(
      gameMaps
        .filter(isMapUnlocked)
        .map((m) => m.name)
        .sort(),
    ).toEqual(meta.maps.map((m) => m.name).sort());
  });
});
