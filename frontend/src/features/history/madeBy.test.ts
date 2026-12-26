import { expect, test } from "vitest";
import { madeBy } from "./madeBy";

test("a change says who made it, as You when it was this account", () => {
  expect(madeBy({ actor: "mcp", username: null, name: null }, "sam")).toBe("Claude");
  expect(madeBy({ actor: "mcp", username: "sam", name: "Sam" }, "sam")).toBe("Claude for you");
  expect(madeBy({ actor: "mcp", username: "alex", name: "Alex" }, "sam")).toBe("Claude for Alex");
  expect(madeBy({ actor: "app", username: "sam", name: "Sam" }, "sam")).toBe("You");
  expect(madeBy({ actor: "app", username: "alex", name: null }, "sam")).toBe("alex");
  expect(madeBy({ actor: "app", username: "alex", name: "Alex Kim" }, "sam")).toBe("Alex Kim");
  expect(madeBy({ actor: "app", username: null, name: null }, "sam")).toBe("Someone");
});
