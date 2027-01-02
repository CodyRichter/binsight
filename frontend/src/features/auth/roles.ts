import type { components } from "@/types/api.generated";

export type Role = components["schemas"]["Role"];

interface RoleWords {
  role: Role;
  word: string;
  /** What an account with it may do. */
  allows: string;
  /** What its AI agent may do, where that is less. */
  agentAllows?: string;
}

/** The roles from least to most allowed, each with the word it is shown as. */
export const roles: RoleWords[] = [
  { role: "viewer", word: "View", allows: "Sees what is where, but not prices, files or history." },
  {
    role: "editor",
    word: "Edit",
    allows: "Sees everything, and adds, changes, moves and deletes things.",
  },
  {
    role: "admin",
    word: "Admin",
    allows:
      "Does all that Edit can, manages people, backups, import and export, and can revoke anyone's agents.",
    agentAllows:
      "Does all that Edit can, and backups, import and export. It can't manage people or agents.",
  },
];

export function wordsOf(role: Role): RoleWords {
  return roles.find((each) => each.role === role) ?? roles[0];
}
