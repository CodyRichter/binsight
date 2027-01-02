import { TextInput } from "@mantine/core";
import { useState } from "react";
import { PersonMark } from "@/components/PersonMark";
import { PhotoPicker } from "@/components/PhotoPicker";
import { SheetForm } from "@/components/SheetForm";
import type { PhotoSource } from "@/lib/api/photoAddress";
import { useProfile } from "./useProfile";

interface ProfileFormProps {
  person: { username: string; name: string | null; photo: PhotoSource | null };
  /** Where its name and photo are changed. */
  address: string;
  /** Leaves the photo to be changed where it is shown. */
  nameOnly?: boolean;
  onDone: () => void;
}

/** A person's photo, which changes as soon as one is picked, and their name. */
export function ProfileForm({ person, address, nameOnly, onDone }: ProfileFormProps) {
  const { rename, changePhoto } = useProfile(address);
  const [name, setName] = useState(person.name ?? "");
  const save = () => {
    if (!rename.isPending) rename.mutate(name, { onSuccess: onDone });
  };
  return (
    <SheetForm submit="Save" onSubmit={save}>
      {!nameOnly && (
        <PhotoPicker
          mark={<PersonMark size="large" person={person} />}
          hasPhoto={person.photo !== null}
          onPhoto={(photo) => changePhoto.mutate(photo)}
        />
      )}
      <TextInput
        label={nameOnly ? undefined : "Display name"}
        aria-label="Display name"
        data-autofocus={nameOnly}
        placeholder={person.username}
        autoComplete="off"
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value);
          rename.reset();
        }}
        error={rename.error?.message}
      />
    </SheetForm>
  );
}
