import { Button } from "@mantine/core";
import { IconPlugConnected } from "@tabler/icons-react";
import { useState } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { DayGrid } from "@/components/DayGrid";
import { Fold } from "@/components/Fold";
import { FoldList } from "@/components/FoldList";
import { InPlaceForm } from "@/components/InPlaceForm";
import { Mark } from "@/components/Mark";
import { PasswordField } from "@/components/PasswordField";
import { SettingState } from "@/components/SettingState";
import { Specimen } from "./Specimen";

const days = Array.from({ length: 14 }, (_, index) => new Date(2026, 10, 5 + index));
const missed = 9;

export function SettingsSpecimen() {
  const [chosen, setChosen] = useState(days[13]);
  const [password, setPassword] = useState("");
  return (
    <Specimen title="Settings" gap="xl">
      <SettingState person picture={<Mark large>S</Mark>} state="sam" details={["Admin"]}>
        <ButtonRow slim>
          <Button>Change password</Button>
          <Button>Sign out</Button>
        </ButtonRow>
      </SettingState>
      <FoldList>
        <Fold mark="D" name="dana" detail="View">
          <ButtonRow slim>
            <Button>Set password</Button>
            <Button variant="risky">Delete account</Button>
          </ButtonRow>
        </Fold>
        <Fold mark={<IconPlugConnected size={22} />} name="Claude Code" detail="MCP credential">
          <ButtonRow slim>
            <Button variant="risky">Revoke</Button>
          </ButtonRow>
        </Fold>
      </FoldList>
      <InPlaceForm
        label="Set password"
        submit="Set password"
        onSubmit={() => undefined}
        onCancel={() => setPassword("")}
      >
        <PasswordField label="New password" value={password} onChange={setPassword} />
      </InPlaceForm>
      <SettingState
        picture={
          <DayGrid
            label="Backups kept"
            days={days}
            kept={(day) => day.getDate() !== missed}
            chosen={chosen}
            onChoose={setChosen}
          />
        }
        state="Backed up Nov 18, 2026, 3:00 AM"
        details={["12.4 MB"]}
      >
        <ButtonRow slim>
          <Button>Back up now</Button>
        </ButtonRow>
      </SettingState>
    </Specimen>
  );
}
