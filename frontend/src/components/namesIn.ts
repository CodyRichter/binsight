/** The names in a pasted or typed list, one to a line. */
export function namesIn(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
