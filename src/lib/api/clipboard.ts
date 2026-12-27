import { call } from './backend';

/**
 * A picture that is pasted: the file's name (empty for a picture copied as
 * one), its type, and its bytes in base64; or, for a file copied in a file
 * manager, where it is, and no bytes, since it is taken in from there.
 */
export interface PastedPicture {
  name: string;
  mime: string;
  data: string;
  path: string | null;
}

/** What the clipboard holds, read by the Rust side. */
export interface Pasted {
  text: string | null;
  html: string | null;
  /** A picture copied as one, and the files of pictures copied in a file manager. */
  pictures: PastedPicture[];
  /** The other files copied in a file manager, by where they are. */
  files: string[];
  /** The address it was copied from, where the program that holds the clipboard says one: Firefox says the site, not the page. */
  url: string | null;
}

/** The clipboard, or with `primary` the text last selected anywhere, which the middle button pastes. */
export const clipboardRead = (primary: boolean) => call<Pasted>('clipboard_read', { primary });

/** Puts words on the clipboard, as text and as HTML just as it is given. Whether it was done: on Linux; elsewhere the page copies them itself. */
export const clipboardText = (text: string, html: string) =>
  call<boolean>('clipboard_text', { text, html });

/**
 * Puts files of the store on the clipboard, by their hashes, as a file
 * manager copies files, and one picture as a picture too. Whether it was
 * done: on Linux; elsewhere the page copies a picture itself.
 */
export const clipboardFiles = (hashes: string[]) => {
  filesCopied.dispatchEvent(new Event('copy'));
  return call<boolean>('clipboard_files', { hashes });
};

/** Tells that files are put on the clipboard, as the page tells of a copy that it makes itself. */
export const filesCopied = new EventTarget();
