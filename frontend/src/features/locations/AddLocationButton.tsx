import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { AddLocationQuestion } from "./AddLocationQuestion";
import type { Location } from "./useLocations";

/** Adds a location inside this one, or a site when there is none. */
export function AddLocationButton({ inside }: { inside?: Location }) {
  const [adding, setAdding] = useState(false);
  return (
    <AddLocationQuestion
      target={
        <Button leftSection={<IconPlus aria-hidden />} onClick={() => setAdding(true)}>
          Add location
        </Button>
      }
      inside={inside}
      opened={adding}
      onClose={() => setAdding(false)}
    />
  );
}
