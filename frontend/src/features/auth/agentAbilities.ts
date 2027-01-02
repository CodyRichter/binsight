import type { Ability } from "@/components/AbilityList";
import type { Role } from "./roles";

const abilities: { words: string; roles: Role[] }[] = [
  { words: "See what is where, with photos", roles: ["viewer", "editor", "admin"] },
  { words: "See prices, serial numbers, files and history", roles: ["editor", "admin"] },
  { words: "Add, change, move and delete things", roles: ["editor", "admin"] },
  { words: "Back up, import and export", roles: ["admin"] },
  { words: "Manage people and agents", roles: [] },
];

/** What an AI agent can and can't do for an account with this role. */
export function agentAbilities(role: Role): Ability[] {
  return abilities.map(({ words, roles }) => ({ words, can: roles.includes(role) }));
}
