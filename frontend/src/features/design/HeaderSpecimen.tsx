import { Button, Menu } from "@mantine/core";
import { IconArrowsMove, IconFileText, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { CategoryWord } from "@/components/CategoryWord";
import { MoreMenu } from "@/components/MoreMenu";
import { PageHeader } from "@/components/PageHeader";
import { QuantityStepper } from "@/components/QuantityStepper";
import { TakeButton } from "@/features/items";
import { showToast } from "@/lib/toast";
import { Specimen } from "./Specimen";

export function HeaderSpecimen() {
  const [title, setTitle] = useState("Network cables");
  const [quantity, setQuantity] = useState(2);
  return (
    <Specimen title="Page header" fullWidth>
      <PageHeader
        title={title}
        onRename={setTitle}
        code="K7Q-4MZ"
        status={{ status: "out", count: 2 }}
        actions={
          <>
            <Button
              leftSection={<IconArrowsMove aria-hidden />}
              onClick={() => showToast({ message: "Moved to Garage", onUndo: () => undefined })}
            >
              Move
            </Button>
            <MoreMenu>
              <Menu.Item leftSection={<IconFileText aria-hidden size={20} />}>
                Contents sheet
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item color="danger" leftSection={<IconTrash aria-hidden size={20} />}>
                Delete location
              </Menu.Item>
            </MoreMenu>
          </>
        }
      />
      <PageHeader
        title="DisplayPort cable"
        category={<CategoryWord category="Cables" onChange={() => undefined} />}
        actions={
          <>
            <TakeButton strong onTake={() => undefined} />
            <Button leftSection={<IconArrowsMove aria-hidden />}>Move</Button>
            <QuantityStepper named value={quantity} onChange={setQuantity} />
            <MoreMenu>
              <Menu.Item>Duplicate</Menu.Item>
            </MoreMenu>
          </>
        }
      />
      <PageHeader title="Locations" counts={["3 sites", "412 items"]} />
    </Specimen>
  );
}
