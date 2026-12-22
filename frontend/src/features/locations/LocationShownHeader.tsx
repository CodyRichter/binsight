import { MoreMenu } from "@/components/MoreMenu";
import { PageHeader } from "@/components/PageHeader";
import { LabelButton } from "./LabelButton";
import { PrintPagesMenu } from "./PrintPagesMenu";
import type { Location } from "./useLocations";

/** A location's header for someone who may not change it: its label and print pages only. */
export function LocationShownHeader({ location }: { location: Location }) {
  return (
    <PageHeader
      title={location.name}
      code={location.id}
      actions={
        <>
          <LabelButton code={location.id} />
          <MoreMenu>
            <PrintPagesMenu location={location} />
          </MoreMenu>
        </>
      }
    />
  );
}
