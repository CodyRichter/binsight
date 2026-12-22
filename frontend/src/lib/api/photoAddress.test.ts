import { expect, test } from "vitest";
import { photoAddress } from "./photoAddress";

test("a stored photo is asked for at the width it is shown", () => {
  expect(photoAddress("/api/attachments/a1/file", "row")).toBe(
    "/api/attachments/a1/file?width=160",
  );
});

test("a photo still being stored shows from the device's copy", () => {
  expect(photoAddress("blob:http://localhost/a1", "tile")).toBe("blob:http://localhost/a1");
});
