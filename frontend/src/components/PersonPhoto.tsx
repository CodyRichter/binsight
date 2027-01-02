import { Button, Menu, UnstyledButton } from "@mantine/core";
import { IconCamera, IconPencil, IconPhotoEdit, IconTrash } from "@tabler/icons-react";
import { useState, type ComponentProps } from "react";
import { ButtonRow } from "./ButtonRow";
import { FilePicker } from "./FilePicker";
import { useWiderThan } from "./frameWidths";
import { NameRow } from "./NameRow";
import { PersonMark } from "./PersonMark";
import classes from "./PersonPhoto.module.css";
import { Sheet } from "./Sheet";

interface PersonPhotoProps {
  person: ComponentProps<typeof PersonMark>["person"];
  /** Given the photo picked, or null to take the photo away. */
  onPhoto: (photo: File | null) => void;
}

const replaceIcon = <IconPhotoEdit aria-hidden size={20} />;
const removeIcon = <IconTrash aria-hidden size={20} />;

function changeMenu(choose: () => void, remove: () => void) {
  return (
    <Menu position="bottom-start">
      <Menu.Target>
        <Button fullWidth>Change photo</Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={replaceIcon} onClick={choose}>
          Replace photo
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item color="danger" leftSection={removeIcon} onClick={remove}>
          Remove photo
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/** A person's picture, large, and changing it: by a button under it, or by tapping it on a phone. */
export function PersonPhoto({ person, onPhoto }: PersonPhotoProps) {
  const wide = useWiderThan("md");
  const [asking, setAsking] = useState(false);
  const mark = <PersonMark size="portrait" person={person} />;
  const close = () => setAsking(false);
  const remove = () => {
    close();
    onPhoto(null);
  };
  const addButton = (choose: () => void) => (
    <Button fullWidth onClick={choose}>
      Add photo
    </Button>
  );
  const beside = (choose: () => void) => (
    <div className={classes.beside}>
      {mark}
      <ButtonRow slim>{person.photo ? changeMenu(choose, remove) : addButton(choose)}</ButtonRow>
    </div>
  );
  const replace = (choose: () => void) => () => {
    close();
    choose();
  };
  const tapped = (choose: () => void) => (
    <>
      <UnstyledButton
        className={classes.tapped}
        aria-label={person.photo ? "Change photo" : "Add photo"}
        aria-haspopup={person.photo ? "dialog" : undefined}
        onClick={person.photo ? () => setAsking(true) : choose}
      >
        {mark}
        <span className={classes.badge}>
          {person.photo ? <IconPencil aria-hidden /> : <IconCamera aria-hidden />}
        </span>
      </UnstyledButton>
      <Sheet
        opened={asking}
        title="Photo"
        onClose={close}
        rows={
          <>
            <NameRow name="Replace photo" icon={replaceIcon} onPick={replace(choose)} />
            <NameRow danger name="Remove photo" icon={removeIcon} onPick={remove} />
          </>
        }
      />
    </>
  );
  return (
    <FilePicker label="New photo" accept="image/jpeg,image/png,image/webp" onPick={onPhoto}>
      {wide ? beside : tapped}
    </FilePicker>
  );
}
