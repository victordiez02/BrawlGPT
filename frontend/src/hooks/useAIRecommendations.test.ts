import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { gptResponse, suggestion } from "@/test/responses";
import { gameMaps } from "@/lib/maps";
import { useAIRecommendations } from "./useAIRecommendations";

const params = {
  phase: 1,
  map: gameMaps[0],
  bannedBrawlers: [],
  firstPick: "blue" as const,
  selectedBrawlers: Array(6).fill(null),
};

describe("useAIRecommendations", () => {
  it("keeps the suggestions with the phase they were asked for", async () => {
    vi.mocked(fetch).mockResolvedValue(gptResponse(suggestion("Shelly")));
    const { result } = renderHook(() => useAIRecommendations());

    await act(() => result.current.request(params));

    expect(result.current.recommendations).toHaveLength(1);
    expect(result.current.phase).toBe(1);
    expect(result.current.isLoading).toBe(false);
  });

  it("exposes the error of a failed request", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("", { status: 403 }));
    const { result } = renderHook(() => useAIRecommendations());

    await act(async () => {
      await expect(result.current.request(params)).rejects.toThrow("403");
    });

    expect(result.current.error?.message).toContain("403");
    expect(result.current.isLoading).toBe(false);
  });

  it("ignores a reply that arrives after a reset", async () => {
    let reply!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((resolve) => (reply = resolve)),
    );
    const { result } = renderHook(() => useAIRecommendations());

    let pending!: Promise<unknown>;
    act(() => {
      pending = result.current.request(params);
    });
    act(() => result.current.reset());
    expect(result.current.isLoading).toBe(false);

    await act(async () => {
      reply(gptResponse(suggestion("Shelly")));
      await pending;
    });

    expect(result.current.recommendations).toBeNull();
  });
});
