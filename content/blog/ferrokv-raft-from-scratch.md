---
title: ferrokv: Raft from scratch, and two bugs that 10,000 green seeds missed
description: How I built ferrokv, a Redis-compatible store in Rust on my own Raft, and what deterministic simulation did and did not catch.
date: 2026-12-25
updated: 2026-12-26
topic: Distributed systems
---
ferrokv, a personal project of mine, is a key-value store in Rust that speaks the Redis protocol and copies every write to three or five machines with Raft. The Raft is written from scratch, with no consensus library. You can break it at [ferrokv.jagratarora.com](https://ferrokv.jagratarora.com): the five drops of black liquid on the opening screen are the real Raft code, compiled to WebAssembly. Kill the leader and the others elect a new one. This three-minute video shows the whole project, with sound and captions:

<video controls preload="metadata" playsinline poster="/videos/ferrokv-demo.jpg" src="/videos/ferrokv-demo.mp4"></video>

<figure>
<img src="/images/ferrokv-dashboard.gif" width="1072" height="620" loading="lazy" alt="The dashboard of a five-node cluster. The leader is killed and another node takes over; the killed node restarts and catches up; the new leader is cut off, the others elect a third, and then the links are healed.">
<figcaption>Five real server processes on one laptop, taking writes the whole time: kill the leader, restart it, cut the new leader off, heal. Unedited, at normal speed.</figcaption>
</figure>

Making it work when nothing goes wrong was the smaller part. Most of the effort went into finding out what happens when things do go wrong, and how far to trust the tests that say it's fine.

## A core that does nothing by itself

Raft keeps several machines in agreement by electing one leader, which puts all writes in one order and copies them to the others. A write counts once a majority has it on disk.

My Raft core has no sockets, files, threads or clock. It takes an input (a message, a clock tick, a client's write) and returns what must happen next: what to store, what to send, what to apply. etcd's Raft library has the same shape. Two programs drive that one core:

- **The server** connects it to TCP and a real disk. Any Redis client works against any node, because followers pass requests on to the leader.
- **The simulator** connects it to a fake network, a fake disk and a virtual clock, all decided by a single seed. It drops, delays, duplicates and reorders messages, cuts links in one direction, and crashes nodes in the middle of a disk write.

After every event the simulator checks Raft's five safety properties. If one breaks, the same seed replays exactly the same run, so a failure can be debugged instead of guessed at. To test the checks themselves, the core can be built with deliberate bugs, such as voting twice in one term, and each one has to be caught.

## Then a review found two bugs

With 10,000 seeds passing, a code review still found two real bugs in the core.

**The stuck follower.** A follower was halfway through receiving a snapshot when the leader died. It started its own election and kept the half-received snapshot. If the next leader's snapshot was older, the follower silently ignored every piece of it and never caught up.

**The stale read.** Raft has an optional shortcut called a lease: the other nodes promise not to elect anyone else for a while, so the leader can answer reads without asking them. My code checked that promise only for votes in a newer term. A node that had already heard of the new term, from a delayed message, gave its vote anyway, and the old leader could still answer with old data. The server doesn't use leases, so this could only happen in the core and the simulator.

I fixed both, each with a test that failed first, and then extended the simulator to go after them. It found the lease bug in 3 of 40,000 seeds. It never found the snapshot bug, not once in 200,000, so that sequence of events is now written out by hand as a test.

That's the lesson I'd keep from this project: a green run covers the situations the scenarios can reach, and says nothing about the rest.

## The bug only large values could show

A review of the server found another one. The leader deletes expired keys in batches of up to 256, and each batch is one log entry. Three keys of 6 MiB expiring together made an entry of almost 19 MB, which is more than one message between nodes may hold. It was dropped, retried and dropped again. No write could commit after it, and electing a new leader didn't help, because the entry was already in the log.

The fix is a rule, not a special case: nothing that can't be sent may enter the log.

## Breaking real processes

A simulator can't test the parts it replaces, so a second tool runs five real servers with a proxy on every link between them. It kills nodes, cuts links and slows them down while ten clients read and write. Every request and reply is recorded, and at the end a checker looks for one order of operations that explains everything the clients saw. If there is one, the history is *linearizable*: the cluster behaved like a single copy of the data.

The hard part is a request that times out. The write may have happened, may still happen, or may never happen, and the checker has to allow for all three. Guessing hides bugs or invents them.

One five-minute run recorded 39,770 operations, 414 of them with an unknown outcome. The history was linearizable. So were the other 13 runs I recorded, 232,638 operations in all.

## Can that test fail?

A test that always passes proves nothing. So I planted one bug at a time in a copy of the code and ran the same tool against it:

| Planted bug | Result |
| --- | --- |
| A follower answers reads without asking the leader | caught in the first run |
| A leader commits a write that only it has on disk | caught in the first run |
| A leader answers reads without checking that it still leads | missed in all 7 runs |

I assumed the third was missed because a leader that loses its majority steps down quickly. So I switched that off too, and three more runs still passed. The recorded history showed why: in the seconds when the old leader was wrong, only about three requests seemed to reach it, and all were writes, which got stuck. Nobody read the old value. With 40 clients instead of ten, one of two runs caught it.

The simulator does catch this kind of bug, so I rely on it there. The [full analysis](https://github.com/JagratArora1/ferrokv/blob/main/docs/ANALYSIS.md) lists every run and what they can't show: everything ran on one laptop, and nobody pulled the plug.

## Numbers

Everything here was measured on one laptop (Apple M5, 10 cores, 16 GiB, macOS) with my own load generator: 32 connections, 64-byte values, median of three ten-second runs. "Pipeline 16" means each client sends 16 requests at a time.

| Setup | Command | Pipeline | Requests/s | p50 | p99 |
| --- | --- | --- | --- | --- | --- |
| 1 node, disk sync off | SET | 1 | 162,134 | 0.19 ms | 0.33 ms |
| 1 node, disk sync on | SET | 1 | 4,498 | 7.02 ms | 11.00 ms |
| 1 node, disk sync on | SET | 16 | 86,721 | 5.39 ms | 13.77 ms |
| 3 nodes, disk sync on | SET | 1 | 1,056 | 30.00 ms | 47.12 ms |
| 3 nodes, disk sync on | SET | 16 | 17,349 | 28.61 ms | 48.20 ms |
| 3 nodes, disk sync on | GET | 1 | 91,130 | 0.33 ms | 0.73 ms |
| 3 nodes, disk sync on | GET | 16 | 1,028,747 | 0.46 ms | 1.21 ms |

The cost of a write is the disk. With sync on, macOS waits for the drive itself, and here all three nodes queue for the same drive, so three separate machines would behave differently. I haven't measured that, or Redis on the same laptop.

I also killed the leader 20 times. The next write went through after 709 ms in the median and 962 ms at worst.

## Added since the first version

- **Fuzzing.** Four fuzz targets feed generated input to the parsers, client requests, messages between nodes and log recovery. They have found nothing so far.
- **Authentication between nodes.** Nodes can prove to each other that they know a shared secret, and every message then carries a tag that shows it wasn't changed. It's optional, and nothing is encrypted, so a cluster still belongs on a private network.
- **Joint consensus.** Several voting nodes can be replaced in one step.
- **Reads from followers.** A follower can answer a read itself, after asking the leader how far it must have caught up. I haven't measured whether that makes reads faster.

ferrokv has run on macOS, and its tests also run on Linux; I haven't tried Windows. The code is [on GitHub](https://github.com/JagratArora1/ferrokv).

To try the simulator yourself, open [the full version](https://ferrokv.jagratarora.com/sim), cut off the leader, write to it, and heal the network. The write disappears, because the leader never had a majority, and no client was ever told that it succeeded.

## References

- Diego Ongaro and John Ousterhout, [In Search of an Understandable Consensus Algorithm](https://raft.github.io/raft.pdf)
- Diego Ongaro, [Consensus: Bridging Theory and Practice](https://github.com/ongardie/dissertation)
- [MIT 6.5840: Distributed Systems](https://pdos.csail.mit.edu/6.824/)
- [Porcupine](https://github.com/anishathalye/porcupine), the linearizability checker whose approach mine follows
