/**
 * The plugin for Firefox (`extension/firefox/`), in what can be reckoned
 * and done without Firefox: the cut out of a picture of the tab, the name
 * of an image, the message to the helper and what its answer means, and
 * the functions put into the page, each run again from its source alone,
 * as Firefox runs it.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import readabilitySource from '../../../extension/firefox/vendor/readability/Readability.js?raw';
import * as page from '../../../extension/firefox/page.js';
import {
  addressOfImage,
  backTo,
  base64OfBytes,
  bytesOfDataUrl,
  cropOf,
  fitParts,
  fragmentOf,
  messageOf,
  metaOf,
  nameOfImage,
  outcomeOf,
  partsOfDataUrl,
  rectBetween,
  sameAddress,
} from '../../../extension/firefox/reckon.js';
import manifest from '../../../extension/firefox/manifest.json';
import english from '../../../extension/firefox/_locales/en/messages.json';
import bokmal from '../../../extension/firefox/_locales/nb/messages.json';

/** A function of `page.js` as Firefox runs it: made again from its source, with nothing of the module around it. */
function alone<F extends (...args: never[]) => unknown>(f: F): F {
  return new Function(`return (${f.toString()})`)() as F;
}

afterEach(() => {
  document.body.innerHTML = '';
  window.getSelection()?.removeAllRanges();
  delete (globalThis as { browser?: unknown }).browser;
  delete (globalThis as { Readability?: unknown }).Readability;
});

describe('the cut out of a picture of the tab', () => {
  it('is reckoned by the picture’s width against the view’s, for the zoom and the density of the screen', () => {
    const view = { width: 1000, height: 600 };
    const picture = { width: 2000, height: 1200 };
    expect(cropOf({ x: 10, y: 20, width: 100, height: 50 }, view, picture)).toEqual({
      x: 20,
      y: 40,
      width: 200,
      height: 100,
    });
    // At a zoom of 150 % on a plain screen, the view is narrower in the page's pixels.
    expect(
      cropOf(
        { x: 100, y: 100, width: 200, height: 100 },
        { width: 800, height: 400 },
        { width: 1200, height: 600 },
      ),
    ).toEqual({ x: 150, y: 150, width: 300, height: 150 });
  });

  it('is cut to what the picture holds, and is nothing where nothing of it is shown', () => {
    const view = { width: 100, height: 100 };
    const picture = { width: 100, height: 100 };
    expect(cropOf({ x: -20, y: 90, width: 50, height: 50 }, view, picture)).toEqual({
      x: 0,
      y: 90,
      width: 30,
      height: 10,
    });
    expect(cropOf({ x: 0, y: 200, width: 50, height: 50 }, view, picture)).toBeNull();
    expect(cropOf({ x: 0, y: 0, width: 0, height: 50 }, view, picture)).toBeNull();
    expect(
      cropOf({ x: 0, y: 0, width: 5, height: 5 }, { width: 0, height: 0 }, picture),
    ).toBeNull();
  });

  it('is marked whichever way the pointer went', () => {
    expect(rectBetween(50, 60, 10, 20)).toEqual({ x: 10, y: 20, width: 40, height: 40 });
  });
});

describe('the name of an image', () => {
  it('is the name of its file in its address, as a PNG', () => {
    expect(nameOfImage('https://example.org/pictures/owl%20at%20night.jpg?w=300#top')).toBe(
      'owl at night.png',
    );
    expect(nameOfImage('https://example.org/a/b/plate')).toBe('plate.png');
    expect(nameOfImage('https://example.org/a/b/plate.webp')).toBe('plate.png');
  });

  it('has an address to be known by only where it is one of the web', () => {
    expect(addressOfImage('https://example.org/i/owl.jpg?w=2')).toBe(
      'https://example.org/i/owl.jpg?w=2',
    );
    expect(addressOfImage('data:image/png;base64,iVBO')).toBe('');
    expect(addressOfImage('blob:https://example.org/1')).toBe('');
    expect(addressOfImage('')).toBe('');
  });

  it('is nothing where the address names no file', () => {
    expect(nameOfImage('https://example.org/')).toBe('');
    expect(nameOfImage('data:image/png;base64,AAAA')).toBe('');
    expect(nameOfImage('blob:https://example.org/1234')).toBe('');
    expect(nameOfImage('not an address')).toBe('');
    expect(nameOfImage('https://example.org/.png')).toBe('');
  });
});

