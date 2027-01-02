import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { api } from "@/lib/api/client";
import { showToast } from "@/lib/toast";
import type { components } from "@/types/api.generated";

type PrintAddress = components["schemas"]["PrintAddress"];
type PrintedLabel = components["schemas"]["PrintedLabel"];
type PrinterCheck = components["schemas"]["PrinterCheck"];

const printAddressKey = ["labels", "print-address"] as const;
const printerCheckKey = ["labels", "printer"] as const;

const printAddressQuery = {
  queryKey: printAddressKey,
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    api.get<PrintAddress>("/api/labels/print-address", signal),
};

const printerCheckQuery = {
  queryKey: printerCheckKey,
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    api.get<PrinterCheck>("/api/labels/printer", signal),
};

/** Where labelqueue is, which prints labels; null until an admin sets it up. Asked only when `needed`. */
export function usePrintAddress(needed = true) {
  return useQuery({ ...printAddressQuery, enabled: needed });
}

/** Whether labelqueue answers now, asked again each time it is shown, and only when `needed`. */
export function useCheckPrinter(needed: boolean) {
  return useQuery({ ...printerCheckQuery, enabled: needed });
}

/** What is wrong with the label printer, for the Settings pane; nothing when it is fine or not set up. */
export function usePrinterTrouble(): string | undefined {
  const fromFrame = { throwOnError: false };
  const saved = useQuery({ ...printAddressQuery, ...fromFrame }).data?.print_address;
  const check = useQuery({ ...printerCheckQuery, ...fromFrame, enabled: Boolean(saved) });
  return saved && check.data?.connected === false ? "Can't reach" : undefined;
}

function sendPrintAddress(address: string | null): Promise<PrintAddress> {
  return api.patch<PrintAddress>("/api/labels/print-address", { print_address: address });
}

function useShowSaved(): (saved: PrintAddress) => void {
  const queryClient = useQueryClient();
  return (saved) => {
    queryClient.setQueryData(printAddressKey, saved);
    // An address is saved only once labelqueue has answered there.
    queryClient.setQueryData<PrinterCheck>(printerCheckKey, {
      connected: saved.print_address !== null,
    });
  };
}

/** Connects labelqueue at the address typed; refused when it does not answer there. */
export function useConnectPrinter() {
  return useMutation({ mutationFn: sendPrintAddress, onSuccess: useShowSaved() });
}

/** Removes the label printer; Undo connects it again at the address it had. */
export function useRemovePrinter(address: string): () => void {
  const showSaved = useShowSaved();
  const { mutate } = useMutation({
    mutationFn: sendPrintAddress,
    onSuccess: (saved) => {
      showSaved(saved);
      if (saved.print_address === null) {
        showToast({ message: "Removed the label printer", onUndo: () => mutate(address) });
      }
    },
    onError: (error, sent) => showToast({ message: error.message, onRetry: () => mutate(sent) }),
  });
  return () => mutate(null);
}

/**
 * Sends a location's label to the printer. While it is on its way `printing` is true; once printed,
 * `onPrinted` runs and a toast confirms it, because the printer is usually somewhere else.
 */
export function usePrintLabel(code: string, onPrinted: () => void = () => undefined) {
  const sending = useRef(false);
  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post<PrintedLabel>(`/api/labels/${encodeURIComponent(code)}/print`),
    onSettled: () => {
      sending.current = false;
    },
    onSuccess: () => {
      onPrinted();
      showToast({ message: `Printed ${code}`, onPrintAgain: print });
    },
    onError: (error) => showToast({ message: error.message, onRetry: print }),
  });
  function print() {
    // One label per press: a second tap, or a toast action, while one is on its way does nothing.
    if (sending.current) return;
    sending.current = true;
    mutate();
  }
  return { print, printing: isPending };
}
