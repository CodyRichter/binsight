import { screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer } from "@/lib/testing/routeTesting";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { useChangeLocation } from "./useLocationChanges";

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
