import { Mark } from "@/components/Mark";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { personName } from "./accountWords";

interface PersonMarkProps {
  person: { username: string; name: string | null; photo: PhotoSource | null };
  large?: boolean;
}

/** A person's photo, or their first letter until they have one. */
export function PersonMark({ person, large }: PersonMarkProps) {
  return (
    <Mark large={large} photo={person.photo ?? undefined}>
      {personName(person).charAt(0)}
    </Mark>
  );
}
