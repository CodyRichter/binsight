import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { LargePhoto } from "./LargePhoto";

test("a large photo starts as its smallest size, under the sharp one", () => {
  renderWithTheme(<LargePhoto photoUrl="/api/attachments/a1/file" onView={vi.fn()} />);
  const photos = [...screen.getByRole("button", { name: "View photo" }).children];
  expect(photos.map((photo) => photo.getAttribute("src"))).toEqual([
    "/api/attachments/a1/file?width=160",
    "/api/attachments/a1/file?width=1280",
  ]);
});
