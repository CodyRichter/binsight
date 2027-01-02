import { Button, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { PasswordField } from "@/components/PasswordField";
import { PersonMark } from "@/components/PersonMark";
import { PhotoPicker } from "@/components/PhotoPicker";
import type { PasswordLinkAccount, useUsePasswordLink } from "./usePasswordLink";
import { ownProfile, useProfile } from "./useProfile";

interface ChoosePasswordFormProps {
  secret: string;
  link: PasswordLinkAccount;
  choose: ReturnType<typeof useUsePasswordLink>;
}

/** Choosing a password and, the first time, the name and photo others see. */
export function ChoosePasswordForm({ secret, link, choose }: ChoosePasswordFormProps) {
  const { changePhoto } = useProfile(ownProfile);
  const [name, setName] = useState(link.name ?? "");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [password, setPassword] = useState("");
  const send = () => {
    if (choose.isPending) return;
    const profile = link.invited ? { name: name.trim() || null } : {};
    choose.mutate(
      { secret, password, ...profile },
      // Only someone signed in has a photo, so it is sent once the password has signed them in.
      { onSuccess: () => photo && changePhoto.mutate(photo.file) },
    );
  };
  const person = {
    username: link.username,
    name: name.trim() || null,
    photo: photo && { url: photo.url, preview: null },
  };
  return (
    <Stack
      component="form"
      gap="lg"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      {link.invited && (
        <PhotoPicker
          mark={<PersonMark size="large" person={person} />}
          hasPhoto={photo !== null}
          onPhoto={(file) => setPhoto(file && { file, url: URL.createObjectURL(file) })}
        />
      )}
      <TextInput label="Username" autoComplete="username" readOnly value={link.username} />
      {link.invited && (
        <TextInput
          label="Display name"
          placeholder="Optional"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      )}
      <PasswordField
        label="Password"
        autoFocus
        value={password}
        onChange={(typed) => {
          setPassword(typed);
          choose.reset();
        }}
        error={choose.error?.message}
      />
      <Button type="submit" variant="strong">
        Set password
      </Button>
    </Stack>
  );
}
