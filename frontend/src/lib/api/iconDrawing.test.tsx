import { createReactComponent } from "@tabler/icons-react";
import { render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { fetchIconDrawing } from "./iconDrawing";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("a fetched icon draws without React asking for keys", async () => {
  const shapes = [
    ["path", { d: "M2 18a3 3 0 1 0 6 0" }],
    ["path", { d: "M12 19v-4l-3 -3" }],
  ];
  const response = new Response(JSON.stringify(shapes), {
    headers: { "Content-Type": "application/json" },
  });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
  const complaint = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const Bike = createReactComponent("outline", "bike", "Bike", await fetchIconDrawing("bike"));

  const { container } = render(<Bike />);

  expect(container.querySelectorAll("path")).toHaveLength(2);
  expect(complaint).not.toHaveBeenCalled();
});
