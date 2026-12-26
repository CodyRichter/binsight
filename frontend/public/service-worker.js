// Keeps the unreachable page and nothing else (docs/decisions/0045-one-page-kept-for-no-connection.md).
const kept = "unreachable";
const files = ["/unreachable.html", "/unreachable.js"];
const patience = 5000;
// What a proxy in front of Binsight answers when Binsight does not.
const gatewayStatuses = [502, 503, 504];

async function keepFiles() {
  const cache = await caches.open(kept);
  await cache.addAll(files.map((file) => new Request(file, { cache: "no-cache" })));
}

async function openPage(event) {
  const tooLate = new Promise((resolve) => setTimeout(resolve, patience));
  const answer = await Promise.race([fetch(event.request), tooLate]).catch(() => undefined);
  if (!answer || gatewayStatuses.includes(answer.status)) return caches.match(files[0]);
  // Read again with each page, so an upgrade's copy replaces the one kept.
  event.waitUntil(keepFiles());
  return answer;
}

async function keptFile(request) {
  return (await caches.match(request)) ?? fetch(request);
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(keepFiles());
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { pathname } = new URL(event.request.url);
  if (pathname === files[1]) event.respondWith(keptFile(event.request));
  else if (event.request.mode === "navigate" && !/^\/(api|mcp)(\/|$)/.test(pathname)) {
    event.respondWith(openPage(event));
  }
});
