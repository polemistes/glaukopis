import { describe, expect, it } from 'vitest';
import { pastedPaths, pastedWords } from './paste';

/** What a paste carries, as far as it is read here. */
function carrying(data: Record<string, string>): DataTransfer {
  return { getData: (type: string) => data[type] ?? '' } as unknown as DataTransfer;
}

describe('where the pictures of a paste are', () => {
  it('gives the path of a file copied in a file manager, by the order of the files', () => {
    const data = carrying({
      'application/x-glaukopis-picture-paths': JSON.stringify([null, '/home/someone/vase.png']),
    });
    expect(pastedPaths(data)).toEqual([null, '/home/someone/vase.png']);
  });

  it('gives nothing for a paste WebKit made, or one that cannot be read', () => {
    expect(pastedPaths(null)).toEqual([]);
    expect(pastedPaths(carrying({}))).toEqual([]);
    expect(pastedPaths(carrying({ 'application/x-glaukopis-picture-paths': '{not json' }))).toEqual(
      [],
    );
  });
});

describe('the words of a paste', () => {
  it('are none where they only say where its files are, as paths or as addresses', () => {
    const files = {
      'application/x-glaukopis-picture-paths': JSON.stringify([null, '/home/me/The vase.png']),
      'application/x-glaukopis-file-paths': JSON.stringify(['/home/me/100 % Æ.pdf']),
    };
    const words = (text: string) => pastedWords(carrying({ ...files, 'text/plain': text }));
    expect(words('/home/me/The vase.png\n/home/me/100 % Æ.pdf\n')).toBe('');
    expect(words('/home/me/100 % Æ.pdf /home/me/The vase.png')).toBe('');
    expect(words('file:///home/me/The%20vase.png\r\n')).toBe('');
    expect(words('file:///home/me/100%20%25%20%C3%86.pdf')).toBe('');
    for (const more of ['See /home/me/The vase.png', '/home/me/The vase.png.txt', 'The vase'])
      expect(words(more)).toBe(more);
    expect(pastedWords(carrying({ 'text/plain': ' /home/me/a.png' }))).toBe('/home/me/a.png');
  });
});
