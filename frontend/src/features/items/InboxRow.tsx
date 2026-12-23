import { Button } from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { EditableText } from "@/components/EditableText";
import { ItemListRow } from "./ItemListRow";
import { ItemMoveButton } from "./ItemMoveButton";
import { useRename } from "./useItemChange";
import type { RowSelect } from "./useItemSelection";
import type { Item } from "./useItems";
import { useMoveItem } from "./useMoveItem";

/** Whether the name is being typed, giving focus back to the button when that ends with none. */
function useNaming() {
  const [naming, setNaming] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wasNaming = useRef(false);
  useEffect(() => {
    if (wasNaming.current && !naming && document.activeElement === document.body) {
      button.current?.focus();
    }
    wasNaming.current = naming;
  }, [naming]);
  return { naming, setNaming, button };
}

/** An item in the inbox, its button giving it what it lacks: a name, then a home location. */
export function InboxRow({ item, select }: { item: Item; select?: RowSelect }) {
  const { naming, setNaming, button } = useNaming();
  const rename = useRename();
  const { move, moving } = useMoveItem();
  const shown = rename.changing ?? moving ?? item;
  if (shown.name && shown.home_location_id) return null;
  return (
    <ItemListRow
      item={shown}
      showPath
      select={select}
      nameField={
        naming && (
          <EditableText
            value=""
            label="Name"
            startEditing
            onSave={(name) => rename.act(item, name)}
            onLeave={() => setNaming(false)}
          />
        )
      }
      action={
        <ButtonRow slim>
          {shown.name ? (
            <ItemMoveButton item={shown} noIcon onMove={(place) => move(shown, place)} />
          ) : (
            <Button ref={button} onClick={() => setNaming(true)}>
              Name
            </Button>
          )}
        </ButtonRow>
      }
    />
  );
}
