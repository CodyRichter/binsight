import { afterEach, expect, test, vi } from "vitest";
import { page } from "./lazyPage";

const failed = new TypeError("Failed to fetch dynamically imported module");
const { lazy } = page("/scan", () => Promise.reject(failed));

afterEach(() => {
  vi.unstubAllGlobals();
});

test("page code that fails to load with no answer from Binsight counts as unreachable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  await expect(lazy()).rejects.toMatchObject({ isNetworkError: true });
});

test("page code that is gone while Binsight answers keeps its own error", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
  await expect(lazy()).rejects.toBe(failed);
});
