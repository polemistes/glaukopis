# Comments

`CommentsPanel.svelte` is the tab of the document pane, `marks.ts` the marks in an editor and in
drawn text, and `ui.svelte.ts` how the panel is asked for a thread. The threads are kept in the
project (`project/model/threads.ts`, `project/model/changing/comments.ts`), and what is written and
not sent on this computer (`sides/unsent.ts`).

- A passage is known by two places in the shared text that follow it through every change; where its
  words are written anew, as the rest of a paragraph that is divided is, the places are too
  (`project/model/renewed.ts`). The text itself is not touched.
- Marks are decorations. Nothing that is printed is made from them.
- A thread is read by its element, so that writing in one does not draw all of them again.

Tests beside the files. Scripts: `comments`, `drafts`.
