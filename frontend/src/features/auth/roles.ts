import type { components } from "@/types/api.generated";

export type Role = components["schemas"]["Role"];

interface RoleWords {
  role: Role;
  word: string;
  /** What an account with it may do. */
  allows: string;
}

/** The roles from least to most allowed, each with the word it is shown as. */
export const roles: RoleWords[] = [
  { role: "viewer", word: "View", allows: "Sees everything in the home, but changes nothing." },
  { role: "editor", word: "Edit", allows: "Adds, changes, moves and deletes things." },
  {
    role: "admin",
    word: "Admin",
    allows:
      "Does all that Edit can, and manages people, MCP credentials, backups, import and export.",
  },
];

export function wordsOf(role: Role): RoleWords {
  return roles.find((each) => each.role === role) ?? roles[0];
}
