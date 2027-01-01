import { Button, Popover } from "@mantine/core";
import { useState, type ReactNode } from "react";
import { AddByPhotoButton } from "./AddByPhotoButton";
import { AddField } from "./AddField";
import { AddSeveral } from "./AddSeveral";
import { ButtonRow } from "./ButtonRow";
import { TakenPhoto } from "./TakenPhoto";
import { useNameField } from "./useNameField";
import classes from "./AddRow.module.css";

interface AddRowProps {
  onAdd: (name: string) => void;
  onAddSeveral: (names: string[]) => void;
  /** The photo takes the name typed, or waits for one as `unnamed`. */
  onAddByPhoto: (photo: File, name: string | null) => void;
  onNameChange: (name: string) => void;
  /** The photo just added, while the field asks for its name. */
  unnamed?: { photo: File; onName: (name: string) => void; onSkip: () => void };
  /** Over what is below, such as an item already here with the name being typed. */
  suggestion?: (clearName: () => void) => ReactNode;
  /** Beside the field: the button that adds a location. */
  children?: ReactNode;
}

const asksForItem = { "aria-label": "Add an item", placeholder: "Add item" };
const asksForName = { "aria-label": "Name this item", placeholder: "Name this item" };

/** The field, and the panel under it while there is a pasted list or a suggestion to show. */
function useAddRow(props: AddRowProps) {
  const { onAdd, onAddByPhoto, onNameChange, unnamed, suggestion } = props;
  const [pasted, setPasted] = useState<string>();
  const [dismissed, setDismissed] = useState(false);
  const name = useNameField({
    onEnter: unnamed?.onName ?? onAdd,
    onNameChange: (typed) => {
      setDismissed(false);
      onNameChange(typed);
    },
    onPasteSeveral: unnamed
      ? undefined
      : (lines) => {
          name.clear();
          setPasted(lines);
        },
  });

  function addPhoto(photo: File) {
    const typed = name.typed() || null;
    // A name typed for the photo before this one is that one's.
    if (unnamed && typed) unnamed.onName(typed);
    onAddByPhoto(photo, unnamed ? null : typed);
    name.clear();
  }

  function skip() {
    unnamed?.onSkip();
    name.clear();
  }

  function dismiss() {
    setDismissed(true);
    if (pasted === undefined) return;
    setPasted(undefined);
    name.clear();
  }

  const suggested = !dismissed && suggestion?.(name.clear);
  return { field: name.field, pasted, suggested, addPhoto, skip, dismiss };
}

/** Everything that adds to a location: items by name, photo or pasted list, and locations. */
export function AddRow(props: AddRowProps) {
  const { onAddSeveral, unnamed, children } = props;
  const { field, pasted, suggested, addPhoto, skip, dismiss } = useAddRow(props);
  return (
    <div className={classes.row} data-naming={unnamed ? true : undefined}>
      <div className={classes.adder} onKeyDown={(event) => event.key === "Escape" && dismiss()}>
        <Popover
          opened={pasted !== undefined || Boolean(suggested)}
          onChange={(open) => !open && dismiss()}
          width="target"
          offset={4}
          // Beside the field in the page, so Tab goes from one to the other.
          withinPortal={false}
          withRoles={false}
          // Escape closes it from the field too, which is outside it.
          closeOnEscape={false}
          // A tap elsewhere must not lose a list being changed.
          closeOnClickOutside={pasted === undefined}
          transitionProps={{ duration: 0 }}
          shadow="md"
          radius="photo"
          classNames={{ dropdown: classes.floating }}
        >
          <Popover.Target>
            <div>
              <AddField
                {...field}
                {...(unnamed ? asksForName : asksForItem)}
                icon={unnamed && <TakenPhoto photo={unnamed.photo} />}
              >
                {unnamed && (
                  <ButtonRow slim>
                    <Button variant="quiet" onClick={skip}>
                      Skip
                    </Button>
                  </ButtonRow>
                )}
                <AddByPhotoButton onAddByPhoto={addPhoto} />
              </AddField>
            </div>
          </Popover.Target>
          <Popover.Dropdown>
            {pasted !== undefined && (
              <AddSeveral
                pasted={pasted}
                onAdd={(names) => {
                  onAddSeveral(names);
                  dismiss();
                }}
                onCancel={dismiss}
              />
            )}
            {suggested}
          </Popover.Dropdown>
        </Popover>
      </div>
      {children && <div className={classes.beside}>{children}</div>}
    </div>
  );
}
