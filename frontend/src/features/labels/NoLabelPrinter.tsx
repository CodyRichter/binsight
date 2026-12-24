import { Button, Stack } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { ButtonRow } from "@/components/ButtonRow";
import { SettingState } from "@/components/SettingState";
import { LabelPrinterForm } from "./LabelPrinterForm";

const labelqueueRepository = "https://github.com/CodyRichter/labelqueue";

/** Before a label printer is set up: how to get labelqueue, and how to connect it. */
export function NoLabelPrinter({ picture }: { picture: ReactNode }) {
  const [settingUp, setSettingUp] = useState(false);
  return (
    <SettingState picture={picture} state="Not set up">
      <Stack gap="lg">
        <ButtonRow slim>
          <Button aria-expanded={settingUp} onClick={() => setSettingUp(!settingUp)}>
            Set up
          </Button>
          <Button
            component="a"
            href={labelqueueRepository}
            target="_blank"
            rel="noreferrer"
            variant="quiet"
            leftSection={<IconExternalLink aria-hidden />}
          >
            Get labelqueue
          </Button>
        </ButtonRow>
        {settingUp && <LabelPrinterForm label="Set up" onClose={() => setSettingUp(false)} />}
      </Stack>
    </SettingState>
  );
}
