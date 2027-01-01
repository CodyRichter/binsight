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
import { FrameAdditionsContext, type FrameAdditions } from "@/components/frameAdditions";
import { RootError } from "@/components/RootError";
import { RouteError } from "@/components/RouteError";
import { useInboxCount } from "@/features/items";
import {
  AddSheet,
  LocationPane,
  MoveQuestion,
  TreeBranches,
  useKnownLocation,
} from "@/features/locations";
import { ViewsPane } from "@/features/views";
import { page } from "@/lib/api/lazyPage";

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

const frameAdditions: FrameAdditions = {
  AddSheet,
  MoveQuestion,
  LocationPane,
  ViewsPane,
  useInboxCount,
  useKnownLocation,
};

function AppPages() {
  return (
    <FrameAdditionsContext.Provider value={frameAdditions}>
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
  page("/inbox", async () => ({ Component: (await import("@/pages/InboxPage")).InboxPage })),
  page("/search", async () => ({ Component: (await import("@/pages/SearchPage")).SearchPage })),
  page("/settings", async () => ({
    Component: (await import("@/pages/SettingsPage")).SettingsPage,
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
