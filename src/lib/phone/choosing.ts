/**
 * Choosing in the Inbox on the phone (`docs/plans/the-inbox-on-the-phone.md`,
 * part B, item 3): a long press chooses a folder or a document, and then each
 * tap chooses it or lets it go. What is offered over what is chosen follows
 * from it: *Move to…* for documents alone, *Delete* for anything, *Rename*
 * for one, *Receive here* for one folder. Pure, for the tests.
 */

/** What is chosen, by id: documents and folders. */
export interface Chosen {
  documents: string[];
  folders: string[];
}

/** The key of a folder or a document among what is chosen. */
export const folderKey = (id: string) => `f:${id}`;
export const documentKey = (id: string) => `d:${id}`;

/** The keys given back as documents and folders, in the order they were chosen. */
export function chosenOf(keys: Iterable<string>): Chosen {
  const out: Chosen = { documents: [], folders: [] };
  for (const key of keys) {
    if (key.startsWith('d:')) out.documents.push(key.slice(2));
    else if (key.startsWith('f:')) out.folders.push(key.slice(2));
  }
  return out;
}

/** The keys with one chosen or let go: a new set, the order kept. */
export function toggled(keys: ReadonlySet<string>, key: string): Set<string> {
  const out = new Set(keys);
  if (out.has(key)) out.delete(key);
  else out.add(key);
  return out;
}

/** What can be done with what is chosen. */
export interface Offered {
  move: boolean;
  delete: boolean;
  rename: boolean;
  receive: boolean;
}

/** What is offered over what is chosen. */
export function offered(chosen: Chosen): Offered {
  const count = chosen.documents.length + chosen.folders.length;
  return {
    move: chosen.documents.length > 0 && chosen.folders.length === 0,
    delete: count > 0,
    rename: count === 1,
    receive: chosen.folders.length === 1 && chosen.documents.length === 0,
  };
}
