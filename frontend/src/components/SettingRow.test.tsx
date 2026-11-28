import { Button } from "@mantine/core";
import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { SettingRow } from "./SettingRow";

test("a setting row shows its name, its detail and its control", () => {
  renderWithTheme(
    <ul>
      <SettingRow name="sam" detail="Edit">
        <Button>Sign out</Button>
      </SettingRow>
    </ul>,
  );
  const row = screen.getByRole("listitem");
  expect(row).toHaveTextContent("samEditSign out");
  expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("a setting row leaves the detail out when there is none", () => {
  renderWithTheme(
    <ul>
      <SettingRow name="Password">
        <Button>Change</Button>
      </SettingRow>
    </ul>,
  );
  expect(screen.getByRole("listitem")).toHaveTextContent(/^PasswordChange$/);
});
