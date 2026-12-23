import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { AddLocationQuestion } from "./AddLocationQuestion";
import type { Location } from "./useLocations";

interface AddLocationButtonProps {
  /** Where it goes; a new site when left out. */
  inside?: Location;
  variant?: "strong" | "default" | "quiet";
  /** In place of "Add location" or "Add site". */
  words?: string;
  /** Names to add by a tap, such as rooms the home does not have yet. */
  suggestions?: string[];
}

/** Adds a location inside this one, or a site when there is none. */
export function AddLocationButton(props: AddLocationButtonProps) {
  const { inside, variant = "default", words, suggestions } = props;
  const [adding, setAdding] = useState(false);
  return (
    <AddLocationQuestion
      target={
        <Button
          // While asking, the strong button is the one that answers.
          variant={adding && variant === "strong" ? "default" : variant}
          leftSection={<IconPlus aria-hidden />}
          onClick={() => setAdding(true)}
        >
          {words ?? (inside ? "Add location" : "Add site")}
        </Button>
      }
      inside={inside}
      suggestions={suggestions}
      opened={adding}
      onClose={() => setAdding(false)}
    />
  );
}