describe('what a message to the helper holds', () => {
  const when = new Date('2026-11-15T12:00:00Z');

  it('holds the kind, the page, when, and every field of words', () => {
    expect(
      messageOf('selection', { url: 'https://a.org/x', title: 'X' }, { text: 'words' }, when),
    ).toEqual({
      kind: 'selection',
      url: 'https://a.org/x',
      title: 'X',
      when: '2026-11-15T12:00:00.000Z',
      text: 'words',
      html: '',
      alt: '',
      name: '',
    });
  });

  it('holds the series of a cut only where it is one of a series', () => {
    expect(messageOf('region', { url: 'u' }, { image: 'iVBO', series: 'a-1' }, when).series).toBe(
      'a-1',
    );
    expect('series' in messageOf('region', { url: 'u' }, { image: 'iVBO' }, when)).toBe(false);
  });

  it('holds a picture only where there is one', () => {
    const m = messageOf('region', { url: 'u', title: 't' }, { image: 'iVBO' }, when);
    expect(m.image).toBe('iVBO');
    expect('image' in messageOf('page', { url: 'u', title: 't' }, {}, when)).toBe(false);
  });

  it('holds what is said of the page only where anything is, and only words of what it knows', () => {
    const m = messageOf(
      'selection',
      { url: 'u', title: 't' },
      { text: 'w', meta: { author: ' A. Glaux ', doi: '', site: 3, nonsense: 'x' } },
      when,
    );
    expect(m.meta).toEqual({ author: 'A. Glaux' });
    expect(
      'meta' in messageOf('page', { url: 'u', title: 't' }, { meta: { doi: ' ' } }, when),
    ).toBe(false);
    expect(metaOf(null)).toBeNull();
  });

  it('knows only the four kinds', () => {
    expect(() => messageOf('hello', {}, {})).toThrow();
  });
});

describe('the page an area was marked on', () => {
  it('is the same page whatever its fragment, and another page by anything else', () => {
    expect(sameAddress('https://example.org/book#p1', 'https://example.org/book#p2')).toBe(true);
    expect(sameAddress('https://example.org/book', 'https://example.org/book?page=2')).toBe(false);
    expect(sameAddress('', '')).toBe(false);
  });
});

describe('the address back to words selected', () => {
  it('is a text fragment of the words whole, where they are one line of a few words', () => {
    expect(fragmentOf('  The little  owl ')).toBe('text=The%20little%20owl');
    // The dash, the comma and the ampersand are written so that they are not read as the fragment's own.
    expect(fragmentOf('well-known, Athena & owl')).toBe(
      'text=well%2Dknown%2C%20Athena%20%26%20owl',
    );
    expect(fragmentOf(' \n ')).toBe('');
  });

  it('is the first words and the last, where they are many or more than one line', () => {
    expect(
      fragmentOf('The little owl was the bird of Athena, and its picture stood on the coins'),
    ).toBe('text=The%20little%20owl%20was,stood%20on%20the%20coins');
    expect(fragmentOf('Owls\nThey hunt at night.\nWise')).toBe('text=Owls,Wise');
  });

  it('is the page’s address with it, after the fragment the address has', () => {
    expect(backTo('https://example.org/owls?x=1', 'The owl')).toBe(
      'https://example.org/owls?x=1#:~:text=The%20owl',
    );
    expect(backTo('https://example.org/owls#coins:~:text=old', 'The owl')).toBe(
      'https://example.org/owls#coins:~:text=The%20owl',
    );
    expect(backTo('about:reader?url=x', 'The owl')).toBe('');
    expect(backTo('https://example.org/', '')).toBe('');
  });
});

