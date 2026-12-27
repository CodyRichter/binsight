// The page is built into this file, since a browser can lose what is stored beside it
// (docs/decisions/0045-one-page-kept-for-no-connection.md).
import page from "./unreachable.html?raw";
import script from "./unreachable.js?raw";

const patience = 5000;
// What a proxy in front of Binsight answers when Binsight does not.
const gatewayStatuses = [502, 503, 504];

function builtIn(text, type) {
  return new Response(text, { headers: { "Content-Type": `${type}; charset=utf-8` } });
}

async function openPage(request) {
  const tooLate = new Promise((resolve) => setTimeout(resolve, patience));
  const answer = await Promise.race([fetch(request), tooLate]).catch(() => undefined);
  if (!answer || gatewayStatuses.includes(answer.status)) return builtIn(page, "text/html");
  return answer;
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { pathname } = new URL(event.request.url);
  if (pathname === "/unreachable.js") event.respondWith(builtIn(script, "text/javascript"));
  else if (event.request.mode === "navigate" && !/^\/(api|mcp)(\/|$)/.test(pathname)) {
    event.respondWith(openPage(event.request));
  }
});
