# The chat of a shared document

A tab of the document pane. `ChatPanel.svelte` is the panel, `ChatField.svelte` with `field.ts`
where one writes, `ChatMessageRow.svelte` and `MessageWords.svelte` a message, and
`ReactionChips.svelte` and `ReadCircles.svelte` what others did with it. `ChatHost.svelte` stands
once in the window and tells of what arrives. `chat.svelte.ts` counts what is unread.

The messages are kept in the project (`project/model/changing/chat.ts`). What is written and not
sent is with the project on this computer (`sides/drafts.svelte.ts`).

## What must be kept

- A message is drawn from its words and marks, and never as HTML: it comes from others.
- What the field can hold is a schema of its own, lines with five marks (`chatSchema`), and not that
  of a text.
- `emoji-list.generated.ts` is written by `scripts/make-emoji-list.py`, never by hand.

Tests beside the files. Scripts: `chat`, `chat-answers`, `drafts`.
