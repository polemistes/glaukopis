import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileFacts } from '$lib/api/viewer';

const api = vi.hoisted(() => ({ fileFacts: vi.fn(), filePath: vi.fn() }));
vi.mock('$lib/api/viewer', () => ({ fileFacts: api.fileFacts }));
vi.mock('$lib/api/files', () => ({ filePath: api.filePath }));

const { viewers } = await import('./viewers.svelte');

const facts = (name: string, picture = false) =>
  ({ name, picture, pages: 1, sizes: [[400, 300]], labels: ['1'], locked: false }) as FileFacts;
const notFound = { kind: 'not-found', message: 'the file is not there' };

/** A file of its own for each test, since what is known of one is kept. */
let file = 0;
beforeEach(() => {
  file++;
  vi.clearAllMocks();
  api.filePath.mockResolvedValue('/store/plate.png');
});
const hash = () => `H${file}`;

describe('what is known of the files shown', () => {
  it('is there again where a file that was gone was taken in again', async () => {
    api.fileFacts.mockRejectedValueOnce(notFound);
    await viewers.fetch('side', hash());
    expect(viewers.get('side')).toMatchObject({ facts: null, gone: true });
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf'));
    await viewers.fetch('side', hash());
    expect(viewers.get('side')).toMatchObject({ facts: { name: 'scan.pdf' }, gone: false });
  });

  it('has the name the file has now', async () => {
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf'));
    await viewers.fetch('side', hash());
    api.fileFacts.mockResolvedValueOnce(facts('Homeric formulae.pdf'));
    const asked = viewers.fetch('side', hash());
    // What was known stands until the answer has come.
    expect(viewers.get('side')?.facts?.name).toBe('scan.pdf');
    await asked;
    expect(viewers.get('side')?.facts?.name).toBe('Homeric formulae.pdf');
  });

  it('says that a file that was shown is gone', async () => {
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf'));
    await viewers.fetch('side', hash());
    api.fileFacts.mockRejectedValueOnce(notFound);
    await viewers.ask(hash());
    expect(viewers.get('side')).toMatchObject({ facts: null, gone: true });
  });

  it('stays the same where nothing of the file has changed, so that an image is not read again', async () => {
    api.fileFacts.mockImplementation(async () => facts('plate.png', true));
    await viewers.fetch('side', hash());
    const before = viewers.get('side');
    expect(before?.image).toEqual({ file: hash(), path: '/store/plate.png' });
    await viewers.fetch('other side', hash());
    expect(viewers.get('side')).toBe(before);
    // One that cannot be read just now stays as it was too.
    api.fileFacts.mockRejectedValueOnce({ kind: 'io', message: 'the disk is away' });
    await viewers.ask(hash());
    expect(viewers.get('side')).toBe(before);
  });

  it('is what was asked for last', async () => {
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf'));
    await viewers.fetch('side', hash());
    let late!: (known: FileFacts) => void;
    api.fileFacts.mockReturnValueOnce(new Promise((done) => (late = done)));
    const first = viewers.ask(hash());
    api.fileFacts.mockResolvedValueOnce(facts('new.pdf'));
    await viewers.ask(hash());
    late(facts('old.pdf'));
    await first;
    expect(viewers.get('side')?.facts?.name).toBe('new.pdf');
  });
});
