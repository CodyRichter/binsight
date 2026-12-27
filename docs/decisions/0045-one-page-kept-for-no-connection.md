# 0045: The browser keeps one page, for when Binsight can't be reached

Status: Accepted

## Context

Binsight answers only on the home network or over a VPN, and is often opened
away from both. Opening it or scanning a label then showed the browser's own
error page, which doesn't say what to do.

The open app did badly too. A refresh with no answer took away a page that
had already loaded. A page whose code had not been read yet said "Something
went wrong". With the device itself offline, a change was neither stored nor
put back.

## Decision

- A service worker keeps the unreachable page and its script, and nothing
  else. It asks Binsight first for every page, and shows the unreachable page
  when there is no answer in five seconds, or when a proxy answers that
  Binsight is down.
- The address stays as it was, so what was asked for opens once Binsight
  answers.
- The open app keeps what it has loaded, and says in one line that it is
  behind. With nothing of a page to show, the same screen as the kept page
  covers the whole window, with "Try again" as its only button.
- Both ask again every five seconds while they are on screen, and when they
  come back to it.
- A change that gets no answer is always refused and put back, never held.

## Why

- Only a service worker can answer when the server can't.
- The page is built into the service worker's own file. Kept beside it, in the
  browser's storage, the page could be lost while the service worker stayed,
  and Safari then showed its own error.
- Keeping the app's own files too would mean an old version running against a
  newer backend, with no data to show in it.
- Working without a connection stays under LATER. No inventory is stored on
  the device.

## Cost

- The page is kept on the first visit, so a browser that has never reached
  Binsight still shows its own error. On an iPhone, Safari and the installed
  app each need a visit.
- A browser may drop what it keeps for a site that is not visited for a while.
- Service workers need `https`, or `localhost`.
- The page can't use the app's files, so it repeats a few colors and sizes
  and uses the device's own font.
- Removing this later takes a service worker that unregisters itself, since
  browsers keep the one they have.
