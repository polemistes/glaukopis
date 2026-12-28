# Working together

`connection.svelte.ts` keeps a project in touch with its server, by the protocol of Yjs.
`sharing.svelte.ts` holds how the open project is shared. `SharePanel.svelte` and
`JoinDialog.svelte` are the windows, `Presence.svelte` who else is there. The server is
`crates/server/`.

## What must be kept

- What others send in a later form of the texts than this version knows is not taken in: the editor
  would take out of the project, for everyone, what it does not know (`project/model/form.ts`).
- What an earlier version wrote is brought into shape as a joined project arrives, in the same moment, before any of it is shown
  (`#arrived` in `sharing.svelte.ts`), and is kept as it stood. The others are given it so, and those who have that version are let go.
- Without its server a project is worked on as any other, and what was written is brought along
  after.
- The token is the core's, and is never in the window.
- Nothing personal is sent but what the writer has put into the document and the name they work
  under.

Tests beside the files. Scripts: `sharing`, `later-form-shared`, `history-sharing`,
`file-too-large`.
