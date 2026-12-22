import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { AddLocationQuestion } from "./AddLocationQuestion";
import type { Location } from "./useLocations";

interface AddLocationButtonProps {
  /** Where it goes; a new site when left out. */
  inside?: Location;
  quiet?: boolean;
}

/** Adds a location inside this one, or a site when there is none. */
export function AddLocationButton({ inside, quiet }: AddLocationButtonProps) {
  const [adding, setAdding] = useState(false);
  return (
    <AddLocationQuestion
      target={
        <Button
          variant={quiet ? "quiet" : "default"}
          leftSection={<IconPlus aria-hidden />}
          onClick={() => setAdding(true)}
        >
          {inside ? "Add location" : "Add site"}
        </Button>
      }
      inside={inside}
      opened={adding}
      onClose={() => setAdding(false)}
    />
  );
}
