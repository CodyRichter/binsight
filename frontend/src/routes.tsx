import {
  Outlet,
  ScrollRestoration,
  createBrowserRouter,
  useNavigate,
  useRouteError,
  type RouteObject,
} from "react-router";
import { AppFrame } from "@/components/AppFrame";
import { AppPage } from "@/components/AppPage";
import { FrameAdditionsContext } from "@/components/frameAdditions";
import { RootError } from "@/components/RootError";
import { RouteError } from "@/components/RouteError";
import { TreeBranches } from "@/features/locations";
import { page } from "@/lib/api/lazyPage";
import { featureAdditions } from "./featureAdditions";

function PageError() {
  const error = useRouteError();
  const navigate = useNavigate();
  return (
    <AppPage>
      <RouteError error={error} onRetry={() => navigate(0)} onGoHome={() => navigate("/")} />
    </AppPage>
  );
}

/** A failure of a page with no frame, or of the frame itself. */
function AppError() {
  return (
    <AppFrame>
      <PageError />
    </AppFrame>
  );
}

function AppNotFound() {
  const navigate = useNavigate();
  return (
    <AppPage>
      <RouteError
        error={{ status: 404, statusText: "Not Found", data: null, internal: true }}
        onGoHome={() => navigate("/")}
      />
    </AppPage>
  );
}

function AppPages() {
  return (
    <FrameAdditionsContext.Provider value={featureAdditions}>
      <TreeBranches>
        <Outlet />
      </TreeBranches>
    </FrameAdditionsContext.Provider>
  );
}

/** The one frame, around every page that has the navigation. */
function FramedPages() {
  return (
    <AppFrame>
      <Outlet />
    </AppFrame>
  );
}

const framedRoutes: RouteObject[] = [
  page("/", async () => ({ Component: (await import("@/pages/HomePage")).HomePage })),
  page("/locations/:id", async () => ({
    Component: (await import("@/pages/LocationPage")).LocationPage,
  })),
  page("/items/:id", async () => ({ Component: (await import("@/pages/ItemPage")).ItemPage })),
  page("/views", async () => ({ Component: (await import("@/pages/ViewsPage")).ViewsPage })),
  page("/views/:view", async () => ({ Component: (await import("@/pages/ViewPage")).ViewPage })),
  page("/views/category/:category", async () => ({
    Component: (await import("@/pages/CategoryPage")).CategoryPage,
  })),
  page("/search", async () => ({ Component: (await import("@/pages/SearchPage")).SearchPage })),
  page("/settings", async () => ({
    Component: (await import("@/pages/SettingsPage")).SettingsPage,
  })),
  page("/settings/people", async () => ({
    Component: (await import("@/pages/PeoplePage")).PeoplePage,
  })),
  page("/settings/agents", async () => ({
    Component: (await import("@/pages/AgentsPage")).AgentsPage,
  })),
  page("/settings/backups", async () => ({
    Component: (await import("@/pages/BackupsPage")).BackupsPage,
  })),
  page("/settings/label-printer", async () => ({
    Component: (await import("@/pages/LabelPrinterPage")).LabelPrinterPage,
  })),
  page("/settings/data", async () => ({
    Component: (await import("@/pages/DataPage")).DataPage,
  })),
  { path: "*", Component: AppNotFound },
];

const appRoutes: RouteObject[] = [
  {
    Component: AppPages,
    ErrorBoundary: AppError,
    children: [
      {
        Component: FramedPages,
        children: [{ ErrorBoundary: PageError, children: framedRoutes }],
      },
      page("/l/:code", async () => ({
        Component: (await import("@/pages/LabelPage")).LabelPage,
      })),
      page("/locations/:id/sheet", async () => ({
        Component: (await import("@/pages/ContentsSheetPage")).ContentsSheetPage,
      })),
      page("/locations/:id/labels", async () => ({
        Component: (await import("@/pages/LabelSheetPage")).LabelSheetPage,
      })),
      ...["/insurance", "/locations/:id/insurance"].map((path) =>
        page(path, async () => ({
          Component: (await import("@/pages/InsurancePage")).InsurancePage,
        })),
      ),
      page("/scan", async () => ({ Component: (await import("@/pages/ScanPage")).ScanPage })),
      page("/login", async () => ({ Component: (await import("@/pages/LoginPage")).LoginPage })),
      page("/password", async () => ({
        Component: (await import("@/pages/PasswordPage")).PasswordPage,
      })),
    ],
  },
];

// Pages load on first visit; until then the ground shows, as on any first load.
function NothingYet() {
  return null;
}

function Root() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

export const routes: RouteObject[] = [
  {
    Component: Root,
    HydrateFallback: NothingYet,
    ErrorBoundary: RootError,
    children: appRoutes,
  },
];

export const router = createBrowserRouter(routes);
