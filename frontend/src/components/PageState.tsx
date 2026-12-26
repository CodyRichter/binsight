import { Button } from "@mantine/core";
import { useEffect, useState, type ReactNode } from "react";
import { EmptyState } from "./EmptyState";
import { Unreachable } from "./Unreachable";
import { unreachableWords } from "./unreachableWords";
import classes from "./PageState.module.css";

interface EmptyMessage {
  statement: string;
  fact?: string;
  action?: ReactNode;
}

export type PageStatus = "ready" | "loading" | "unreachable" | "notFound" | "empty";

interface PageStateProps {
  status: PageStatus;
  standalone?: boolean;
  /** One part of a page that has more to show, so it does not take over the screen when unreachable. */
  part?: boolean;
  /** What shows while loading, in place of words. */
  shapes?: ReactNode;
  onRetry?: () => void;
  empty?: EmptyMessage;
  notFound?: EmptyMessage;
  children?: ReactNode;
}

function fallbackMessage(props: PageStateProps, timedOut: boolean): EmptyMessage | null {
  switch (props.status) {
    case "loading":
      return timedOut ? { statement: "Still loading" } : null;
    case "unreachable":
      return {
        ...unreachableWords,
        action: props.onRetry && <Button onClick={props.onRetry}>Try again</Button>,
      };
    case "notFound":
      return props.notFound ?? null;
    case "empty":
      return props.empty ?? null;
    default:
      return null;
  }
}

export function PageState(props: PageStateProps) {
  const { status, standalone = false, shapes, children } = props;
  const [timedOut, setTimedOut] = useState(false);
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    setWaited(true);
    const timer = window.setTimeout(() => setTimedOut(true), 1000);
    return () => {
      window.clearTimeout(timer);
      setTimedOut(false);
    };
  }, [status]);

  if (status === "ready") {
    if (!shapes) return <>{children}</>;
    return <div className={waited ? classes.arrived : undefined}>{children}</div>;
  }
  if (status === "loading" && shapes) return <>{shapes}</>;
  if (status === "unreachable" && !props.part) return <Unreachable onRetry={props.onRetry} />;
  const message = fallbackMessage(props, timedOut);
  return message ? <EmptyState {...message} standalone={standalone} /> : null;
}
