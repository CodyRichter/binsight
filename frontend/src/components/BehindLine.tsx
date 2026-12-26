import { IconPlugConnectedX } from "@tabler/icons-react";
import { useBehind } from "@/lib/api/useBehind";
import classes from "./BehindLine.module.css";

/** Says that Binsight stopped answering, above a page that still shows what it last read. */
export function BehindLine() {
  if (!useBehind()) return null;
  return (
    <p role="status" className={classes.line}>
      <IconPlugConnectedX aria-hidden size={16} />
      Can't reach Binsight. Showing what was last loaded.
    </p>
  );
}
