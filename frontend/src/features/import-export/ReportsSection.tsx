import { Button } from "@mantine/core";
import { Link } from "react-router";
import { ListSection } from "@/components/ListSection";
import { SettingRow } from "@/components/SettingRow";

/** The Settings section opening the insurance list, for every signed-in role. */
export function ReportsSection() {
  return (
    <ListSection title="Reports">
      <SettingRow name="Insurance list">
        <Button component={Link} to="/insurance">
          Open
        </Button>
      </SettingRow>
    </ListSection>
  );
}
