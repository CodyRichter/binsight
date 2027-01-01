import { Button, TextInput } from "@mantine/core";
import { createEvent, fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { Question } from "./Question";

function MoveButton() {
  const [asking, setAsking] = useState(false);
  return (
    <Question
      target={<Button onClick={() => setAsking(true)}>Move</Button>}
      title="Move to"
      opened={asking}
      onClose={() => setAsking(false)}
    >
      <TextInput label="Place" />
    </Question>
  );
}

test("the button says whether its question is open, and closes it again", async () => {
  const { user } = renderWithTheme(<MoveButton />);
  const button = screen.getByRole("button", { name: "Move" });
  expect(button).toHaveAttribute("aria-haspopup", "dialog");
  expect(button).toHaveAttribute("aria-expanded", "false");
  await user.click(button);
  expect(await screen.findByRole("dialog", { name: "Move to" })).toBeVisible();
  expect(button).toHaveAttribute("aria-expanded", "true");
  await user.click(button);
  expect(button).toHaveAttribute("aria-expanded", "false");
});

test("Enter in a question with nothing to send does not load the page again", async () => {
  const { user } = renderWithTheme(<MoveButton />);
  await user.click(screen.getByRole("button", { name: "Move" }));
  const form = (await screen.findByRole("textbox", { name: "Place" })).closest("form");
  if (!form) throw new Error("The question has no form");
  const submit = createEvent.submit(form);
  fireEvent(form, submit);
  expect(submit.defaultPrevented).toBe(true);
});