describe('the parts of a page whole as a message holds them', () => {
  const png = (b: string) => `data:image/png;base64,${b}`;

  it('are its texts and its PNGs in base64, what is no PNG left out and counted', () => {
    const got = fitParts([
      { kind: 'text', name: 'Owls', text: 'Wise.', html: '<p>Wise.</p>' },
      {
        kind: 'image',
        name: 'owl.jpg',
        alt: 'An owl',
        caption: 'Small',
        src: 'https://e.org/owl.jpg',
        png: png('iVBO'),
      },
      { kind: 'image', name: 'x.gif', png: 'data:image/gif;base64,R0lG' },
      { kind: 'image', name: 'none' },
      { kind: 'video' },
    ]);
    expect(got.left).toBe(2);
    expect(got.parts).toEqual([
      { kind: 'text', name: 'Owls', text: 'Wise.', html: '<p>Wise.</p>' },
      {
        kind: 'image',
        name: 'owl.jpg',
        alt: 'An owl',
        caption: 'Small',
        src: 'https://e.org/owl.jpg',
        image: 'iVBO',
      },
    ]);
  });

  it('leave out images from the end where the whole would be more than a message holds', () => {
    const big = 'A'.repeat(40_000);
    const given = [
      { kind: 'image', name: 'one', png: png(big) },
      { kind: 'text', name: 'Between', text: 'Words.', html: '' },
      { kind: 'image', name: 'two', png: png(big) },
      { kind: 'image', name: 'three', png: png(big) },
    ];
    // Room for what is not counted exactly is 64 KiB; one picture more and the words fit.
    const got = fitParts(given, { text: 'Whole.' }, 64 * 1024 + 50_000);
    expect(got.parts.map((p) => p.name)).toEqual(['one', 'Between']);
    expect(got.left).toBe(2);
    expect(fitParts(given, {}, 10 * 1024 * 1024).left).toBe(0);
  });

  it('go into the message only where there are any', () => {
    const when = new Date('2026-11-15T12:00:00Z');
    const parts = [{ kind: 'text', name: '', text: 'x', html: '' }];
    expect(messageOf('page', { url: 'u' }, { parts }, when).parts).toEqual(parts);
    expect('parts' in messageOf('page', { url: 'u' }, { parts: [] }, when)).toBe(false);
  });
});

describe('what the helper’s answer means', () => {
  it('is handed over where it says so, with how many images it left out where it left out any', () => {
    expect(outcomeOf({ ok: true })).toEqual({ ok: true });
    expect(outcomeOf({ ok: true, left: 2 })).toEqual({ ok: true, left: 2 });
    expect(outcomeOf({ ok: true, left: 0 })).toEqual({ ok: true });
    expect(outcomeOf({ ok: true, left: 'many' })).toEqual({ ok: true });
  });

  it('gives the plugin’s words for each word of the helper', () => {
    expect(outcomeOf({ ok: false, error: 'too-large' })).toEqual({
      ok: false,
      reason: 'reasonTooLarge',
    });
    expect(outcomeOf({ ok: false, error: 'no-data-folder' })).toEqual({
      ok: false,
      reason: 'reasonNoDataFolder',
    });
    expect(outcomeOf({ ok: false, error: 'something new' })).toEqual({
      ok: false,
      reason: 'reasonNotWritten',
    });
  });

  it('is Glaukopis not set up where Firefox finds no helper, or it ends without answering', () => {
    const notSetUp = { ok: false, reason: 'reasonNotSetUp' };
    expect(outcomeOf(null, 'No such native application org.glaukopis.notebook')).toEqual(notSetUp);
    expect(outcomeOf(null, '')).toEqual(notSetUp);
    expect(outcomeOf(undefined)).toEqual(notSetUp);
  });

  it('every reason has words in both languages', () => {
    for (const word of [
      'too-large',
      'not-understood',
      'not-a-picture',
      'no-data-folder',
      'not-written',
    ]) {
      const outcome = outcomeOf({ ok: false, error: word });
      if (outcome.ok) throw new Error('handed over');
      expect(english).toHaveProperty(outcome.reason);
      expect(bokmal).toHaveProperty(outcome.reason);
    }
  });
});

