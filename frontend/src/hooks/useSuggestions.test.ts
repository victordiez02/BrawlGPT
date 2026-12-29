import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EMPTY_PICKS } from "@/lib/draft";
import { gameMaps } from "@/lib/maps";
import { draftResponse } from "@/test/responses";
import { useSuggestions } from "./useSuggestions";

const setup = () => {
  const { result } = renderHook(() => useSuggestions());
  return {
    result,
    request: () => result.current.request(1, gameMaps[0], EMPTY_PICKS, []),
  };
};

describe("useSuggestions", () => {
  it("keeps the suggestions with the phase they were asked for", async () => {
    vi.mocked(fetch).mockResolvedValue(draftResponse(["Shelly"]));
    const { result, request } = setup();

    await act(request);

    expect(result.current.state).toMatchObject({
      status: "ready",
      phase: 1,
      suggestions: [{ probability: 80 }],
    });
  });

  it("exposes the error of a failed request", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("", { status: 403 }));
    const { result, request } = setup();

    await act(request);

    expect(result.current.state).toMatchObject({
      status: "error",
      message: expect.stringContaining("403"),
    });
  });

  it("cancels the request on reset and ignores its reply", async () => {
    let reply!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((resolve) => (reply = resolve)),
    );
    const { result, request } = setup();

    let pending!: Promise<void>;
    act(() => {
      pending = request();
    });
    expect(result.current.state.status).toBe("loading");
    act(() => result.current.reset());
    expect(vi.mocked(fetch).mock.calls[0][1]?.signal?.aborted).toBe(true);

    await act(async () => {
      reply(draftResponse(["Shelly"]));
      await pending;
    });

    expect(result.current.state).toEqual({ status: "idle" });
  });
});
