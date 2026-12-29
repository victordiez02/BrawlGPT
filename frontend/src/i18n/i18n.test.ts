import { describe, expect, it } from "vitest";
import { en } from "./en";
import { es } from "./es";

const sources = import.meta.glob<string>(
  ["../**/*.{ts,tsx}", "!../**/*.test.{ts,tsx}"],
  { query: "?raw", import: "default", eager: true },
);

const placeholders = (text: string) => text.match(/{{\w+}}/g)?.sort() ?? [];

describe("translations", () => {
  it("has the same keys in English and Spanish", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("uses the same placeholders in both languages", () => {
    const spanish: Record<string, string> = es;
    const different = Object.entries(en).filter(
      ([key, text]) =>
        String(placeholders(text)) !== String(placeholders(spanish[key] ?? "")),
    );

    expect(different.map(([key]) => key)).toEqual([]);
  });

  it("defines every key used in the source code", () => {
    const used = Object.values(sources).flatMap((code) =>
      [...code.matchAll(/(?:\bt\(\s*|i18nKey=)"(\w+)"/g)].map((m) => m[1]),
    );
    const missing = [...new Set(used)].filter((key) => !(key in en));

    expect(used.length).toBeGreaterThan(50);
    expect(missing).toEqual([]);
  });
});
