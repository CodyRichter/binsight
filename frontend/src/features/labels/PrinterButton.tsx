import { Button, Loader, type ButtonProps } from "@mantine/core";
import { IconPrinter } from "@tabler/icons-react";

interface PrinterButtonProps extends ButtonProps {
  print: () => void;
  printing: boolean;
}

/** Sends a label to the label printer: "Printing" with a spinner while it is on its way. */
export function PrinterButton({ print, printing, children, ...button }: PrinterButtonProps) {
  return (
    <Button
      {...button}
      aria-busy={printing}
      onClick={print}
      leftSection={printing ? <Loader size={18} aria-hidden /> : <IconPrinter aria-hidden />}
    >
      {printing ? "Printing" : children}
    </Button>
  );
}
