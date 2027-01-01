import { vi } from "vitest";

/** A window this many em wide: min-width queries up to it match, nothing else does. */
export function matchingWidths(em: number) {
  return (query: string) => {
    const minimum = /min-width: ([\d.]+)em/.exec(query);
    return {
      matches: minimum !== null && Number(minimum[1]) <= em,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
  };
}
