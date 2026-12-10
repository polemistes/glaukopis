import { describe, expect, it } from 'vitest';
import { INBOX, type Folder } from '$lib/api/projects';
import { inInbox, receivingOf } from './inbox';

const folder = (id: string, parent?: string): Folder => ({ id, name: id, parent, order: id });

/** The Inbox with a folder in it and one in that, and a folder beside the Inbox. */
const folders = [folder(INBOX), folder('phone', INBOX), folder('scans', 'phone'), folder('greek')];

describe('the folder of the Inbox that receives', () => {
  it('is the Inbox itself where nothing is chosen', () => {
    expect(receivingOf(folders, '')).toBe(INBOX);
  });

  it('is the folder chosen, at any depth in the Inbox', () => {
    expect(receivingOf(folders, 'phone')).toBe('phone');
    expect(receivingOf(folders, 'scans')).toBe('scans');
  });

  it('is the Inbox again where the folder chosen is gone, or was moved out of the Inbox', () => {
    expect(receivingOf(folders, 'deleted')).toBe(INBOX);
    expect(receivingOf(folders, 'greek')).toBe(INBOX);
  });

  it('a folder is in the Inbox where it is the Inbox or lies under it', () => {
    expect(inInbox(folders, INBOX)).toBe(true);
    expect(inInbox(folders, 'scans')).toBe(true);
    expect(inInbox(folders, 'greek')).toBe(false);
  });
});
