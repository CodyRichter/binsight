import { Button, getDefaultZIndex, Modal, Text } from "@mantine/core";
import { BrandMark } from "./BrandMark";
import { unreachableWords } from "./unreachableWords";
import classes from "./Unreachable.module.css";

/** Covers the whole screen, bars and toasts too, in place of a page Binsight did not answer for. */
export function Unreachable({ onRetry }: { onRetry?: () => void }) {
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
          <BrandMark size={56} />
          <Modal.Title className={classes.title}>{unreachableWords.statement}</Modal.Title>
          <Text size="md" c="dimmed">
            {unreachableWords.fact}
          </Text>
          {onRetry && (
            <Button mt="xl" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      </Modal.Content>
    </Modal.Root>
  );
}
