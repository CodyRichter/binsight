import { afterEach, expect, test, vi } from "vitest";
import "./service-worker.js";

const app = new Response("the app");

/** What the service worker answers a request with; undefined leaves it to the browser. */
function answerTo(path: string, mode = "navigate"): Promise<Response> | undefined {
  let answer: Promise<Response> | undefined;
  const asked = Object.assign(new Event("fetch"), {
    request: { url: `https://binsight.example.com${path}`, mode },
    respondWith: (given: Promise<Response>) => (answer = given),
  });
  self.dispatchEvent(asked);
  return answer;
}

async function expectUnreachablePage(answer?: Response) {
  expect(answer?.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
  expect(await answer?.text()).toContain("<h1>Can't reach Binsight</h1>");
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a page Binsight answers is passed on", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(app));
  expect(await answerTo("/items/1")).toBe(app);
});

test.each([
  ["the network fails", () => Promise.reject(new TypeError("Failed to fetch"))],
  ["a proxy says Binsight is down", () => Promise.resolve(new Response("", { status: 502 }))],
])("the unreachable page shows when %s, with nothing stored", async (_, fetched) => {
  vi.stubGlobal("fetch", vi.fn(fetched));
  await expectUnreachablePage(await answerTo("/l/K7Q-4MZ"));
});

test("the unreachable page shows when no answer comes in five seconds", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  const answer = answerTo("/");
  await vi.advanceTimersByTimeAsync(5000);
  await expectUnreachablePage(await answer);
});

test("the unreachable page's script is answered without asking Binsight", async () => {
  const answer = await answerTo("/unreachable.js", "no-cors");
  expect(answer?.headers.get("Content-Type")).toBe("text/javascript; charset=utf-8");
  expect(await answer?.text()).toContain("/api/health");
});

test("downloads, and what a page asks for itself, are left to the browser", () => {
  expect(answerTo("/api/export")).toBeUndefined();
  expect(answerTo("/api/items", "cors")).toBeUndefined();
  expect(answerTo("/assets/index.js", "no-cors")).toBeUndefined();
});
