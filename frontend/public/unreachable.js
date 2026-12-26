const secondsBetween = 5;
// Most refusals come at once; the asking still has to be seen.
const shortestAsk = 900;
const gatewayStatuses = [502, 503, 504];

const bin = document.querySelector("svg");
const dots = [...document.querySelectorAll("i")];
let waited = 0;
let counting;

function show(seconds) {
  waited = seconds;
  dots.forEach((dot, second) => dot.toggleAttribute("data-passed", second < seconds));
  bin.toggleAttribute("data-open", seconds === secondsBetween);
}

async function isAnswering() {
  const signal = AbortSignal.timeout(secondsBetween * 1000);
  const answer = await fetch("/api/health", { cache: "no-store", signal }).catch(() => undefined);
  return answer !== undefined && !gatewayStatuses.includes(answer.status);
}

async function ask() {
  if (waited === secondsBetween) return;
  clearInterval(counting);
  show(secondsBetween);
  const seen = new Promise((resolve) => setTimeout(resolve, shortestAsk));
  if (await isAnswering()) {
    location.reload();
    return;
  }
  await seen;
  count();
}

function count() {
  show(0);
  counting = setInterval(() => {
    if (document.hidden) return;
    if (waited + 1 === secondsBetween) ask();
    else show(waited + 1);
  }, 1000);
}

document.querySelector("button").addEventListener("click", ask);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) ask();
});
count();
