import { fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { Photo } from "./Photo";

const url = "/api/attachments/a1/file";
const preview = "data:image/webp;base64,AAAA";

// jsdom's styles know only the prefixed animation, so React listens for its events by that name.
const animate = (picture: HTMLElement, moment: "Start" | "End") =>
  fireEvent(picture, new Event(`webkitAnimation${moment}`, { bubbles: true }));

function renderPhoto(photo: { url: string; preview: string | null }) {
  const { container } = renderWithTheme(<Photo photo={photo} size="tile" />);
  const pictures = () => [...container.querySelectorAll("img")];
  return {
    pictures,
    sources: () => pictures().map((picture) => picture.getAttribute("src")),
    stage: () => container.querySelector<HTMLElement>("[data-stage]")?.dataset.stage,
  };
}

test("a preview shows until the photo is read, which fades in over it", () => {
  const { pictures, sources, stage } = renderPhoto({ url, preview });
  expect(sources()).toEqual([preview, `${url}?width=640`]);
  const [blurred, sharp] = pictures();
  animate(blurred, "Start");
  fireEvent.load(sharp);
  expect(stage()).toBe("fading");
  expect(sources()).toHaveLength(2);
  animate(sharp, "End");
  expect(sources()).toEqual([`${url}?width=640`]);
});

test("a photo read before its preview would show is shown at once", () => {
  const { pictures, sources, stage } = renderPhoto({ url, preview });
  fireEvent.load(pictures()[1]);
  expect(stage()).toBe("shown");
  expect(sources()).toEqual([`${url}?width=640`]);
});

test("a photo with no preview still fades in", () => {
  const { pictures, stage } = renderPhoto({ url, preview: null });
  fireEvent.load(pictures()[0]);
  expect(stage()).toBe("fading");
});
