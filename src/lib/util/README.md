# Small helpers

Without state and without the interface: ids, names of files, bytes and base64, times and counts in
words, numbers as letters and in Roman, colours, what two lists have in common (`common.ts`), the log of the page
(`page-log.ts`), and how the time of some work grows
(`growth.ts`, for tests).

`worker-client.ts` is the one way a worker is asked. A worker that fails or stalls fails what was
asked of it, and the next question goes to one begun anew. `fake-worker.ts` stands for one in the
tests.

What needs the interface goes to `ui/`, and what knows of documents higher up.
