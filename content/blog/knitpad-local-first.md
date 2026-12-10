---
title: knitpad: a local-first notes app that merges offline edits
description: How I built knitpad, a collaborative notes and kanban app that works fully offline and merges every device's edits with CRDTs, and what property tests, browser tests and benchmarks showed.
date: 2026-12-09
topic: Web
---
Most collaborative apps keep the truth on a server. The browser shows a copy, and when the network drops the app goes read-only, or worse, accepts edits it later throws away. knitpad, a personal project of mine, turns that around. Every device keeps a full copy of its notes and boards, edits it instantly, saves it locally and syncs changes whenever there is a connection. Two people can rewrite the same paragraph on a plane and on a train, and when they land both copies end up identical, with no "conflict" dialog and nothing lost. You can try it at [knitpad.jagratarora.com](https://knitpad.jagratarora.com): it works with no account, and an account is only needed to sync or share.

<figure>
<video controls preload="metadata" playsinline poster="/videos/knitpad-demo.jpg" src="/videos/knitpad-demo.mp4"></video>
<figcaption>A two-minute demo with sound, recorded by a script against the live site: the owner on the left, a guest with an edit link on the right. The voice is a local text-to-speech voice reading the captions, and the source code is on <a href="https://github.com/JagratArora1/knitpad">GitHub</a>.</figcaption>
</figure>

This post covers how it works, how I tested the claim that copies always converge, what the numbers were, and what didn't work.

## How it works

Each note and each board is a Yjs document. Yjs is a CRDT, a data structure whose edits can be applied in any order, any number of times, and still give every copy the same result. That property is what makes offline editing safe: there is no merge step that can fail, because there is nothing to resolve.

- **In the browser:** React 19 and TipTap (ProseMirror) for the editor, bound to the Yjs document. Every document is saved to IndexedDB as you type, and a service worker caches the app, so it opens and works with the network off.
- **The sync server:** Hocuspocus on Node 24. It relays Yjs updates between devices and stores each document's state, in SQLite during development and in Postgres (Neon) in production. It never decides who wins: it only forwards and stores. It runs on one Fly.io machine; the web app is a static site on Vercel.
- **Accounts and permissions:** the server checks every WebSocket connection with a short-lived signed token and looks up the person's role in that workspace. Viewers get read-only connections, so the server drops their changes rather than trusting the UI to hide the buttons. Share links grant view or edit, expire, and are stored only as hashes.

Some data needs more care than text. A kanban card that two people move at once must end up in exactly one column. If cards were items in per-column arrays, a move would be a delete plus an insert, and two concurrent moves could duplicate the card. So each card stores its column and a fractional position as fields, and the board is sorted on read. Two concurrent moves then become two writes to the same field, and one of them wins.

## Proving convergence

"CRDTs converge" is true of the data structure. Whether a whole app converges is a different question: the editor, the undo manager and my own code all sit on top. So most of the work went into testing it.

- **Property tests:** with fast-check, two to four copies receive random edits while a simulated network drops, reorders and duplicates messages. At the end, every copy must be identical. Each suite runs 200 random scenarios in CI. Suites cover raw Yjs, real TipTap editors (typing, deleting, formatting, splitting and joining blocks, headings and lists) and boards (creating, moving, renaming and deleting cards and columns, with random undo, redo and version restores).
- **Browser tests:** in Playwright, three browsers edit one note offline with overlapping changes and reconnect in random order. A second run kills and restarts the sync server while they are offline. On pull requests that touch sync, storage or the editor, CI runs this ten times with no retries.

The property tests found real bugs that the hand-written tests had missed.

1. **A remote change could reset someone's headings.** TipTap has a rule that turns every block into a plain paragraph when a document is fully selected and left empty. A particular remote change met those conditions, so one person's editor showed paragraphs where everyone else had headings. Their next keystroke would have written the loss to every copy. The fix marks changes that come from Yjs so the rule skips them; the counterexample is now a regression test.
2. **Board undo with Yjs's defaults lost cards.** Undoing a move that had won over a concurrent move emptied the card's column. Undoing a delete after someone else moved the card brought it back with only its title. With the default settings, the property failed in all ten runs. One undo-manager option fixes both: undo becomes an ordinary write, so it converges like any other edit. The same tests also hit a crash inside Yjs itself, which another setting avoids. A test pins each setting, and fails without it.

Undo is per person: your undo takes back your own changes, never a collaborator's. Restoring an old version is a forward edit, so it syncs like any other change and one undo takes it back.

## Numbers

Every number below comes from a results file in the repository, with the machine it ran on (a laptop with an Intel Core i5-10310U and 16 GB of RAM, unless noted).

| What | Result |
| --- | --- |
| Remote edit latency, localhost, 1,000 edits | p50 1.578 ms, p95 3.162 ms |
| Same, 50 clients all editing at once | p95 88.9 ms (2 clients: 5.1 ms) |
| Remote edit latency, live site, browser to browser | p50 356.7 ms, p95 468.5 ms |
| Catching up after 2,000 missed edits | p50 107.9 ms, p95 218.2 ms |
| A 1,000-block note: open, keystroke p95 | 681 ms median, 23.3 ms |
| A 10,000-block note: open, keystroke p95 | 2.56 s median, 134.7 ms |
| Search over 10,000 chunks, query embedding included | p95 93.3 ms |
| Initial JavaScript, gzipped | 180.7 kB (budget 200 kB, enforced in CI) |
| Accessibility (axe), light and dark | 0 violations in 26 states, enforced in CI |
| Screen reader (NVDA 2026.3), live site | All 11 checklist items announced; 2 problems found and fixed |

The 10,000-block note misses both of my targets (1.5 s to open, 50 ms per keystroke). The editor renders the whole document, and fixing that would mean a paged editor or a different one. The numbers are published as they are.

## Search that never leaves the device

Search finds notes by meaning, not just matching words. A small embedding model (snowflake-arctic-embed-xs, 22 million parameters, int8) runs in a Web Worker on WebAssembly. Only the blocks that changed are embedded again, and the vectors are stored in IndexedDB. The model is served from knitpad's own domain, so no request ever carries note text or a query. A Playwright test searches, searches again with the network off, and fails if any request carries text.

I measured WebGPU too. On this laptop's integrated GPU it only won on long batches. Start-up, single queries and the download size (19.9 MB against 49.1 MB) all favoured WebAssembly, so the app ships WebAssembly. On a 28-question set I wrote for the project, the right note was in the top five every time. That's a sanity check on my own data, not a benchmark.

## Deploying it

The sync server runs on one Fly.io machine in Virginia, and it stops when nobody is connected. A second machine would split the people editing one document between two servers, which would need a shared message bus that a demo doesn't need. When the machine has been asleep, the first connection waits a few seconds; the client already retries, so this only slows the first sync.

A production test runs against the live site: two browsers sign in to a throwaway account, edit live, edit the same paragraph offline, reconnect and must end identical, and then the account deletes itself. Both browsers ran on my PC in India and the server is in Virginia, so each edit crossed that distance twice. That is why the median is 356.7 ms against 1.578 ms on localhost: the gap is distance, not the server. A machine nearer its users would close most of it. Accounts and documents are in Neon Postgres. The session cookie needs the API and the app on the same site, so the server has its own name under jagratarora.com rather than a fly.dev address.

Deleting an account was harder than it looked. The obvious order, delete the rows and then disconnect everyone, brings the data back: an open document saves itself again when its last connection closes. So the server first stops saving that workspace's documents, then closes the connections. It waits until the documents have left memory and running saves have finished, and only then deletes them. A test deletes an account while a guest is still connected and checks that every row is gone.

## Listening with a screen reader

axe checks the markup, but not what a blind user actually hears. So NVDA, the free Windows screen reader, went through the app on the live site. It was driven by Guidepup, which presses keys the way a user does and records every phrase NVDA speaks. The checklist covered the start page, the sidebar, a new note, the editor, the sync status, moving a board card with the keyboard, version history, sharing, search, a view-only note and sign-in errors. NVDA announced each one correctly: for example "Notes, navigation landmark, list, with 1 item, Trip plan, link, current page", and "Dropped Ship it in column Done, position 1 of 1."

It also caught two problems that every other test had passed:

- **"Version restored" was never spoken.** Closing the history dialog moves focus back to its button, and NVDA cancels whatever it was about to say when focus moves. The message now appears half a second after the dialog closes, and NVDA reads it.
- **Moving a card was too talkative.** NVDA read the card's full instructions again after every arrow key. While a card is lifted, it now says only the new position.

The run is a machine listening, not a person, and only in Chrome. Everything NVDA said is saved in the repository with the results.

## What didn't work

- **Large documents.** The 10,000-block targets were missed, as above. Lazy-loading the note and board pages kept the first load small, but the editor itself is the limit.
- **Yjs's defaults.** For boards, the default undo settings lose data under concurrency. The tests found it; nothing in the documentation warned me.
- **Clicks during page transitions.** A click within about 300 ms of a route change is lost to the browser's view transition. It's rare, documented, and not fixed.

## What's next

The plan is complete. The next things I'd build are a paged editor for very large notes, and re-keying for board positions, which grow by about one character for every fifteen cards added at the same end of a column.
