import { ActionIcon, Button, Group } from "@mantine/core";
import { IconPackage, IconPackageExport, IconPaperclip, IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { AddTile } from "@/components/AddTile";
import { ButtonRow } from "@/components/ButtonRow";
import { Fact } from "@/components/Fact";
import { Facts } from "@/components/Facts";
import { LivesIn } from "@/components/LivesIn";
import { LocationIcon } from "@/components/LocationIcon";
import { OutRow } from "@/components/OutRow";
import { OutStrip } from "@/components/OutStrip";
import { PhotoTile } from "@/components/PhotoTile";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Section } from "@/components/Section";
import { StatusBadge } from "@/components/StatusBadge";
import { TileGrid } from "@/components/TileGrid";
import { showToast } from "@/lib/toast";
import { samplePhoto } from "./samples";
import { Specimen } from "./Specimen";

const three = [samplePhoto, `${samplePhoto}#2`, `${samplePhoto}#3`];

const sayAdded = (name: string) => showToast({ message: `Added ${name}`, onUndo: () => undefined });

const take = (
  <ActionIcon variant="over-photo" aria-label="Take HDMI cable">
    <IconPackageExport aria-hidden size={20} />
  </ActionIcon>
);

export function TilesSpecimen() {
  const [selected, setSelected] = useState(true);
  const [quantity, setQuantity] = useState(12);
  return (
    <Specimen title="Tiles and facts" gap="2xl">
      <Section title="Garage" count="148 items">
        <TileGrid large>
          <PhotoTile name="Workbench" to="/design" photoUrls={three} icon={null} code="K7Q-4MZ">
            <span>22 items</span>
          </PhotoTile>
          <PhotoTile
            name="Shelf 2"
            to="/design"
            photoUrls={[]}
            icon={<LocationIcon type="shelf" size={32} />}
          >
            <span>6 items</span>
          </PhotoTile>
        </TileGrid>
      </Section>
      <TileGrid>
        <AddTile
          onAdd={sayAdded}
          onAddSeveral={(names) => sayAdded(names.join(", "))}
          onAddByPhoto={() => sayAdded("a photo")}
          onNameChange={() => undefined}
        />
        <PhotoTile
          name="HDMI cable"
          to="/design"
          photoUrls={[samplePhoto]}
          icon={null}
          action={take}
        />
        <PhotoTile
          name="AA batteries"
          to="/design"
          photoUrls={[]}
          icon={<IconPackage aria-hidden size={32} />}
          controls={<QuantityStepper value={quantity} onChange={setQuantity} />}
        />
        <PhotoTile name="Drill" to="/design" photoUrls={[samplePhoto]} icon={null} dimmed>
          <StatusBadge status="out" />
        </PhotoTile>
        <PhotoTile
          name={null}
          to="/design"
          photoUrls={[samplePhoto]}
          icon={null}
          select={{ selected, picking: true, onChange: setSelected }}
        />
      </TileGrid>
      <OutStrip>
        <OutRow
          name="Ski helmet"
          to="/design"
          photoUrl={samplePhoto}
          outWith="Dana"
          since="3 days ago"
          from="Shelf 2, Garage, Home"
          onPutBack={() => undefined}
        />
        <OutRow name="Drill" to="/design" since="yesterday" onPutBack={() => undefined} />
      </OutStrip>
      <Group align="flex-start" gap="2xl">
        <LivesIn
          title="Lives in"
          name="Shelf 2"
          to="/design"
          above={["Garage", "Home"]}
          icon={<LocationIcon type="shelf" size={32} />}
        />
        <Section title="Details">
          <Facts>
            <Fact name="Brand">Anker</Fact>
            <Fact name="Purchase date">Mar 1, 2026</Fact>
            <Fact name="Model" wide>
              PowerCore 10000 Redux
            </Fact>
          </Facts>
          <ButtonRow quiet>
            <Button variant="quiet" leftSection={<IconPlus aria-hidden />}>
              Add detail
            </Button>
            <Button variant="quiet" leftSection={<IconPaperclip aria-hidden />}>
              Attach
            </Button>
          </ButtonRow>
        </Section>
      </Group>
    </Specimen>
  );
}