describe('the bytes of a picture', () => {
  it('go to base64 and back through a data: address', () => {
    const bytes = new Uint8Array(70_000).map((_, i) => (i * 7) % 256);
    const base64 = base64OfBytes(bytes);
    const address = `data:image/png;base64,${base64}`;
    expect(partsOfDataUrl(address)).toEqual({ type: 'image/png', base64 });
    expect(bytesOfDataUrl(address)).toEqual(bytes);
    expect(partsOfDataUrl('https://example.org/owl.png')).toBeNull();
  });
});

describe('the plugin as Firefox reads it', () => {
  it('asks for the tab in view and no site, and is the plugin Glaukopis tells Firefox of', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.permissions.sort()).toEqual(
      ['activeTab', 'contextMenus', 'nativeMessaging', 'scripting', 'storage'].sort(),
    );
    expect(manifest).not.toHaveProperty('host_permissions');
    expect(manifest).not.toHaveProperty('optional_permissions');
    expect(manifest.background).not.toHaveProperty('service_worker');
    expect(manifest.browser_specific_settings.gecko.id).toBe('notebook@glaukopis');
  });

  it('asks for no key that Firefox has for itself', () => {
    // Alt+Shift and a letter opens the menu of Firefox that has the letter, whatever it is in
    // its language: Alt+Shift+P its menu of profiles (found by the owner, 2026-11-16). Of
    // Ctrl+Alt, Firefox has R (the reader), Z (the sidebar) and X (the chat) for itself.
    const taken = [
      'Ctrl+Shift+P',
      'Ctrl+Shift+N',
      'Ctrl+Shift+S',
      'Ctrl+Alt+R',
      'Ctrl+Alt+Z',
      'Ctrl+Alt+X',
    ];
    const asked = Object.values(manifest.commands).flatMap((c) =>
      'suggested_key' in c ? [c.suggested_key.default] : [],
    );
    expect(asked).toEqual(['Ctrl+Alt+N', 'Ctrl+Alt+P', 'Ctrl+Alt+A']);
    for (const key of asked) {
      expect(taken).not.toContain(key);
      expect(key.startsWith('Alt+Shift+')).toBe(false);
    }
  });

  it('has every word in English and in Bokmål', () => {
    const named = new Set(
      [...JSON.stringify(manifest).matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]),
    );
    for (const name of named) expect(english).toHaveProperty(name);
    expect(Object.keys(bokmal).sort()).toEqual(Object.keys(english).sort());
  });
});

describe('what the page says of itself', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('lang');
  });

  it('is its authors, when it was published, its site, its language and its DOI, from its head', () => {
    document.documentElement.setAttribute('lang', 'nb');
    document.head.innerHTML = `
      <meta name="citation_author" content="Glaux, A.">
      <meta name="citation_author" content="Noctua,  B.">
      <meta name="author" content="Someone else">
      <meta name="citation_publication_date" content="2026/11/01">
      <meta property="article:published_time" content="2026-11-02T10:00:00Z">
      <meta property="og:site_name" content="Owls of the world">
      <meta name="DC.identifier" content="urn:isbn:9788200000000">
      <meta name="DC.Identifier" content="https://doi.org/10.1234/owl.5.">`;
    expect(alone(page.readHead)()).toEqual({
      author: 'Glaux, A.; Noctua, B.',
      published: '2026/11/01',
      site: 'Owls of the world',
      language: 'nb',
      doi: '10.1234/owl.5',
    });
  });

  it('is the next that is said where the first is not, and nothing where nothing is', () => {
    expect(alone(page.readHead)()).toEqual({});
    document.head.innerHTML = `
      <meta property="article:author" content="https://example.org/people/glaux">
      <meta property="article:published_time" content="2026-11-02T10:00:00Z">
      <meta name="citation_doi" content="doi:10.5555/abc">`;
    expect(alone(page.readHead)()).toEqual({
      author: 'https://example.org/people/glaux',
      published: '2026-11-02T10:00:00Z',
      doi: '10.5555/abc',
    });
  });
});

