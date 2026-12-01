/**
 * The tools of the phone's own at the end of the row of tools over its
 * keyboard (record 0163): a picture or a file chosen with the system's
 * picker, and a photograph taken with the phone's camera. The tools of the
 * text are the row's of every place a text is written in
 * (`editor/WritingTools.svelte`).
 */

/** Where a file taken into a text came from: the system's picker, or the phone's camera. */
export type FileTool = 'file' | 'photograph';
