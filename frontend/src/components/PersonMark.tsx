import type { ComponentProps } from "react";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { Mark } from "./Mark";
import { personName } from "./personName";

interface PersonMarkProps {
  person: { username: string; name: string | null; photo: PhotoSource | null };
  size?: ComponentProps<typeof Mark>["size"];
}

/** A person's photo, or their first letter until they have one. */
export function PersonMark({ person, size }: PersonMarkProps) {
  return (
    <Mark size={size} photo={person.photo ?? undefined}>
      {personName(person).charAt(0)}
    </Mark>
  );
}
