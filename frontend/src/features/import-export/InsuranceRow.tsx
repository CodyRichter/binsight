import { Button } from "@mantine/core";
import { IconFileText } from "@tabler/icons-react";
import { Link } from "react-router";
import { countWords } from "@/components/countWords";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { useInsuranceList } from "./usePrintPages";

/** The insurance list, with how much is on it. */
export function InsuranceRow() {
  const list = useInsuranceList(undefined).data;
  return (
    <MarkRow
      mark={
        <Mark>
          <IconFileText size={20} />
        </Mark>
      }
      name="Insurance list"
      detail={list && countWords(list.item_count, "item")}
    >
      <Button component={Link} to="/insurance" aria-label="Open insurance list">
        Open
      </Button>
    </MarkRow>
  );
}
