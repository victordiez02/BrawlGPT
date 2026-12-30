import { describe, expect, it } from "vitest";
import { parsePrompt } from "./promptText";

describe("parsePrompt", () => {
  it("splits headings, paragraphs and lists, joining wrapped lines", () => {
    const text = [
      "You are an assistant.",
      "",
      "INPUT (YAML)",
      "- `map`: the map",
      "  and its notes.",
      "    - nested",
      "RULES, by priority",
      "1. First.",
      "",
      "Use only",
      "this input.",
    ].join("\n");

    expect(parsePrompt(text)).toEqual([
      { kind: "paragraph", text: "You are an assistant." },
      { kind: "heading", text: "INPUT (YAML)" },
      {
        kind: "list",
        items: [
          { marker: "-", depth: 0, text: "`map`: the map and its notes." },
          { marker: "-", depth: 2, text: "nested" },
        ],
      },
      { kind: "heading", text: "RULES, by priority" },
      { kind: "list", items: [{ marker: "1.", depth: 0, text: "First." }] },
      { kind: "paragraph", text: "Use only this input." },
    ]);
  });
});
