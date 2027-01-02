import { Button, CopyButton } from "@mantine/core";
import { IconCopy } from "@tabler/icons-react";
import { ButtonRow } from "./ButtonRow";
import classes from "./CopyValue.module.css";

interface CopyValueProps {
  name: string;
  value: string;
}

/** A value to paste somewhere else, under its name, with copying it, in a `dl`. */
export function CopyValue({ name, value }: CopyValueProps) {
  // It exists only on HTTPS or localhost; elsewhere the value is selected by hand.
  const canCopy = "clipboard" in navigator;
  return (
    <div className={classes.copy}>
      <dt className={classes.name}>{name}</dt>
      <dd className={classes.value}>{value}</dd>
      {canCopy && (
        <CopyButton value={value} timeout={2000}>
          {({ copied, copy }) => (
            <dd className={classes.button}>
              <ButtonRow slim>
                <Button
                  aria-label={copied ? `Copied ${name}` : `Copy ${name}`}
                  leftSection={<IconCopy aria-hidden />}
                  onClick={copy}
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
              </ButtonRow>
            </dd>
          )}
        </CopyButton>
      )}
    </div>
  );
}
