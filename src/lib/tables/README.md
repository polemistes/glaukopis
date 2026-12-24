# Tables in a text

`plugins.ts` is tables in an editor, by prosemirror-tables, with what is pasted, the keys and the
bar (`TableBar.svelte`). `views.svelte.ts` draws a table, `commands.ts` changes one, and `ask.ts`
asks for a new one, by its size or from a file. `TablePanel.svelte` is what is said of a table as a
whole. How a table looks is told by the design of the document (`figures/table-look.ts`).

`same-cells.ts` keeps the cells of the shared document the same as those of the editor, whatever is
done. **Do not take it out**: what is said on the pages of one column, row or cell is tied to those
(`project/model/table-parts.ts`), and would come to stand at another.

The caption is a paragraph before the table and no part of it (`editor/base/captions.ts`). The bar is not shown while the
cursor is in it.

Tests beside the files. Scripts: `tables`, `tables-adjusted`, `tables-moved`, `captions`.
