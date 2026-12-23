import { ActionIcon, Button } from "@mantine/core";
import { IconPrinter, IconX } from "@tabler/icons-react";
import { useEffect, type ReactNode } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import { SessionCheck, type PageAudience } from "./SessionCheck";
import classes from "./PrintFrame.module.css";

interface PrintFrameProps {
  name: string;
  onClose: () => void;
  /** In place of printing at once; null leaves Print out while there is nothing to print. */
  onPrint?: (() => void) | null;
  audience?: PageAudience;
  children: ReactNode;
}

const scheme = "data-mantine-color-scheme";

/** Paper is white, so a page printed from dark mode is printed in the light colors. */
function usePrintedLight() {
  useEffect(() => {
    const root = document.documentElement;
    let shown: string | null = null;
    const beforePrint = () => {
      shown = root.getAttribute(scheme);
      root.setAttribute(scheme, "light");
    };
    const afterPrint = () => {
      if (shown) root.setAttribute(scheme, shown);
    };
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, []);
}

const printNow = () => window.print();

export function PrintFrame(props: PrintFrameProps) {
  const { name, onClose, onPrint = printNow, audience = "anyone", children } = props;
  usePrintedLight();
  return (
    <div className={classes.frame} data-frame="print">
      <header className={classes.bar}>
        <ActionIcon aria-label="Close" onClick={onClose}>
          <IconX aria-hidden />
        </ActionIcon>
        <span className={classes.name}>{name}</span>
        {onPrint && (
          <Button variant="strong" leftSection={<IconPrinter aria-hidden />} onClick={onPrint}>
            Print
          </Button>
        )}
      </header>
      <main id="content" className={classes.paper}>
        <ErrorBoundary onGoHome={onClose}>
          <SessionCheck audience={audience}>{children}</SessionCheck>
        </ErrorBoundary>
      </main>
    </div>
  );
}
