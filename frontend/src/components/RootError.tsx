import { useRouteError } from "react-router";
import { RouteError } from "./RouteError";

/** A failure of everything, frame included, so it stands on a page of its own. */
export function RootError() {
  const error = useRouteError();
  return (
    <main id="content">
      <RouteError
        error={error}
        onRetry={() => window.location.reload()}
        onGoHome={() => window.location.assign("/")}
      />
    </main>
  );
}
