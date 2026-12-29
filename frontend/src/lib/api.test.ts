import { beforeEach, describe, expect, it, vi } from "vitest";
import { gptResponse, suggestion } from "@/test/responses";
import { getAIRecommendation } from "./api";
import { brawlers } from "./brawlers";
import { gameMaps } from "./maps";

const id = (name: string) => brawlers.find((b) => b.name === name)!.id;
const map = gameMaps[0];

const request = () =>
  getAIRecommendation(1, map, [], "blue", Array(6).fill(null));

beforeEach(() => {
  vi.stubEnv("VITE_BRAWLGPT_API_KEY", "key");
});

describe("getAIRecommendation", () => {
  it("sends names, with the picks in chronological order", async () => {
    vi.mocked(fetch).mockResolvedValue(gptResponse(suggestion("Shelly")));
    // Primer pick rojo: slot 3, después 0 y 1.
    const slots = [id("Colt"), id("Bull"), null, id("Shelly"), null, null];

    await getAIRecommendation(3, map, [id("Spike")], "red", slots);

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toMatch(/\/draft$/);
    expect(init?.headers).toMatchObject({ "x-api-key": "key" });
    expect(JSON.parse(String(init?.body))).toEqual({
      phase: 3,
      selected_map: map.name,
      banned_brawlers: ["Spike"],
      team: "red",
      picks: ["Shelly", "Colt", "Bull"],
    });
  });

  it("requires a map", async () => {
    await expect(getAIRecommendation(1, null, [], "blue", [])).rejects.toThrow(
      "No map selected",
    );
  });

  it("retries after a server error", async () => {
    vi.useFakeTimers();
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response("", { status: 502 }))
      .mockResolvedValueOnce(gptResponse(suggestion("Shelly")));

    const result = request();
    await vi.runAllTimersAsync();

    await expect(result).resolves.toHaveProperty("gpt_response");
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("gives up after three network failures", async () => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockRejectedValue(new Error("offline"));

    const result = expect(request()).rejects.toThrow("offline");
    await vi.runAllTimersAsync();

    await result;
    expect(fetch).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });

  it("does not retry a client error and reports its detail", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response("Forbidden", { status: 403 }),
    );

    await expect(request()).rejects.toThrow("API error 403: Forbidden");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
