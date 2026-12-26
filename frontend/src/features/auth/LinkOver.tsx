import { Button, Stack, Text, Title } from "@mantine/core";
import { useNavigate } from "react-router";
import { ButtonRow } from "@/components/ButtonRow";
import { GateFrame } from "@/components/GateFrame";

/** Where a password link opens once it was used, replaced or expired. */
export function LinkOver() {
  const navigate = useNavigate();
  return (
    <GateFrame>
      <Stack gap="sm">
        <Title order={2}>This link no longer works</Title>
        <Text size="md" c="dimmed">
          Ask an admin for a new one.
        </Text>
        <ButtonRow>
          <Button onClick={() => navigate("/")}>Open Binsight</Button>
        </ButtonRow>
      </Stack>
    </GateFrame>
  );
}
