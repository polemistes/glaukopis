# The same on every computer

What the window knows of the synchronization between the writer's computers. The work is the core's
(`sync/` there). `sync.svelte.ts` holds how it stands and what waits, `SyncSettings.svelte` is its
section in the settings, and `limits.ts` says what a server takes.

`settings.test.ts` holds every setting of the interface to be in one of the core's two lists: those
that follow the writer, and those that stay on the computer. A new setting is entered there.

What is told when a document was written in on two computers apart is `sync/apart/`.

Tests beside the files. Scripts: `synchronization`, `phone-sync`.
