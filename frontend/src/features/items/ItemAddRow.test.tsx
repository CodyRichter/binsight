import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { ItemAddRow } from "./ItemAddRow";
import { useLocationItems } from "./useItems";

const cables = { id: "B2R-W9T", name: "Cables", path: [] };
const photo = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  URL.createObjectURL = () => "blob:photo";
  URL.revokeObjectURL = () => undefined;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** A backend that keeps one item, and holds each photo until it is told to answer. */
function stubBackend() {
  let kept: { id: string; name: string | null; path: []; photo: null } | undefined;
  const uploads: ((answered: Response) => void)[] = [];
  const fetched = vi.fn((_path: string, init?: RequestInit) => {
    if (init?.method === "POST") {
      return new Promise<Response>((resolve) => uploads.push(resolve));
    }
    if (init?.method === "PATCH" && kept) {
      kept = { ...kept, ...(JSON.parse(String(init.body)) as { name: string }) };
      return Promise.resolve(answer({ ...kept, history_entry_id: "named" }));
    }
    return Promise.resolve(answer({ items: kept ? [kept] : [], next_cursor: null }));
  });
  vi.stubGlobal("fetch", fetched);
  return {
    fetched,
    accept: () => {
      kept = { id: "lamp", name: null, path: [], photo: null };
      uploads.shift()?.(answer({ ...kept, history_entry_id: "added" }, 201));
    },
    refuse: () =>
      uploads.shift()?.(
        answer({ error: { code: "unsupported_photo", message: "Not a photo", details: {} } }, 422),
      ),
  };
}

function Names() {
  const { data = [] } = useLocationItems(cables.id, false);
  return data.map((item) => <p key={item.id}>{`Kept ${item.name ?? "Unnamed"}`}</p>);
}

async function takePhoto() {
  const backend = stubBackend();
  const { user, container } = renderWithTheme(
    <>
      <ItemAddRow home={cables} onSettled={vi.fn()} />
      <Names />
    </>,
  );
  await waitFor(() => expect(backend.fetched).toHaveBeenCalled());
  await user.upload(container.querySelector('input[type="file"]') as HTMLInputElement, photo);
  return { ...backend, user };
}

const renames = (fetched: ReturnType<typeof stubBackend>["fetched"]) =>
  fetched.mock.calls.filter(([, init]) => init?.method === "PATCH").map(([path]) => path);

test("a photo's item asks for its name, which makes it one named item", async () => {
  const { user, accept, fetched } = await takePhoto();
  const field = await screen.findByRole("textbox", { name: "Name this item" });
  expect(await screen.findByText("Kept Unnamed")).toBeVisible();
  accept();
  expect(await screen.findByText("Added a photo to Cables")).toBeVisible();
  await user.type(field, "Floor lamp{Enter}");
  expect(await screen.findByText("Kept Floor lamp")).toBeVisible();
  expect(await screen.findByText("Named Floor lamp")).toBeVisible();
  expect(renames(fetched)).toEqual(["/api/items/lamp"]);
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveValue("");
});

test("a name given while the photo is still on its way is saved once it arrives", async () => {
  const { user, accept, fetched } = await takePhoto();
  await user.type(await screen.findByRole("textbox", { name: "Name this item" }), "Lamp{Enter}");
  expect(await screen.findByText("Kept Lamp")).toBeVisible();
  expect(renames(fetched)).toEqual([]);
  accept();
  expect(await screen.findByText("Named Lamp")).toBeVisible();
  expect(renames(fetched)).toEqual(["/api/items/lamp"]);
});

test("a refused photo stops asking for a name, until Retry brings it back", async () => {
  const { user, refuse } = await takePhoto();
  await screen.findByRole("textbox", { name: "Name this item" });
  refuse();
  expect(await screen.findByRole("textbox", { name: "Add an item" })).toBeVisible();
  await user.click(await screen.findByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("textbox", { name: "Name this item" })).toBeVisible();
});

test("a skipped photo stays without a name", async () => {
  const { user, accept, fetched } = await takePhoto();
  await user.click(await screen.findByRole("button", { name: "Skip" }));
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveFocus();
  accept();
  expect(await screen.findByText("Added a photo to Cables")).toBeVisible();
  expect(await screen.findByText("Kept Unnamed")).toBeVisible();
  expect(renames(fetched)).toEqual([]);
});
