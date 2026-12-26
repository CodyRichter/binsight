import { SegmentedControl, Stack, Text } from "@mantine/core";
import { useId } from "react";
import { roles, wordsOf, type Role } from "./roles";

interface RoleChoiceProps {
  value: Role;
  onChange: (role: Role) => void;
}

/** The three roles side by side, from least to most allowed, and what the picked one may do. */
export function RoleChoice({ value, onChange }: RoleChoiceProps) {
  const allowsId = useId();
  return (
    <Stack gap="sm">
      <SegmentedControl
        aria-label="Role"
        aria-describedby={allowsId}
        data={roles.map(({ role, word }) => ({ value: role, label: word }))}
        value={value}
        onChange={onChange}
      />
      <Text id={allowsId} size="sm" c="dimmed">
        {wordsOf(value).allows}
      </Text>
    </Stack>
  );
}
