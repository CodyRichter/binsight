/** What a person is called: their name, or their username until they have one. */
export function personName({ name, username }: { name: string | null; username: string }): string {
  return name ?? username;
}
