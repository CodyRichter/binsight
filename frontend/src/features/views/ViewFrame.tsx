import type { ReactNode } from "react";
import { AppPage } from "@/components/AppPage";
import { countWords } from "@/components/countWords";
import { useWiderThan } from "@/components/frameWidths";
import { PageHeader } from "@/components/PageHeader";
import { PageLead } from "@/components/PageLead";
import { ViewChips } from "@/components/ViewChips";
import { CategoryChip } from "./CategoryChip";
import { useViews } from "./useViews";
import { viewAddress } from "./viewAddress";

interface ViewFrameProps {
  title: string;
  /** How many items it lists, once that is known. */
  count?: number;
  /** Its own address, lit in the pane or among the chips. */
  address: string;
  /** The category it lists, when it is not a view. */
  category?: string;
  /** What acts on everything listed. */
  actions?: ReactNode;
  selectionBar?: ReactNode;
  children: ReactNode;
}

/** The chips, those with something in them first; the one showing keeps its place when emptied. */
function useChips(address: string) {
  const views = (useViews().data ?? []).map(({ view, title, count }) => {
    const to = viewAddress(view);
    return { name: title, count, to, current: to === address };
  });
  const leads = ({ count, current }: (typeof views)[number]) => count > 0 || current;
  return [...views.filter(leads), ...views.filter((view) => !leads(view))];
}

/** One view's or category's page: named beside the Views pane, and under chips where there is none. */
export function ViewFrame(props: ViewFrameProps) {
  const { title, count, address, category, actions, selectionBar, children } = props;
  const besidePane = useWiderThan("lg");
  const chips = useChips(address);
  return (
    <AppPage current="views" currentView={address} destination selectionBar={selectionBar}>
      {besidePane ? (
        <PageLead
          header={
            <PageHeader
              title={title}
              counts={count === undefined ? [] : [countWords(count, "item")]}
              actions={actions}
            />
          }
        />
      ) : (
        <PageLead
          header={<PageHeader title="Views" />}
          filters={
            <ViewChips label="Views" views={chips}>
              <CategoryChip category={category} />
            </ViewChips>
          }
        >
          {actions}
        </PageLead>
      )}
      {children}
    </AppPage>
  );
}
