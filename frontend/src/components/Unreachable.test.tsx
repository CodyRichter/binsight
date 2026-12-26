import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { Unreachable } from "./Unreachable";

const refused = () => Promise.reject(new TypeError("Failed to fetch"));
const fetched = vi.fn<() => Promise<Response>>();

function secondsPassed(): number {
  const wait = screen.getByRole("img", { name: "Tries again every 5 seconds" });
  return wait.querySelectorAll("[data-passed]").length;
}

async function wait(milliseconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds));
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fetched.mockReset().mockImplementation(refused);
  vi.stubGlobal("fetch", fetched);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("a dot fills each second, Binsight is asked at the fifth, and the count starts over", async () => {
  const onRetry = vi.fn();
  renderWithTheme(<Unreachable onRetry={onRetry} />);
  expect(secondsPassed()).toBe(0);
  await wait(3100);
  expect(secondsPassed()).toBe(3);
  expect(fetched).not.toHaveBeenCalled();
  await wait(2000);
  expect(secondsPassed()).toBe(5);
  expect(fetched).toHaveBeenCalledOnce();
  await wait(900);
  expect(secondsPassed()).toBe(0);
  expect(onRetry).not.toHaveBeenCalled();
});

test("Try again asks at once, and the page is read again only when Binsight answers", async () => {
  const onRetry = vi.fn();
  const { user } = renderWithTheme(<Unreachable onRetry={onRetry} />);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(fetched).toHaveBeenCalledOnce();
  await wait(1000);
  expect(onRetry).not.toHaveBeenCalled();

  fetched.mockImplementation(() => Promise.resolve(new Response("{}")));
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await vi.waitFor(() => expect(onRetry).toHaveBeenCalledOnce());
});

test("coming back to the screen asks at once", async () => {
  renderWithTheme(<Unreachable />);
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  await wait(0);
  expect(fetched).toHaveBeenCalledOnce();
});
