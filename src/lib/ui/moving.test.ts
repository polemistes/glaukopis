import { describe, expect, it } from 'vitest';

const sources = import.meta.glob<string>(['/src/**/*.svelte', '/src/**/*.css'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

describe('what moves without end', () => {
  // On a busy computer the web view did nothing but draw the wheel that turned while a document was opened, and the
  // answer that it waited for came a quarter of a minute later.
  it('moves in steps, so that the window comes to other things between them', () => {
    const endless = Object.entries(sources).flatMap(([file, text]) =>
      [...text.matchAll(/animation: [^;]*infinite[^;]*;/g)].map(([rule]) => `${file}: ${rule}`),
    );
    expect(endless.length).toBeGreaterThan(2);
    expect(endless.filter((rule) => !/steps\(|step-(end|start)/.test(rule))).toEqual([]);
  });
});
