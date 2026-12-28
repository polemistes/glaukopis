/**
 * Pasting on Linux, past WebKitGTK. WebKitGTK 2.54 ends the
 * whole application when it pastes from a clipboard that is empty or whose
 * holder does not answer. So every paste is stopped before WebKit reads
 * anything, the clipboard is read by the Rust side through GTK, and the
 * paste is given again to where it was aimed, with what was read: the
 * editors, the tables and the fields take it as they took WebKit's. What is copied
 * goes through GTK as well (`guardCopy`).
 */
import { clipboardRead, clipboardText, type Pasted } from '$lib/api/clipboard';
import { fromBase64 } from '$lib/util/base64';

/** Whether the page runs in WebKitGTK, which pastes so. */
export const pastesThroughGtk =
  typeof navigator !== 'undefined' &&
  /Linux/.test(navigator.userAgent) &&
  !/Android/.test(navigator.userAgent);

/** Stops WebKit's own pastes in the window and gives them again with what the Rust side reads. */
export function guardPaste() {
  // The middle button pastes the text last selected anywhere: WebKit fires
  // the paste while it handles the button's release, before any timer.
  let middle = false;
  window.addEventListener(
    'mouseup',
    (event) => {
      if (event.button !== 1) return;
      middle = true;
      setTimeout(() => (middle = false));
    },
    true,
  );
  window.addEventListener(
    'paste',
    (event) => {
      // Only WebKit's own pastes read the clipboard: a paste the page makes,
      // as this one gives again, carries what it pastes.
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      void pasteAgain(event.target, middle);
    },
    true,
  );
}

/**
 * Puts what an editor copies on the clipboard once more, just as it wrote it. WebKit writes the HTML of a copy anew,
 * and says of each paragraph that its letters are upright and of the usual weight: LibreOffice then shows none of
 * its bold and italics.
 */
export function guardCopy() {
  const again = (event: ClipboardEvent) => {
    const data = event.clipboardData;
    const html = data?.getData('text/html');
    // What the page has not written itself is WebKit's own copy.
    if (!event.isTrusted || !event.defaultPrevented || !data || !html) return;
    const text = data.getData('text/plain');
    // After WebKit, which writes the clipboard when this has been answered.
    setTimeout(() => void clipboardText(text, html).catch(() => {}));
  };
  window.addEventListener('copy', again);
  window.addEventListener('cut', again);
}

