import { Combobox } from "@mantine/core";
import { useContext, useEffect, useId, type ReactNode } from "react";
import { NamePickerContext } from "./NamePicker";

interface PickRowsProps {
  className?: string;
  children: ReactNode;
}

/** The rows a question or a sheet is answered from: a search field's options, or a plain list. */
export function PickRows({ className, children }: PickRowsProps) {
  const id = useId();
  const setListId = useContext(NamePickerContext);
  useEffect(() => {
    setListId?.(id);
    return () => setListId?.(null);
  }, [setListId, id]);
  if (!setListId) return <ul className={className}>{children}</ul>;
  return (
    <Combobox.Options id={id} className={className} aria-label="Matches">
      {children}
    </Combobox.Options>
  );
}
