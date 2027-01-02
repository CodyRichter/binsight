import { notifications } from "@mantine/notifications";
import { act, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { answer, signedIn } from "@/lib/testing/routeTesting";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { LabelPrinterSettings } from "./LabelPrinterSettings";

afterEach(() => {
  act(() => notifications.clean());
  vi.unstubAllGlobals();
});

const address = "http://192.168.1.20:8000";
const bin = sampleLocation({ id: "WQA-G5P", name: "Cables", type: "bin" });
const notFound = {
  error: { code: "labelqueue_not_found", message: `labelqueue did not answer at ${address}.` },
};

/** A backend with this print address saved, where labelqueue answers or does not. */
function stubBackend(saved: string | null, connected = true) {
  let printAddress = saved;
  const fetchMock = vi.fn((path: string, init?: RequestInit) => {
    if (path === "/api/auth/status") return Promise.resolve(answer(200, signedIn));
    if (path === "/api/locations") return Promise.resolve(answer(200, { locations: [bin] }));
    if (path === "/api/labels/printer") return Promise.resolve(answer(200, { connected }));
    if (init?.method === "POST") return Promise.resolve(answer(200, { code: bin.id }));
    if (init?.method === "PATCH") {
      const sent = JSON.parse(String(init.body)) as { print_address: string | null };
      if (sent.print_address && !connected) return Promise.resolve(answer(422, notFound));
      printAddress = sent.print_address;
    }
    return Promise.resolve(answer(200, { print_address: printAddress }));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function connectAt(user: ReturnType<typeof renderWithTheme>["user"], typed: string) {
  await user.click(await screen.findByRole("button", { name: "Set up" }));
  await user.type(screen.getByRole("textbox", { name: "labelqueue address" }), typed);
  await user.click(screen.getByRole("button", { name: "Connect" }));
}

test("with no label printer, Settings says so and links to labelqueue", async () => {
  stubBackend(null);
  renderWithTheme(<LabelPrinterSettings />);
  expect(await screen.findByText("Not set up")).toBeVisible();
  expect(screen.getByRole("link", { name: "Get labelqueue" })).toHaveAttribute(
    "href",
    "https://github.com/CodyRichter/labelqueue",
  );
  expect(screen.queryByRole("button", { name: "Print a test label" })).toBeNull();
});

test("connecting shows the label printer as connected at its address", async () => {
  stubBackend(null);
  const { user } = renderWithTheme(<LabelPrinterSettings />);
  await connectAt(user, address);
  expect(await screen.findByText("Connected")).toBeVisible();
  expect(screen.getByText(address)).toBeVisible();
  expect(screen.queryByRole("textbox")).toBeNull();
});

test("an address where labelqueue does not answer keeps the form open and says why", async () => {
  stubBackend(null, false);
  const { user } = renderWithTheme(<LabelPrinterSettings />);
  await connectAt(user, address);
  expect(await screen.findByText(notFound.error.message)).toBeVisible();
  expect(screen.getByRole("textbox", { name: "labelqueue address" })).toHaveValue(address);
  expect(screen.getByText("Not set up")).toBeVisible();
});

test("a label printer that stopped answering says so", async () => {
  stubBackend(address, false);
  renderWithTheme(<LabelPrinterSettings />);
  expect(await screen.findByText("Can't reach labelqueue")).toBeVisible();
});

test("a test label prints a bin's label", async () => {
  const fetchMock = stubBackend(address);
  const { user } = renderWithTheme(<LabelPrinterSettings />);
  await user.click(await screen.findByRole("button", { name: "Print a test label" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Printed WQA-G5P");
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/labels/WQA-G5P/print",
    expect.objectContaining({ method: "POST" }),
  );
});

test("Remove takes the label printer away, and Undo connects it again", async () => {
  stubBackend(address);
  const { user } = renderWithTheme(<LabelPrinterSettings />);
  await user.click(await screen.findByRole("button", { name: "Remove" }));
  expect(await screen.findByText("Not set up")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(await screen.findByText(address)).toBeVisible();
});
