import { screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer } from "@/lib/testing/routeTesting";
import { useDetailChange } from "./useDetailChange";
import type { Item } from "./useItems";

afterEach(() => {
  vi.unstubAllGlobals();
});

const hub = { id: "hub", name: "Hub", tags: [] as string[] } as Item;

function TagButtons() {
  const change = useDetailChange(hub);
  return (
    <>
      <button onClick={() => change({ tags: ["usb"] }, "Tagged usb")}>Tag</button>
      <button onClick={() => change({ tags: [] }, "Removed tag usb")}>Untag</button>
    </>
  );
}

test("a tag added and quickly removed is saved in that order, and Undo is for the removal", async () => {
  const sent: string[] = [];
  const answers: (() => void)[] = [];
  const fetched = (_path: string, init?: RequestInit) => {
    sent.push(String(init?.body));
    return new Promise<Response>((resolve) =>
      answers.push(() => resolve(answer(200, { ...hub, history_entry_id: "h1" }))),
    );
  };
  vi.stubGlobal("fetch", vi.fn(fetched));
  const { user } = renderWithTheme(<TagButtons />);
  await user.click(screen.getByRole("button", { name: "Tag" }));
  await user.click(screen.getByRole("button", { name: "Untag" }));
  expect(sent).toEqual(['{"tags":["usb"]}']);
  answers[0]?.();
  await waitFor(() => expect(sent).toEqual(['{"tags":["usb"]}', '{"tags":[]}']));
  answers[1]?.();
  expect(await screen.findByText("Removed tag usb")).toBeInTheDocument();
});
