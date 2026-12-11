/**
 * What the phone collects, put into its own inbox from the files its page
 * sent in pieces, before the page makes it a document
 * (`docs/plans/the-inbox-on-the-phone.md`; `phone/making.ts`). Mirrors
 * `src-tauri/src/commands/collected.rs`.
 */

import { call } from './backend';

/**
 * Takes files the page sent in pieces (`notebookTakePiece`) into one thing:
 * photographs of the app's camera, or pictures and files chosen. Gives its id.
 */
export const collectedTake = (files: { ticket: string; name: string }[], camera: boolean) =>
  call<string>('collected_take', { files, camera });
