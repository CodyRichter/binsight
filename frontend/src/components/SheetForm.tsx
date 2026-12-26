import { Button, Stack } from "@mantine/core";
import type { ReactNode } from "react";

interface SheetFormProps {
  /** The word on the button that sends it. */
  submit: string;
  onSubmit: () => void;
  children: ReactNode;
}

/** A short form that is all a sheet holds; closing the sheet cancels it. */
export function SheetForm({ submit, onSubmit, children }: SheetFormProps) {
  return (
    <Stack
      component="form"
      gap="lg"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {children}
      <Button type="submit" variant="strong">
        {submit}
      </Button>
    </Stack>
  );
}
