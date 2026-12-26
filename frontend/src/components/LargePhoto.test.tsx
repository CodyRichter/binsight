import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { LargePhoto } from "./LargePhoto";

const photosIn = (container: HTMLElement) => [...container.querySelectorAll("img")];

function readAs(photo: HTMLImageElement, width: number, height: number) {
  Object.defineProperties(photo, {
    naturalWidth: { value: width },
    naturalHeight: { value: height },
  });
  fireEvent.load(photo);
}

const shapeOf = (container: HTMLElement) =>
  photosIn(container)[0].parentElement?.style.getPropertyValue("--photo-shape");

test("a large photo starts as its smallest size, under the sharp one", () => {
  const { container } = renderWithTheme(
    <LargePhoto photoUrl="/api/attachments/a1/file" name="Drill" />,
  );
  expect(photosIn(container).map((photo) => photo.getAttribute("src"))).toEqual([
    "/api/attachments/a1/file?width=160",
    "/api/attachments/a1/file?width=1280",
  ]);
});

test("a photo takes its own shape once read, and at once the next time", () => {
  const drill = <LargePhoto photoUrl="/api/attachments/wide/file" name="Drill" />;
  const { container, unmount } = renderWithTheme(drill);
  readAs(photosIn(container)[0], 160, 80);
  expect(shapeOf(container)).toBe("2");
  unmount();
  expect(shapeOf(renderWithTheme(drill).container)).toBe("2");
});

test("a very tall photo keeps to a 3:4 frame", () => {
  const { container } = renderWithTheme(
    <LargePhoto photoUrl="/api/attachments/tall/file" name="Screwdriver" />,
  );
  readAs(photosIn(container)[0], 100, 600);
  expect(shapeOf(container)).toBe("0.75");
});

test("someone who may not change a photo can still open and download it", async () => {
  const { user } = renderWithTheme(<LargePhoto photoUrl="/api/attachments/a1/file" name="Drill" />);
  await user.click(screen.getByRole("button", { name: "Photo options" }));
  const items = await screen.findAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toEqual(["Open full size", "Download photo"]);
  expect(items[1]).toHaveAttribute("download", "Drill.jpg");
});

test("a photo is replaced with the one picked", async () => {
  const onReplace = vi.fn();
  const { user } = renderWithTheme(
    <LargePhoto photoUrl="/api/attachments/a1/file" name="Drill" actions={{ onReplace }} />,
  );
  const better = new File(["photo"], "better.jpg", { type: "image/jpeg" });
  await user.upload(screen.getByLabelText("New photo"), better);
  expect(onReplace).toHaveBeenCalledWith(better);
});
