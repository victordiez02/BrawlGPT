import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { draftResponse, sentPrompt } from "@/test/responses";
import { getSuggestions } from "./api";
import { type Brawler, findBrawler } from "./brawlers";
import { EMPTY_PICKS, placePicks } from "./draft";
import { gameMaps } from "./maps";

const brawler = (name: string): Brawler => findBrawler(name)!;
const map = gameMaps[0];
const request = () => getSuggestions(map, EMPTY_PICKS, []);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("getSuggestions", () => {
  it("sends the draft by name and in order", async () => {
    vi.mocked(fetch).mockResolvedValue(draftResponse(["Shelly"]));
    const picks = placePicks(EMPTY_PICKS, [0], [brawler("Colt")]);

    await getSuggestions(map, picks, [brawler("Spike")]);

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toMatch(/\/draft$/);
    expect(JSON.parse(String(init?.body))).toEqual({
      selected_map: map.name,
      banned_brawlers: ["Spike"],
      picks: ["Colt"],
    });
  });

  it("returns the suggestions with their brawlers and the prompt", async () => {
    vi.mocked(fetch).mockResolvedValue(draftResponse(["Shelly", "Colt"]));

    await expect(request()).resolves.toEqual({
      prompt: sentPrompt,
      suggestions: [
        {
          brawlers: [brawler("Shelly"), brawler("Colt")],
          probability: 80,
          en: "Why Shelly + Colt",
          es: "Por qué Shelly + Colt",
        },
      ],
    });
  });

  it("retries while the server is starting", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(draftResponse(["Shelly"]));

    const result = request();
    await vi.runAllTimersAsync();

    await expect(result).resolves.toMatchObject({ suggestions: { length: 1 } });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("gives up after three network failures", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("offline"));

    const result = expect(request()).rejects.toThrow("offline");
    await vi.runAllTimersAsync();

    await result;
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it.each([403, 502])(
    "does not repeat a request answered with %i",
    async (status) => {
      vi.mocked(fetch).mockResolvedValue(new Response("detail", { status }));

      await expect(request()).rejects.toThrow(`API error ${status}: detail`);
      expect(fetch).toHaveBeenCalledTimes(1);
    },
  );
});
