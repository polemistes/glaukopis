# Help

The user's guide (`docs/guide.md`) in a window over the view. **It is not offered for now**: the
switch `HELP_OFFERED` in `shell/help-ui.svelte.ts` is off. Everything is kept and tested, and the
switch is not turned on without the owner's word.

`HelpView.svelte` is the window, `open.ts` opens it at the part about where one is (`where.ts`),
`guide.ts` has the guide in chapters and searches it, and `markdown.ts` reads what the guide is
written in and nothing more. A test holds that reader to the whole guide: what the guide begins to
use, the reader must learn.

Script: `help`.
