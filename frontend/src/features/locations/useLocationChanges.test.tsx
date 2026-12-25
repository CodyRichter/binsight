import { screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer } from "@/lib/testing/routeTesting";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { useChangeLocation, useReorderLocation } from "./useLocationChanges";
import { useLocationTree } from "./useLocations";

afterEach(() => {
  vi.unstubAllGlobals();
});

const bin = sampleLocation({ id: "K7Q-4MZ", type: "bin" });

function ChangeIcon() {
  const change = useChangeLocation(bin);
  return <button onClick={() => change({ icon: "fridge" })}>Fridge</button>;
}

function PageToLeave() {
  const [left, setLeft] = useState(false);
  return (
    <>
      {!left && <ChangeIcon />}
      <button onClick={() => setLeft(true)}>Leave</button>
    </>
  );
}

async function changeThenLeave(answered: Response) {
  let send: (response: Response) => void = () => undefined;
  const slow = new Promise<Response>((resolve) => (send = resolve));
  vi.stubGlobal(
    "fetch",
    vi.fn(() => slow),
  );
  const { user } = renderWithTheme(<PageToLeave />);
  await user.click(screen.getByRole("button", { name: "Fridge" }));
  await user.click(screen.getByRole("button", { name: "Leave" }));
  send(answered);
}

test("a change saved after its page was left still offers Undo", async () => {
  await changeThenLeave(answer(200, { ...bin, history_entry_id: "h1" }));
  expect(await screen.findByText("Icon changed")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
});

test("a change refused after its page was left still says so", async () => {
  const refusal = { error: { code: "not_found", message: "No such location.", details: {} } };
  await changeThenLeave(answer(404, refusal));
  expect(await screen.findByText("No such location.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
});

const cables = sampleLocation({ id: "cables" });
const tools = sampleLocation({ id: "tools" });

function TwoSites() {
  const reorder = useReorderLocation();
  const names = useLocationTree().data?.map(({ name }) => name);
  return (
    <>
      <p>{names?.join(", ")}</p>
      <button onClick={() => reorder(tools, 1)}>Down</button>
      <button onClick={() => reorder(tools, 0)}>Up</button>
    </>
  );
}

test("two quick moves are saved one after the other, and the last one stays shown", async () => {
  const asked: string[] = [];
  const answers: (() => void)[] = [];
  const fetched = (path: string, init?: RequestInit) => {
    asked.push(init?.method === "POST" ? String(init.body) : path);
    if (init?.method !== "POST")
      return Promise.resolve(answer(200, { locations: [tools, cables] }));
    return new Promise<Response>((resolve) =>
      answers.push(() => resolve(answer(200, { ...tools, history_entry_id: "h1" }))),
    );
  };
  vi.stubGlobal("fetch", vi.fn(fetched));
  const { user } = renderWithTheme(<TwoSites />);
  await screen.findByText("tools, cables");
  await user.click(screen.getByRole("button", { name: "Down" }));
  await screen.findByText("cables, tools");
  await user.click(screen.getByRole("button", { name: "Up" }));
  await screen.findByText("tools, cables");
  expect(asked).toEqual(["/api/locations", '{"position":1}']);
  answers[0]?.();
  await waitFor(() => expect(answers).toHaveLength(2));
  answers[1]?.();
  await waitFor(() =>
    expect(asked).toEqual(["/api/locations", '{"position":1}', '{"position":0}', "/api/locations"]),
  );
});
