import { SegmentedControl } from "@mantine/core";
import { roles, type Role } from "./roles";

interface RoleChoiceProps {
  value: Role;
  onChange: (role: Role) => void;
}

/** The three roles side by side, from least to most allowed. */
export function RoleChoice({ value, onChange }: RoleChoiceProps) {
  return (
    <SegmentedControl
      aria-label="Role"
      data={roles.map(({ role, word }) => ({ value: role, label: word }))}
      value={value}
      onChange={onChange}
    />
  );
}