describe('what is selected in the page', () => {
  it('is its words and its HTML, with every link a whole address and nothing run', () => {
    document.body.innerHTML =
      '<p id="p">See <a href="/notes/owl">the owl</a> and <em>more</em>.<script>evil()</script></p>';
    const p = document.getElementById('p')!;
    const range = document.createRange();
    range.selectNodeContents(p);
    window.getSelection()!.addRange(range);
    const got = alone(page.readSelection)()!;
    expect(got.text).toContain('See the owl and more.');
    expect(got.url).toBe(document.location.href);
    const held = new DOMParser().parseFromString(got.html, 'text/html');
    expect(held.querySelector('a')!.getAttribute('href')).toBe(
      new URL('/notes/owl', document.baseURI).href,
    );
    expect(held.querySelector('em')!.textContent).toBe('more');
    expect(held.querySelector('script')).toBeNull();
  });

  it('keeps the link that words selected within it stand in', () => {
    document.body.innerHTML = '<p><a id="a" href="https://example.org/owl">the wise owl</a></p>';
    const text = document.getElementById('a')!.firstChild!;
    const range = document.createRange();
    range.setStart(text, 4);
    range.setEnd(text, 8);
    window.getSelection()!.addRange(range);
    const got = alone(page.readSelection)()!;
    expect(got.text).toBe('wise');
    expect(got.html).toBe('<a id="a" href="https://example.org/owl">wise</a>');
  });

  it('is the words selected in a field of text', () => {
    document.body.innerHTML = '<textarea id="t">one two three</textarea>';
    const field = document.getElementById('t') as HTMLTextAreaElement;
    field.focus();
    field.setSelectionRange(4, 7);
    expect(alone(page.readSelection)()).toMatchObject({ text: 'two', html: '' });
  });

  it('is nothing where nothing is selected', () => {
    document.body.innerHTML = '<p>Words</p>';
    expect(alone(page.readSelection)()).toBeNull();
  });
});

