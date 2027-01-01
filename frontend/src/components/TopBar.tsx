import { Button, Input } from "@mantine/core";
import { IconArrowLeft, IconPlus, IconScan, IconSearch, IconX } from "@tabler/icons-react";
import { useEffect, useRef } from "react";
import { IconButton } from "./IconButton";
import classes from "./TopBar.module.css";

interface TopBarProps {
  wide: boolean;
  onBack?: () => void;
  search: { query: string; onChange: (query: string) => void };
  onScan?: () => void;
  onAdd?: () => void;
}

export function TopBar({ wide, onBack, search, onScan, onAdd }: TopBarProps) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (field.current && field.current.value !== search.query) {
      field.current.value = search.query;
    }
  }, [search.query]);
  const clearSearch = () => {
    if (field.current) field.current.value = "";
    field.current?.focus();
    search.onChange("");
  };
  const clear = search.query && (
    <span className={classes.clear}>
      <IconButton label="Clear search" onClick={clearSearch}>
        <IconX aria-hidden size={20} />
      </IconButton>
    </span>
  );
  return (
    <div className={classes.bar}>
      {onBack && (
        <IconButton className={classes.edge} label="Back" onClick={onBack}>
          <IconArrowLeft aria-hidden />
        </IconButton>
      )}
      <div
        className={classes.search}
        data-search
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            field.current?.focus();
          }
        }}
      >
        <Input
          type="search"
          aria-label="Search"
          placeholder="Search"
          ref={field}
          defaultValue={search.query}
          onChange={(event) => search.onChange(event.currentTarget.value)}
          leftSection={<IconSearch aria-hidden size={20} />}
          rightSection={clear}
          rightSectionPointerEvents="all"
        />
      </div>
      {wide ? (
        <>
          {onScan && (
            <Button variant="quiet" leftSection={<IconScan aria-hidden />} onClick={onScan}>
              Scan
            </Button>
          )}
          {onAdd && (
            <Button variant="accent" leftSection={<IconPlus aria-hidden />} onClick={onAdd}>
              Add
            </Button>
          )}
        </>
      ) : (
        onScan && (
          <IconButton className={classes.edge} label="Scan" onClick={onScan}>
            <IconScan aria-hidden />
          </IconButton>
        )
      )}
    </div>
  );
}
