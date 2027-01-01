import { UnstyledButton } from "@mantine/core";
import { IconMinus, IconPlus } from "@tabler/icons-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import classes from "./QuantityStepper.module.css";

interface QuantityStepperProps {
  /** Filled, with the word "Quantity" before it, as one of a page's controls. */
  named?: boolean;
  value: number;
  onChange: (quantity: number) => void;
}

export function QuantityStepper({ named, value, onChange }: QuantityStepperProps) {
  const [typing, setTyping] = useState(false);
  const [digits, setDigits] = useState(String(value).length);
  const numberRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (!typing && restoreFocus.current) {
      restoreFocus.current = false;
      numberRef.current?.focus();
    }
  }, [typing]);

  function startTyping() {
    setDigits(String(value).length);
    setTyping(true);
  }

  function finishTyping(typed: string) {
    setTyping(false);
    const quantity = /^\d+$/.test(typed.trim()) ? Number(typed) : 0;
    if (quantity >= 1 && quantity !== value) onChange(quantity);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      restoreFocus.current = true;
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      restoreFocus.current = true;
      event.currentTarget.value = String(value);
      event.currentTarget.blur();
    }
  }

  return (
    <span className={classes.stepper} data-named={named || undefined}>
      {named && (
        <span aria-hidden className={classes.word}>
          Quantity
        </span>
      )}
      <UnstyledButton
        className={classes.step}
        aria-label="One fewer"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <IconMinus aria-hidden size={20} />
      </UnstyledButton>
      {typing ? (
        <input
          className={classes.typed}
          style={{ "--digits": Math.max(2, digits) } as CSSProperties}
          aria-label="Quantity"
          inputMode="numeric"
          defaultValue={value}
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDigits(event.currentTarget.value.length)}
          onBlur={(event) => finishTyping(event.currentTarget.value)}
          onKeyDown={handleKey}
        />
      ) : (
        <UnstyledButton
          ref={numberRef}
          className={classes.number}
          aria-label={`Quantity ${value}, type a number`}
          onClick={startTyping}
        >
          {value}
        </UnstyledButton>
      )}
      <UnstyledButton
        className={classes.step}
        aria-label="One more"
        onClick={() => onChange(value + 1)}
      >
        <IconPlus aria-hidden size={20} />
      </UnstyledButton>
    </span>
  );
}