describe('the page as it reads', () => {
  const article = `
    <h1>The owl of Athena</h1>
    <article>
      ${'<p>The little owl was the bird of Athena, and its picture stood on the coins of the city for centuries, as anyone who has held a tetradrachm knows. </p>'.repeat(8)}
      <p>Read <a href="/more">more</a>.</p>
    </article>
    <script>evil()</script>`;

  it('is Readability’s article, as HTML and as words a line to each paragraph', () => {
    (globalThis as { Readability?: unknown }).Readability = new Function(
      `${readabilitySource}; return Readability;`,
    )();
    document.title = 'Owls';
    document.body.innerHTML = article;
    const got = alone(page.readPage)();
    expect(got.title).toBe('Owls');
    expect(got.html).toContain('the bird of Athena');
    expect(got.html).not.toContain('evil');
    expect(got.text.split('\n').length).toBeGreaterThanOrEqual(8);
    expect(got.text).toContain('Read more.');
  });

  it('is the words of the whole body where there is no Readability, or no article, and no parts', () => {
    document.body.innerHTML = '<div>Menu</div><div>Short <b>words</b></div><script>evil()</script>';
    const got = alone(page.readPage)();
    expect(got.html).toBe('');
    expect(got.text).toBe('Menu\nShort words');
    expect(got.parts).toEqual([]);
    expect(got.left).toBe(0);
  });

  it('is its parts in order: texts under their headings, and the images it lets be drawn', () => {
    (globalThis as { Readability?: unknown }).Readability = new Function(
      `${readabilitySource}; return Readability;`,
    )();
    const words =
      '<p>The little owl was the bird of Athena, and its picture stood on the coins of the city for centuries, as anyone who has held a tetradrachm knows. </p>';
    document.title = 'Owls';
    document.body.innerHTML = `
      <article>
        ${words.repeat(3)}
        <figure><img id="coin" src="/coin.jpg" alt="A coin" width="300" height="200"><figcaption>A tetradrachm</figcaption></figure>
        <h2>Later</h2>
        ${words.repeat(3)}
        <p><img id="foreign" src="https://other.example/owl.png" alt="Foreign" width="300" height="200"></p>
        <p><img id="unloaded" src="/late.jpg" width="300" height="200"></p>
        ${words.repeat(2)}
      </article>`;
    // jsdom loads no image and draws nothing: the page as Firefox shows it is made here.
    for (const id of ['coin', 'foreign']) {
      const img = document.getElementById(id)!;
      Object.defineProperty(img, 'complete', { value: true });
      Object.defineProperty(img, 'naturalWidth', { value: 300 });
      Object.defineProperty(img, 'naturalHeight', { value: 200 });
    }
    let last: HTMLImageElement | null = null;
    const context = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => ({ drawImage: (img: HTMLImageElement) => (last = img) }) as never);
    const toData = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(() => {
      // An image of another site taints the canvas.
      if (last?.id === 'foreign') throw new DOMException('tainted', 'SecurityError');
      return `data:image/png;base64,${btoa(last!.id)}`;
    });
    try {
      const got = alone(page.readPage)();
      expect(got.parts.map((p) => [p.kind, p.name])).toEqual([
        ['text', ''],
        ['image', 'coin.jpg'],
        ['text', 'Later'],
      ]);
      const [first, coin, later] = got.parts;
      if (first.kind !== 'text' || coin.kind !== 'image' || later.kind !== 'text')
        throw new Error('not the parts');
      expect(first.text.split('\n').length).toBe(3);
      expect(first.html).toContain('the bird of Athena');
      expect(coin).toMatchObject({
        alt: 'A coin',
        caption: 'A tetradrachm',
        src: new URL('/coin.jpg', document.baseURI).href,
        png: `data:image/png;base64,${btoa('coin')}`,
      });
      // The text goes on under its heading past the images left out, as one.
      expect(later.text.split('\n').length).toBe(5);
      expect(later.html).not.toContain('<img');
      expect(got.left).toBe(2);
    } finally {
      context.mockRestore();
      toData.mockRestore();
    }
  });
});

describe('the headings of a page whole', () => {
  const words =
    '<p>The little owl was the bird of Athena, and its picture stood on the coins of the city for centuries, as anyone who has held a tetradrachm knows. </p>';
  const partsOf = (html: string) => {
    (globalThis as { Readability?: unknown }).Readability = new Function(
      `${readabilitySource}; return Readability;`,
    )();
    document.title = 'Owls';
    document.body.innerHTML = `<article>${words.repeat(3)}${html}</article>`;
    for (const img of document.images) {
      Object.defineProperty(img, 'complete', { value: true });
      Object.defineProperty(img, 'naturalWidth', { value: 300 });
      Object.defineProperty(img, 'naturalHeight', { value: 200 });
    }
    const context = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => ({ drawImage: () => {} }) as never);
    const toData = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockImplementation(() => `data:image/png;base64,${btoa('coin')}`);
    try {
      return alone(page.readPage)().parts.map((p) => [p.kind, p.name, 'text' in p && !!p.text]);
    } finally {
      context.mockRestore();
      toData.mockRestore();
    }
  };

  it('are all there, also one that another follows at once, and the last with nothing under it', () => {
    expect(
      partsOf(
        `<h2>History</h2><h3>Early years</h3>${words.repeat(2)}<h2>Later</h2>${words.repeat(2)}<h2>See also</h2>`,
      ),
    ).toEqual([
      ['text', '', true],
      ['text', 'History', false],
      ['text', 'Early years', true],
      ['text', 'Later', true],
      ['text', 'See also', false],
    ]);
  });

  it('stand before the images that alone are under them, and once where a text is', () => {
    const image = (name: string) => `<p><img src="/${name}" width="300" height="200"></p>`;
    expect(
      partsOf(
        `<h2>Coins</h2>${image('coin.jpg')}<h2>Vases</h2>${image('vase.jpg')}${words.repeat(2)}`,
      ),
    ).toEqual([
      ['text', '', true],
      ['text', 'Coins', false],
      ['image', 'coin.jpg', false],
      ['image', 'vase.jpg', false],
      ['text', 'Vases', true],
    ]);
  });
});

