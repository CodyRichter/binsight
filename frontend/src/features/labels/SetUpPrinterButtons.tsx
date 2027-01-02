import { Button } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";

const labelqueueRepository = "https://github.com/CodyRichter/labelqueue";

interface SetUpPrinterButtonsProps {
  /** Whether the form that asks for its address is open. */
  changing: boolean;
  onChanging: () => void;
}

/** Before a label printer is set up: connecting labelqueue, and where to get it. */
export function SetUpPrinterButtons({ changing, onChanging }: SetUpPrinterButtonsProps) {
  return (
    <>
      <Button variant="strong" aria-expanded={changing} onClick={onChanging}>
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
    </>
  );
}
