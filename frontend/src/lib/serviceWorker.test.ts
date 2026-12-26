import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const source = readFileSync("public/service-worker.js", "utf8");
const app = new Response("the app");
const unreachable = new Response("the unreachable page");

type Listener = (event: object) => void;
const listeners = new Map<string, Listener>();
const addAll = vi.fn((files: object[]) => Promise.resolve(files));

/** What the service worker answers a request with; undefined leaves it to the browser. */
function answerTo(path: string, mode = "navigate"): Promise<Response> | undefined {
  let answer: Promise<Response> | undefined;
  listeners.get("fetch")?.({
    request: { url: `https://binsight.example.com${path}`, mode },
    respondWith: (given: Promise<Response>) => (answer = given),
    waitUntil: () => undefined,
  });
  return answer;
}

beforeEach(() => {
  vi.stubGlobal("caches", {
    open: () => Promise.resolve({ addAll }),
    match: () => Promise.resolve(unreachable),
  });
  vi.stubGlobal(
    "Request",
    class {
      constructor(readonly url: string) {}
    },
  );
  const scope = {
    addEventListener: (name: string, listener: Listener) => listeners.set(name, listener),
  };
  new Function("self", source)(scope);
});

afterEach(() => {
  addAll.mockClear();
  vi.unstubAllGlobals();
});

test("a page Binsight answers is passed on, and only the unreachable page is kept", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(app));
  expect(await answerTo("/items/1")).toBe(app);
  await vi.waitFor(() =>
    expect(addAll).toHaveBeenCalledExactlyOnceWith([
      { url: "/unreachable.html" },
      { url: "/unreachable.js" },
    ]),
  );
});

test.each([
  ["the network fails", () => Promise.reject(new TypeError("Failed to fetch"))],
  ["a proxy says Binsight is down", () => Promise.resolve(new Response("", { status: 502 }))],
])("the unreachable page shows when %s", async (_, fetched) => {
  vi.stubGlobal("fetch", vi.fn(fetched));
  expect(await answerTo("/l/K7Q-4MZ")).toBe(unreachable);
});

test("the unreachable page shows when no answer comes in five seconds", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  const answer = answerTo("/");
  await vi.advanceTimersByTimeAsync(5000);
  expect(await answer).toBe(unreachable);
});

test("downloads, and what a page asks for itself, are left to the browser", () => {
  expect(answerTo("/api/export")).toBeUndefined();
  expect(answerTo("/api/items", "cors")).toBeUndefined();
  expect(answerTo("/assets/index.js", "no-cors")).toBeUndefined();
});
