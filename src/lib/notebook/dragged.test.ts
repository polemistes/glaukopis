import { describe, expect, it } from 'vitest';
import { SNIPPETS, draggedSnippets, snippetsDragged } from './dragged';

describe('the drag of snippets and stacks', () => {
  it('carries their ids in the order given, and is read back as them', () => {
    const payload = snippetsDragged(['s2', 'n1', 'n3'], 'Three');
    expect(payload.kind).toBe(SNIPPETS);
    expect(payload.label).toBe('Three');
    expect(draggedSnippets(payload)).toEqual(['s2', 'n1', 'n3']);
  });

  it('is nothing of another drag, or of one that carries no ids', () => {
    expect(draggedSnippets({ kind: 'files', data: ['a'], label: '' })).toBeNull();
    expect(draggedSnippets({ kind: SNIPPETS, data: [], label: '' })).toBeNull();
    expect(draggedSnippets({ kind: SNIPPETS, data: { snippet: 'n1' }, label: '' })).toBeNull();
  });
});
