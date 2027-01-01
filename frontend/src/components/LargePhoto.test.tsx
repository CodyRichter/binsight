import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { LargePhoto } from "./LargePhoto";

const photoAt = (id: string) => ({
  url: `/api/attachments/${id}/file`,
  preview: "data:image/webp;base64,AAAA",
});

const photosIn = (container: HTMLElement) => [...container.querySelectorAll("img")];

function readAs(photo: HTMLImageElement, width: number, height: number) {
  Object.defineProperties(photo, {
    naturalWidth: { value: width },
    naturalHeight: { value: height },
  });
  fireEvent.load(photo);
}

const shapeOf = (container: HTMLElement) =>
  container
    .querySelector<HTMLElement>("[style*='--photo-shape']")
    ?.style.getPropertyValue("--photo-shape");

test("a photo takes its preview's shape, its own once read, and that at once the next time", () => {
  const drill = <LargePhoto photo={photoAt("wide")} name="Drill" />;
  const { container, unmount } = renderWithTheme(drill);
  const [preview, sharp] = photosIn(container);
  readAs(preview, 13, 7);
  expect(Number(shapeOf(container))).toBeCloseTo(13 / 7);
  readAs(sharp, 160, 80);
  expect(shapeOf(container)).toBe("2");
  unmount();
  expect(shapeOf(renderWithTheme(drill).container)).toBe("2");
});

test("a very tall photo keeps to a 3:4 frame", () => {
  const { container } = renderWithTheme(<LargePhoto photo={photoAt("tall")} name="Screwdriver" />);
  readAs(photosIn(container)[0], 100, 600);
  expect(shapeOf(container)).toBe("0.75");
});

test("someone who may not change a photo can still open and download it", async () => {
  const { user } = renderWithTheme(<LargePhoto photo={photoAt("a1")} name="Drill" />);
  await user.click(screen.getByRole("button", { name: "Photo options" }));
  const items = await screen.findAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toEqual(["Open full size", "Download photo"]);
  expect(items[1]).toHaveAttribute("download", "Drill.jpg");
});

test("a photo is replaced with the one picked", async () => {
  const onReplace = vi.fn();
  const { user } = renderWithTheme(
    <LargePhoto photo={photoAt("a1")} name="Drill" actions={{ onReplace }} />,
  );
  const better = new File(["photo"], "better.jpg", { type: "image/jpeg" });
  await user.upload(screen.getByLabelText("New photo"), better);
  expect(onReplace).toHaveBeenCalledWith(better);
});

test("the menu stays open when what may be done to the photo arrives", async () => {
  const photo = photoAt("a1");
  const { user, rerender } = renderWithTheme(<LargePhoto photo={photo} name="Drill" />);
  await user.click(screen.getByRole("button", { name: "Photo options" }));
  await screen.findByRole("menuitem", { name: "Open full size" });
  rerender(<LargePhoto photo={photo} name="Drill" actions={{ onReplace: vi.fn() }} />);
  expect(screen.getByRole("menuitem", { name: "Replace photo" })).toBeInTheDocument();
});
