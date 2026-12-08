# 0159 — The folders of Snippets in the list

Date: 2026-12-01. Status: built the same day; the owner asked for the folders in the list and answered that a box is a *folder* (*mappe*) and that *Unsorted* receives unless another folder is chosen to; the rest is proposed and not yet confirmed. Stage 1 of `docs/plans/snippets-in-the-list-sorting-and-the-file-pane-in-order.md`. Changes 0103 (the column of boxes and tags at the left of the page of Snippets) and 0146 (the row of Snippets in the list, which did not unfold).

## Context

- The owner (2026-12-01): "I am wondering if the snippets pane with the boxes should not now become just folders under snippets in the project pane. […] The folders can work just the same as the boxes do now anyway, right. And we get more space on the surface." Asked whether a box is to be called a folder, with *Unsorted* the one that receives: "Yes, unless another snippet folder is chosen to receive."
- The page of Snippets had a column of its own at its left (`notebook/BoxColumn.svelte`, record 0103): *All snippets*, the boxes with their loose stacks under them, and the tags. Snippets was already the first row of the list at the left (record 0146), a row that opened the page and did not unfold, so the window showed two columns of names before anything of a snippet.
- A box is an element directly under the top of the tree of Snippets (record 0144); the box that receives is a setting of Snippets (`receiving`, record 0110).

## Decision

1. **The row of Snippets unfolds** in the list at the left (`home/SnippetsRows.svelte`, its rows made by `home/snippets-rows.ts`): under it the folders in their order, each with how many snippets it holds, and under each the stacks that lie loose in it, by name, as the column had them. It is unfolded from the start where nothing else was said; its arrow folds it away. The tree of Snippets is opened for it as the page opens it.
2. **A press on Snippets shows all snippets; on a folder, that folder; on a stack, the stack alone**, going to the page of Snippets where it is not shown. What is shown is marked in the list; where a folder or a stack is shown, the row of Snippets is marked quietly, as the project of the other side is. The column of boxes is gone, and with it the width it had (`column` of the page's setting): the page is the list or the surface, with the snippet beside it.
3. **What the column did is done in the list.** A new folder from the menu of Snippets' row (*New folder*), from the **+** on the row, and by Alt+Shift+Enter where a row of Snippets is selected, named in place at the end of the folders. A folder renamed in place by F2, two presses, or a letter typed; reordered by dragging, and by Alt+Up and Alt+Down; deleted from its menu or by Delete, asked first where it holds snippets, which go to the first; the first is never deleted and stays first. The folder that receives has the tray for its mark, and its menu makes it that one (*Snippets from outside come here*), as before. Snippets and stacks dragged onto a folder move to it, onto a stack go into it; elements dragged from a project onto a folder are copied into it, onto the row of Snippets into the folder that receives, Ctrl the other (record 0146). The keys are the list's (`home/list-keys.ts`): the list reads these rows by their `data-row` as it reads its own, and asks the rows of Snippets what its keys ask of one of them.
4. **The tags move into the filter of the page** (`notebook/TagFilter.svelte` in `FilterPopover.svelte`), first in it: each with how many snippets have it, pressed on and off, renamed in place (F2 or its menu) and removed from all snippets from its menu, by the right button or its **…**. The tags that are on count as one filter on the button; *Clear the filters* lets them go too.
5. **The word is *folder*, in Bokmål *mappe***, wherever the interface said *box*: the messages keep their names (`notebook-box-…`), and the document, the settings and the code keep `box` and `receiving`, as `note` was kept. *Unsorted* stays the name of the first folder. The guide says *folder* throughout its part on Snippets.
6. **A snippet's type is *Type***, never *kind* (the owner's word, stage 4 of the plan): `notebook-filter-kind` and `phone-kind` say *Type* in English, as they did in Bokmål.

What is not changed: a folder is still an element directly under the top, and what stands directly in Snippets is folders alone. A stack keeps its name and what it does. Choosing what is selected on the page is as before; what is selected and lies outside the folder or the stack shown is let go when another is chosen in the list.

## Chosen in the building, to be told

- **A folder shows its stacks unless it was folded by hand**, as the column always showed them; which folders were folded, and whether Snippets is unfolded, is kept on this computer (`snippetsList`, among the settings that stay). The trees of projects still unfold by hand only.
- **Only the stacks that lie loose in a folder stand in the list**, as in the column; a stack in a stack is opened from the one it lies in. A stack opened alone marks the stack at its top in the list.
- **The rows of stacks have no menu and are not renamed in the list**: a press opens a stack alone, where its menu and its name are.
- **Folders are *Folder* in the list, the folder that receives the tray**, as the column had a box and a tray; the + on the row of Snippets shows, as the menu of a row does, under the pointer.
- **A new folder made while Snippets is shown is shown**; made while a project is, it is only there, selected in the list.
- **Elements of a project dropped on a stack** are not taken: only snippets and stacks are, as in the column.
- **Shift+Tab**, which folds or unfolds the whole list, leaves Snippets as it is.
- **Ctrl+Z on a row of Snippets undoes in Snippets**, not the changes of folders and projects that Ctrl+Z undoes elsewhere in the list: a folder deleted or moved there is taken back where it was done.

## What becomes of what is there

Nothing is lost or changed in any document. The width of the column of boxes kept in the page's setting is no longer read; the page's sort is kept anew (record 0160).

## What was tried

- `home/snippets-rows.test.ts`: the folders in their order with their counts, the stacks under each by name, the keys of the rows.
- `home/SnippetsRows.svelte.test.ts`: the folders under Snippets, the first *Unsorted* with the tray; folded and unfolded and kept so; a press on Snippets, a folder and a stack showing each; the stacks of a folder folded away and kept so; a folder made, renamed by two presses and by a letter, deleted with the question first, made the one that receives, moved up and down with the first staying first.
- `notebook/TagFilter.svelte.test.ts`: the tags with their counts, on and off, renamed in place with the question first.
- The scripts, written and not run (the main thread runs them after the merge): `e2e/snippets-folders.mjs` (new), `e2e/notebook-boxes.mjs` made anew for the folders in the list, and `notebook-plugin`, `notebook-import`, `notebook-stacks`, `notebook-stack-long`, `notebook-surface`, `split-pages`, `snippets-into-map` and `window-row` mended where they pressed what is gone.

## Addendum, 2026-12-08: a press on a folder folds it, and the folder that receives says so

Asked for by the owner on 2026-12-08 (their words are in the brief of that day).

- **A press on a folder's row, its name too, unfolds it and folds it again**, as a press on a folder of projects does (`pressFolder` in `SnippetsRows.svelte`), and shows that folder on the page as before; Enter on the row does the same. A folder that holds nothing has nothing to unfold and is only shown. Two presses still rename it.
- **The entry of the menu is *Receive snippets here*** (*Motta snutter her*), and the setting *Receive snippets in* (*Motta snutter i*), in place of "Snippets from outside come here" and "come into".
- **The folder that receives is marked**: the tray in place of the folder's icon, white on the accent colour, and the word *Receives* (*Mottar*) after its name, where before only the icon differed, in the colour of the others. The name comes first: where the list is too narrow for the name and the word, the word gives way whole and the tray alone says it (it says the word to the pointer that rests on it).

Choices of the builder: the setting's label was changed with the menu's, so that the two say the same thing; the word gives way to the name, since at the list's usual width a name of a few words and the word do not both fit.
