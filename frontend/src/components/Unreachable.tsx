import { Button, getDefaultZIndex, Modal, Text } from "@mantine/core";
import { secondsBetween, useAskingAgain } from "@/lib/api/useAskingAgain";
import { BrandMark } from "./BrandMark";
import { unreachableWords } from "./unreachableWords";
import classes from "./Unreachable.module.css";

const seconds = Array.from({ length: secondsBetween }, (_, second) => second);

interface UnreachableProps {
  /** Reads the page again, once Binsight has answered. */
  onRetry?: () => void;
}

/** Covers the whole screen, bars and toasts too, in place of a page Binsight did not answer for. */
export function Unreachable({ onRetry }: UnreachableProps) {
  const { waited, asking, askNow } = useAskingAgain(onRetry);
  return (
    <Modal.Root
      opened
      fullScreen
      closeOnEscape={false}
      onClose={() => undefined}
      transitionProps={{ duration: 0 }}
      zIndex={getDefaultZIndex("max")}
    >
      <Modal.Content className={classes.cover} radius={0}>
        <div className={classes.screen}>
          <BrandMark size={72} open={asking} />
          <Modal.Title className={classes.title}>{unreachableWords.statement}</Modal.Title>
          <Text size="md" c="dimmed">
            {unreachableWords.fact}
          </Text>
          <div className={classes.again}>
            <Button onClick={askNow}>Try again</Button>
            <span role="img" aria-label="Tries again every 5 seconds" className={classes.wait}>
              {seconds.map((second) => (
                <span
                  key={second}
                  className={classes.second}
                  data-passed={second < waited || undefined}
                />
              ))}
            </span>
          </div>
        </div>
      </Modal.Content>
    </Modal.Root>
  );
}
