import { Button } from "@mantine/core";
import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { FilePicker } from "./FilePicker";

test("the same file can be picked twice", async () => {
  const onPick = vi.fn();
  const { user } = renderWithTheme(
    <FilePicker label="Photo" accept="image/*" onPick={onPick}>
      {(choose) => <Button onClick={choose}>Add photo</Button>}
    </FilePicker>,
  );
  const photo = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
  const input = screen.getByLabelText<HTMLInputElement>("Photo");
  await user.upload(input, photo);
  expect(input.files).toHaveLength(0);
  await user.upload(input, photo);
  expect(onPick.mock.calls).toEqual([[photo], [photo]]);
});
