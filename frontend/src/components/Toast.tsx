import { UnstyledButton } from "@mantine/core";
import { IconAlertTriangle, IconX } from "@tabler/icons-react";
import { HoverLabel } from "./HoverLabel";
import classes from "./Toast.module.css";

interface ToastProps {
  message: string;
  actionLabel: "Undo" | "Retry" | "Print again";
  onAction: () => void;
  onDismiss?: () => void;
}

export function Toast({ message, actionLabel, onAction, onDismiss }: ToastProps) {
  return (
    <div className={classes.toast}>
      {onDismiss && <IconAlertTriangle aria-hidden className={classes.icon} />}
      <p className={classes.message}>{message}</p>
      <UnstyledButton className={classes.action} onClick={onAction}>
        {actionLabel}
      </UnstyledButton>
      {onDismiss && (
        <HoverLabel label="Close">
          <UnstyledButton className={classes.close} aria-label="Close" onClick={onDismiss}>
            <IconX aria-hidden size={20} />
          </UnstyledButton>
        </HoverLabel>
      )}
    </div>
  );
}
