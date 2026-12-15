import { afterEach, describe, expect, it, vi } from "vitest";
import { submitPayment } from "../mobile/src/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mobile payment network interruption", () => {
  it("does not produce a success result when the request is aborted in flight", async () => {
    const fetchMock = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => {
              const error = new Error("Network connection interrupted");
              error.name = "AbortError";
              reject(error);
            },
            { once: true }
          );
        })
    );

    vi.stubGlobal("fetch", fetchMock);

    const controller = new AbortController();

    const request = submitPayment(
      {
        pupilId: 1,
        feeScheduleId: 1,
        amount: 10000,
        method: "cash",
        requestId: "network-drop-test-001",
      },
      controller.signal
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);

    controller.abort();

    await expect(request).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});
