import { showToast } from "@/lib/toast";

function loaded(image: HTMLImageElement): Promise<void> {
  const failed = image.complete && image.naturalWidth === 0;
  if (failed) image.setAttribute("src", image.src);
  return image.decode();
}

/** Prints once every label has loaded, so none comes out blank. */
export function printLabels(sheet: HTMLElement | null): void {
  const images = [...(sheet?.querySelectorAll<HTMLImageElement>("[data-selected] img") ?? [])];
  const waiting = images.filter((image) => !image.complete || image.naturalWidth === 0);
  // Safari prints without asking only straight from the tap, so nothing waits that need not.
  if (waiting.length === 0) {
    window.print();
    return;
  }
  Promise.all(waiting.map(loaded)).then(
    () => window.print(),
    () => showToast({ message: "A label didn't load", onRetry: () => printLabels(sheet) }),
  );
}