describe('the image the right button was pressed on', () => {
  it('is where it is shown, with what it says it shows, where it cannot be drawn', () => {
    document.body.innerHTML = '<img id="i" src="https://example.org/owl.jpg" alt=" An owl ">';
    const img = document.getElementById('i')!;
    const getTargetElement = vi.fn(() => img);
    (globalThis as { browser?: unknown }).browser = { menus: { getTargetElement } };
    const got = alone(page.readImage)(7)!;
    expect(getTargetElement).toHaveBeenCalledWith(7);
    // jsdom loads no image: there is nothing to draw.
    expect(got.png).toBeNull();
    expect(got.alt).toBe('An owl');
    expect(got.src).toBe('https://example.org/owl.jpg');
    expect(got.view).toEqual({ width: window.innerWidth, height: window.innerHeight });
    expect(got.rect).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });

  it('has the caption of the figure it stands in, and none outside one', () => {
    document.body.innerHTML =
      '<figure><a><img id="i" src="/owl.jpg" alt="An owl"></a><figcaption> The little\n owl </figcaption></figure><img id="j" src="/b.jpg">';
    const getTargetElement = vi.fn((id: number) => document.getElementById(id === 1 ? 'i' : 'j'));
    (globalThis as { browser?: unknown }).browser = { menus: { getTargetElement } };
    const inFigure = alone(page.readImage)(1)!;
    expect(inFigure.caption).toBe('The little owl');
    expect(inFigure.src).toBe(new URL('/owl.jpg', document.baseURI).href);
    expect(alone(page.readImage)(2)!.caption).toBe('');
  });

  it('is nothing where the menu’s element is gone', () => {
    (globalThis as { browser?: unknown }).browser = {
      contextMenus: { getTargetElement: () => null },
    };
    expect(alone(page.readImage)(1)).toBeNull();
  });
});

describe('a part of the page marked with the pointer', () => {
  const press = (type: string, x: number, y: number) => {
    const cover = document.body.lastElementChild!;
    cover.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true }));
  };

  it('is the rectangle drawn, given once the marking is gone', async () => {
    document.title = 'Plates';
    const marking = alone(page.markRegion)();
    press('pointerdown', 50, 60);
    press('pointermove', 30, 20);
    press('pointerup', 10, 20);
    const got = await marking;
    expect(got).toMatchObject({
      title: 'Plates',
      rect: { x: 10, y: 20, width: 40, height: 40 },
      view: { width: window.innerWidth, height: window.innerHeight },
    });
    expect(document.body.children.length).toBe(0);
    expect(document.documentElement.hasAttribute('data-glaukopis-marking')).toBe(false);
  });

  it('is nothing where Esc is pressed, or the pointer only clicked', async () => {
    const given = alone(page.markRegion)();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(await given).toBeNull();
    expect(document.body.children.length).toBe(0);

    const clicked = alone(page.markRegion)();
    press('pointerdown', 50, 60);
    press('pointerup', 51, 61);
    expect(await clicked).toBeNull();
  });

  it('is marked once at a time', async () => {
    const first = alone(page.markRegion)();
    expect(await alone(page.markRegion)()).toBeNull();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(await first).toBeNull();
  });
});
