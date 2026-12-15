# Step 27, the window: progress (helper, branch step27-window)

Brief: the window's part of *Keep the pages* (switch in the bar, panel "Since the pages
were kept", marks on the page, `kept` never listed nor carried, setting `moreLines`,
guide, vitest, e2e/keeping-the-pages.mjs). The engine is the main thread's (28b42dda).

## Done
- `src/lib/pages/keeping/kept.ts`: isKept, keptIn, arePagesKept, keepPages, letPagesGo,
  keptTold (lines of the panel), givenArea.
- `keeping/Kept.svelte` (the card), `keeping/KeptMarks.svelte` (paragraphs given a line,
  laid under in a quiet colour); wired into `PagesView.svelte` (keptShown, setKept,
  one step of undo through `adjusting.change`).
- `PagesTools.svelte`: the switch, lock icon, label left out where the bar is narrow.
- `told/telling.svelte.ts` leaves `kept` out of what was adjusted by hand;
  `project/model/portable.ts` does not carry `kept` (carriedPages).
- Setting `moreLines` (settings.ts, groups.ts set `keep`, adjust.ftl en/nb).
- Words pages-keep, pages-kept-* in pages.ftl en/nb.

- Commits: 865b6d00 (the window), 4bb2ce3e (guide, vitest), ca5b2fd8 (e2e/keeping-the-pages.mjs,
  hooks `kept()` and `keptNow()` on `__glaukopisPages`).
- vitest of keeping/, portable, PagesTools pass; svelte-check clean.

- 0c2821ae: contract.generated.ts written again (moreLines, begins/given/moved); groups test passes.
- The whole vitest passes (the 17 files that do not load in a worktree run with
  `server.fs.strict: false`).

- e2e/keeping-the-pages.mjs: 17 of 18 checks pass; the one that fails is the engine's:
  after the pages are let go, page 2 is still told to have a paragraph given a line
  `why: 'kept'` (stamps unchanged, no kept adjustment left). e2e/languages.mjs 19 of 19.

## Now / next
- Done; reported to the main thread.

## Decisions
- `moreLines` is `only: 'here'` (of one place alone), -3..3, 0 called "As it comes",
  in the group *Keep together*.
- The panel hides while *everything about one thing* is open, and folds by its title.
- Why 'end' is said as "so that no line is left alone on the next page": the division's
  word is not known for sure in the window.
