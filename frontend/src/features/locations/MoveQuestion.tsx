import { IconList, IconScan, IconSearch } from "@tabler/icons-react";
import { useState } from "react";
import type { MoveQuestionProps } from "@/components/frameAdditions";
import { IconButton } from "@/components/IconButton";
import { LocationIcon } from "@/components/LocationIcon";
import { NamePicker } from "@/components/NamePicker";
import { NameRow } from "@/components/NameRow";
import { PickerField } from "@/components/PickerField";
import { Question } from "@/components/Question";
import { placeName } from "@/features/items";
import { Scanner } from "@/features/scan";
import { locationCode } from "./locationCode";
import { canMoveTo, moveDestinations } from "./moveDestinations";
import { recentDestinations, rememberDestination } from "./recentDestinations";
import { useLocationTree, type Location } from "./useLocations";

function scannedMessage(code: string, found: Location | undefined, currentId: string | null) {
  if (!found) return `No location has the code ${code}`;
  if (found.id === currentId) return `Already in ${placeName(found)}`;
  return `Can't move into ${placeName(found)}`;
}

/** The names around a location, the nearest first: two shelves of one name are told apart by it. */
function pathAround(location: Location): string {
  return location.path
    .slice(0, -1)
    .map((step) => step.name)
    .reverse()
    .join(", ");
}

/** Choosing where something goes: a recent place, one found by name or code, or a scanned label. */
export function MoveQuestion(props: MoveQuestionProps) {
  const { opened, onClose, currentId, movingId, onPick } = props;
  // Read only while open, so a page with a closed sheet does not load the tree.
  const locations = useLocationTree(opened).data ?? [];
  const [query, setQuery] = useState("");
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState<string>();
  const close = () => {
    setQuery("");
    setScanning(false);
    setMessage(undefined);
    onClose();
  };
  const pick = (location: Location) => {
    rememberDestination(location.id);
    close();
    onPick(location);
  };
  const scanned = (code: string) => {
    const found = locations.find((location) => location.id === locationCode(code));
    if (found && canMoveTo(found, currentId, movingId)) pick(found);
    else setMessage(scannedMessage(code, found, currentId));
  };
  const choices = moveDestinations(locations, {
    query,
    currentId,
    movingId,
    recent: opened ? recentDestinations() : [],
  });
  const ScanToggle = scanning ? IconList : IconScan;
  return (
    <NamePicker query={query} opened={opened} marksFirst>
      <Question
        target={props.target}
        opened={opened}
        title={props.title ?? "Move to"}
        onClose={close}
        rows={
          !scanning &&
          choices.map((location) => (
            <NameRow
              key={location.id}
              name={location.name}
              icon={<LocationIcon type={location.type} icon={location.icon} size={20} />}
              detail={pathAround(location)}
              onPick={() => pick(location)}
            />
          ))
        }
      >
        <PickerField
          aria-label="Search locations"
          placeholder="Search locations or scan"
          data-autofocus={props.target ? true : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setScanning(false);
          }}
          leftSection={<IconSearch aria-hidden size={20} />}
          rightSection={
            <IconButton
              label={scanning ? "Show locations" : "Scan destination"}
              onClick={() => setScanning(!scanning)}
            >
              <ScanToggle aria-hidden />
            </IconButton>
          }
        />
        {scanning && <Scanner onCode={scanned} message={message} />}
      </Question>
    </NamePicker>
  );
}
