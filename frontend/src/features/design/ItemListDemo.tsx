import { useState } from "react";
import { ItemRow } from "@/components/ItemRow";
import { ListSection } from "@/components/ListSection";
import { binPath, samplePhoto } from "./samples";

export function ItemListDemo() {
  const [batteries, setBatteries] = useState(12);
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (list: string[], name: string, on: boolean) =>
    on ? [...list, name] : list.filter((other) => other !== name);
  const selection = (name: string) => ({
    select: {
      selected: selected.includes(name),
      onChange: (on: boolean) => setSelected(toggle(selected, name, on)),
    },
  });
  return (
    <>
      <ListSection title="Items" count={5}>
        <ItemRow
          {...selection("USB-C to HDMI adapter")}
          name="USB-C to HDMI adapter"
          to="/design"
          path={binPath}
          photoUrl={samplePhoto}
          marks={[{ start: 9, end: 13 }]}
          onTake={() => undefined}
        />
        <ItemRow
          {...selection("AA batteries")}
          name="AA batteries"
          to="/design"
          path={binPath}
          quantity={batteries}
          onQuantityChange={setBatteries}
          onTake={() => undefined}
        />
        <ItemRow
          {...selection("DisplayPort cable")}
          name="DisplayPort cable"
          to="/design"
          path={binPath}
          status="out"
          outWith="Dana"
          since="3 days ago"
          onPutBack={() => undefined}
        />
        <ItemRow
          {...selection("Multimeter")}
          name="Multimeter with a very long name that has to wrap onto a second line"
          to="/design"
          path={binPath}
          status="missing"
          onPutBack={() => undefined}
        />
        <ItemRow name="Old drill charger" to="/design" path={binPath} status="sold" />
      </ListSection>
    </>
  );
}
