import { Button } from "@mantine/core";
import { useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { countWords } from "@/components/countWords";
import { LabelSheet } from "@/components/LabelSheet";
import { LabelTile } from "@/components/LabelTile";
import { PageHeader } from "@/components/PageHeader";
import { PageState } from "@/components/PageState";
import { PrintFrame } from "@/components/PrintFrame";
import { useClosePrint } from "@/components/useClosePrint";
import { pathSegments } from "@/features/items";
import {
  locationCode,
  locationsInside,
  useLocationTree,
  type Location,
} from "@/features/locations";
import { labelImageAddress } from "@/lib/api/labelImageAddress";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { printLabels } from "./printLabels";
import { firstPicked, sheetsFor } from "./sheetLabels";

interface SheetHeaderProps {
  location: Location;
  picked: number;
  onPickAll: () => void;
  onClear: () => void;
}

function SheetHeader({ location, picked, onPickAll, onClear }: SheetHeaderProps) {
  const labels = countWords(picked, "label");
  return (
    <PageHeader
      title={location.name}
      parents={pathSegments(location.path.slice(0, -1))}
      counts={picked > 0 ? [labels, countWords(sheetsFor(picked), "sheet")] : [labels]}
      actions={
        picked > 0 ? (
          <Button onClick={onClear}>Clear</Button>
        ) : (
          <Button onClick={onPickAll}>Select all</Button>
        )
      }
    />
  );
}

function useListedLabels(id: string) {
  const tree = useLocationTree();
  const locations = tree.data ?? [];
  const location = locations.find((known) => known.id === id);
  const listed = location ? [location, ...locationsInside(locations, id)] : [];
  const status = pageStatusOf(tree);
  return { tree, listed, status: status === "ready" && !location ? "notFound" : status } as const;
}

function LabelChoices({ id }: { id: string }) {
  const only = useSearchParams()[0].get("only");
  const { tree, listed, status } = useListedLabels(id);
  const [chosen, setChosen] = useState<Set<string>>();
  const sheet = useRef<HTMLUListElement>(null);
  const close = useClosePrint(`/locations/${only ?? id}`);
  const picked = chosen ?? firstPicked(listed, only);
  const pick = (code: string, selected: boolean) => {
    const next = new Set(picked);
    if (selected) next.add(code);
    else next.delete(code);
    setChosen(next);
  };
  return (
    <PrintFrame
      name="Label sheet"
      onClose={close}
      onPrint={picked.size > 0 ? () => printLabels(sheet.current) : null}
    >
      <PageState
        status={status}
        onRetry={() => void tree.refetch()}
        notFound={{ statement: "Nothing at this address" }}
      >
        <LabelSheet
          ref={sheet}
          header={
            listed.length > 0 && (
              <SheetHeader
                location={listed[0]}
                picked={picked.size}
                onPickAll={() => setChosen(new Set(listed.map((location) => location.id)))}
                onClear={() => setChosen(new Set())}
              />
            )
          }
        >
          {listed.map((location) => (
            <LabelTile
              key={location.id}
              name={location.name}
              code={location.id}
              imageUrl={labelImageAddress(location.id)}
              selected={picked.has(location.id)}
              onChange={(selected) => pick(location.id, selected)}
            />
          ))}
        </LabelSheet>
      </PageState>
    </PrintFrame>
  );
}

/** The labels of a location and everything inside it, at /locations/{id}/labels, to print on paper. */
export function LabelSheetPrint() {
  const { id = "" } = useParams();
  const code = locationCode(id) ?? id;
  return <LabelChoices key={code} id={code} />;
}
