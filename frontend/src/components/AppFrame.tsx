import { useContext, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { useAccess } from "@/lib/api/useAccess";
import { useFreshFrame } from "@/lib/api/useFreshFrame";
import { gateAddress } from "@/lib/returnAddress";
import { BehindLine } from "./BehindLine";
import { Frame } from "./Frame";
import { FrameAdditionsContext } from "./frameAdditions";
import { FramePageContext, type FramePage } from "./framePage";
import { searchPage } from "./navigation";

function useSearch() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const searching = pathname === searchPage;
  return {
    query: searching ? (params.get("q") ?? "") : "",
    // Typing replaces the results page, so Back leaves search in one step. A replace while the
    // first push is still loading would replace the page the search began on instead.
    onChange: (query: string) => {
      // Filters already set on the results page stay set while the words change.
      const next = new URLSearchParams(searching ? params : undefined);
      next.set("q", query);
      navigate(`${searchPage}?${next}`, { replace: searching });
    },
  };
}

/** Whether Add is open: by its button, until the page changes, or by `?add`, the home screen shortcut's address. */
function useAdding(): [boolean, (open: boolean) => void] {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const [openOn, setOpenOn] = useState<string>();
  const asked = params.has("add");
  const change = (open: boolean) => {
    setOpenOn(open ? pathname : undefined);
    if (open || !asked) return;
    const rest = new URLSearchParams(params);
    rest.delete("add");
    setParams(rest, { replace: true });
  };
  return [openOn === pathname || asked, change];
}

function useNavigation({ current = null, currentView }: FramePage) {
  const { useInboxCount, useViewsSection } = useContext(FrameAdditionsContext);
  const { canView } = useAccess();
  const { pathname, search } = useLocation();
  const inboxCount = useInboxCount();
  const viewsSection = useViewsSection(currentView, current === "views");
  const signInAt = canView ? undefined : gateAddress(pathname + search);
  return {
    navigation: { current, inboxCount, signInAt },
    sections: viewsSection && [viewsSection],
  };
}

function usePane({ paneLocation, paneItem }: FramePage): ReactNode {
  const { LocationPane } = useContext(FrameAdditionsContext);
  if (!LocationPane || paneLocation === undefined) return undefined;
  return <LocationPane current={paneLocation} currentItem={paneItem} />;
}

/** The app's one frame, which stays while the pages inside it change. */
export function AppFrame({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<FramePage>({});
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const additions = useContext(FrameAdditionsContext);
  const AddSheet = useAccess().canEdit ? additions.AddSheet : undefined;
  const [adding, setAdding] = useAdding();
  useFreshFrame(pathname);
  return (
    <FramePageContext value={setPage}>
      <Frame
        {...useNavigation(page)}
        search={useSearch()}
        actions={{ onAdd: AddSheet && (() => setAdding(true)), onScan: () => navigate("/scan") }}
        destination={page.destination}
        parent={page.parent}
        selectionBar={page.selectionBar}
        pane={usePane(page)}
      >
        <BehindLine />
        {children}
        {AddSheet && (
          <AddSheet
            key={pathname}
            opened={adding}
            onClose={() => setAdding(false)}
            locationId={page.addTo}
          />
        )}
      </Frame>
    </FramePageContext>
  );
}