async function pasteAgain(target: EventTarget | null, primary: boolean) {
  let pasted: Pasted;
  try {
    pasted = await clipboardRead(primary);
  } catch {
    return;
  }
  const at = target instanceof Node ? target : null;
  if (!at?.isConnected) return;
  const data = dataOf(pasted);
  // Where nothing can be written an empty clipboard is told of too: what was copied there may be put there again.
  const writes = editable(document.activeElement ?? at);
  if (!data.types.length && (primary || writes)) return;
  if (primary) data.setData(MIDDLE, '1');
  const event = new ClipboardEvent('paste', {
    clipboardData: data,
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  // A paste the page does not take, into a field or into editable text that
  // is no editor's, goes in as the text it is, as WebKit's own would.
  if (at.dispatchEvent(event) && pasted.text && editable(at))
    document.execCommand('insertText', false, pasted.text);
}

/** What the clipboard has now, as a paste hands it over: for a button or a menu, of which the web view makes no paste. Nothing where it may not be read. */
export async function clipboardNow(): Promise<DataTransfer | null> {
  try {
    if (pastesThroughGtk) return dataOf(await clipboardRead(false));
    const data = new DataTransfer();
    for (const item of await navigator.clipboard.read())
      for (const type of item.types) {
        const has = await item.getType(type);
        if (type.startsWith('text/')) data.setData(type, await has.text());
        else data.items.add(new File([has], '', { type }));
      }
    return data;
  } catch {
    return null;
  }
}

/** Where the pictures of a paste are, by the order of its files: see `pastedPaths`. */
const PATHS = 'application/x-glaukopis-picture-paths';

/** The address of the page a paste was copied from: see `pastedPage`. */
const PAGE = 'application/x-glaukopis-page';

/** That a paste was made by the middle button: see `pastedByMiddle`. */
const MIDDLE = 'application/x-glaukopis-middle';

/** Where the other files of a paste are: see `pastedFiles`. */
const FILES = 'application/x-glaukopis-file-paths';

/**
 * The address on the web what is pasted was copied from, where the
 * clipboard said one, read by the Rust side. Firefox says the
 * site, not the page: `http://host`, with nothing after it. Nothing where
 * it is not known, as for a paste WebKit made itself.
 */
export function pastedPage(data: DataTransfer | null): string | null {
  const page = data?.getData(PAGE)?.trim();
  return page && /^https?:\/\//i.test(page) ? page : null;
}

/**
 * Whether a paste was made by the middle button, which pastes the text
 * last selected anywhere: what takes a paste where nothing is written
 * leaves such a one alone. Not known of a paste WebKit made itself.
 */
export function pastedByMiddle(data: DataTransfer | null): boolean {
  return data?.getData(MIDDLE) === '1';
}

/**
 * Where each picture of a paste is on this computer, by the order of the
 * paste's files: the path of one copied as a file in a file manager, whose
 * file in the paste holds nothing, since it is taken in from there; null
 * for one copied as a picture, whose file holds it. Nothing for a paste
 * that WebKit made itself.
 */
export function pastedPaths(data: DataTransfer | null): (string | null)[] {
  try {
    const paths: unknown = JSON.parse(data?.getData(PATHS) || '[]');
    return Array.isArray(paths) ? paths.map((p) => (typeof p === 'string' ? p : null)) : [];
  } catch {
    return [];
  }
}

/**
 * Where the files of a paste that are no pictures are on this computer:
 * those copied in a file manager, which a snippet written in a window of its
 * own takes in. Nothing for a paste that WebKit made itself.
 */
export function pastedFiles(data: DataTransfer | null): string[] {
  try {
    const paths: unknown = JSON.parse(data?.getData(FILES) || '[]');
    return Array.isArray(paths) ? paths.filter((p): p is string => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * The words of a paste; none where all that is said is where its files are. Some file managers offer the paths or the
 * `file://` addresses of what is copied as text beside the files, and then the files are what is meant.
 */
export function pastedWords(data: DataTransfer | null): string {
  const text = data?.getData('text/plain').trim() ?? '';
  const paths = [...pastedPaths(data).filter((path) => path !== null), ...pastedFiles(data)];
  // One may be the beginning of another.
  paths.sort((a, b) => b.length - a.length);
  const besides = (said: string) =>
    paths.reduce((rest, path) => rest.replaceAll(`file://${path}`, '').replaceAll(path, ''), said);
  // An address has signs for spaces and for letters.
  return besides(text).trim() && besides(unwritten(text)).trim() ? text : '';
}

/** An address with the letters that its signs stand for; as it is where it is none. */
function unwritten(address: string): string {
  try {
    return decodeURIComponent(address);
  } catch {
    return address;
  }
}

function dataOf(pasted: Pasted): DataTransfer {
  const data = new DataTransfer();
  if (pasted.html) data.setData('text/html', pasted.html);
  if (pasted.text) data.setData('text/plain', pasted.text);
  for (const picture of pasted.pictures) {
    const bytes = picture.path ? [] : [fromBase64(picture.data) as Uint8Array<ArrayBuffer>];
    data.items.add(new File(bytes, picture.name, { type: picture.mime }));
  }
  if (pasted.pictures.some((p) => p.path))
    data.setData(PATHS, JSON.stringify(pasted.pictures.map((p) => p.path)));
  if (pasted.url) data.setData(PAGE, pasted.url);
  if (pasted.files.length) data.setData(FILES, JSON.stringify(pasted.files));
  return data;
}

function editable(node: Node): boolean {
  const element = node instanceof Element ? node : node.parentElement;
  if (!element) return false;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
  if (element instanceof HTMLInputElement) return !element.readOnly && !element.disabled;
  return element instanceof HTMLElement && element.isContentEditable;
}
