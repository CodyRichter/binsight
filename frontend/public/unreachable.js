const askAgainAfter = 5000;

async function openOnceAnswered() {
  if (document.hidden) return;
  const signal = AbortSignal.timeout(askAgainAfter);
  const answer = await fetch("/api/health", { cache: "no-store", signal }).catch(() => undefined);
  if (answer?.ok) location.reload();
}

document.querySelector("button").addEventListener("click", () => location.reload());
document.addEventListener("visibilitychange", openOnceAnswered);
setInterval(openOnceAnswered, askAgainAfter);
