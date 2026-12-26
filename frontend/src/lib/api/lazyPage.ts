import type { RouteObject } from "react-router";
import { api } from "./client";

type PageModule = { Component: () => React.JSX.Element };

/** A route whose page loads on its first visit. */
export function page(path: string, load: () => Promise<PageModule>) {
  const lazy = async () => {
    try {
      return await load();
    } catch (error) {
      // A lost connection and code an upgrade has replaced fail alike. This throws for the first.
      await api.get("/api/health");
      throw error;
    }
  };
  return { path, lazy } satisfies RouteObject;
}
