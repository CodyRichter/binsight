import type { ViewName } from "./useViews";

/** The page of one view. */
export function viewAddress(view: ViewName): string {
  return `/views/${view}`;
}

/** The page of everything in one category. */
export function categoryAddress(category: string): string {
  return `/views/category/${encodeURIComponent(category)}`;
}
