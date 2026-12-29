/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { brawlers } from "./brawlers";
import { allGameMaps, gameMaps } from "./maps";

// Meta activo del backend (`META_VERSION` por defecto).
const readMeta = (file: string) =>
  parse(readFileSync(`../backend/data/meta/mar2025/${file}`, "utf8"));

const names = (items: { name: string }[]) => items.map((i) => i.name).sort();

const unique = (values: unknown[]) => new Set(values).size === values.length;

describe("frontend data", () => {
  it("has no duplicated names", () => {
    expect(unique(names(brawlers))).toBe(true);
    expect(unique(names(allGameMaps))).toBe(true);
  });
});

describe("contract with the backend meta", () => {
  it("names every brawler the same way", () => {
    expect(names(brawlers)).toEqual(names(readMeta("brawlers.yaml").brawlers));
  });

  it("unlocks exactly the maps that have data", () => {
    expect(names(gameMaps.filter((map) => map.status === "ready"))).toEqual(
      names(readMeta("maps.yaml")),
    );
  });
});
