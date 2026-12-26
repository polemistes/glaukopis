import { afterEach, describe, expect, it, vi } from 'vitest';

// The fields are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, key, leave, named, one, open, press, say, settled, show, stubBrowser, write } =
  await import('./testing');
const { default: ColourField } = await import('./ColourField.svelte');
const { default: ColoursList } = await import('./ColoursList.svelte');
stubBrowser();
afterEach(clear);

const colours = { text: '#000000', accent: '#1d5c7c' };
const face = () => one('.face').textContent!.replace(/\s+/g, ' ').trim();
const colour = (said: string) => one(`[data-colour="${said}"]`);

describe('an image as a ground', () => {
  const file = 'a1'.repeat(32);
  const said = `image(${file}.jpg Sea.jpg)`;
  const kind = (name: string) =>
    all('[role="radio"]').find((el) => el.textContent!.trim() === name)!;

  it('is asked for, and is as before where none is chosen', async () => {
    const answers = [null, { file, extension: 'jpg', name: 'Sea.jpg' }];
    const image = vi.fn(async () => answers.shift() ?? null);
    const { told } = show(ColourField, { value: '#ffffff', colours, shades: true, image });
    await open();
    press(kind('Image…'));
    await settled();
    expect([told, kind('One colour').getAttribute('aria-checked')]).toEqual([[], 'true']);
    press(kind('Image…'));
    await settled();
    expect(told).toEqual([said]);
    expect(face()).toBe('Field Sea.jpg');
  });

  it('has how it fits and how much of it shows, and none of what is of a colour', async () => {
    const image = async () => null;
    const { told } = show(ColourField, { value: said, colours, none: 'None', shades: true, image });
    await open();
    expect(all('.plain, .inks, .names')).toEqual([]);
    press(kind('Whole image'));
    say(named('Opacity'), '40');
    press(kind('One colour'));
    expect(told).toEqual([
      `image(${file}.jpg Sea.jpg, whole)`,
      `image(${file}.jpg Sea.jpg, whole, 40%)`,
      null,
    ]);
  });

  it('is not offered where there can be none', async () => {
    show(ColourField, { value: '#ffffff', colours, shades: true });
    await open();
    expect(kind('Image…')).toBeUndefined();
  });
});

describe('a colour', () => {
  it('is told by its name in the document, its plain name, its number or its inks', () => {
    show(ColourField, { value: '#1d5c7c', named: '@accent', colours });
    expect(face()).toBe('Field Accent');
    const told = (value: string | null, none?: string) => {
      clear();
      show(ColourField, { value, colours, none });
      return face();
    };
    expect(told('#b0322a')).toBe('Field Red');
    expect(told('#b0322a80')).toBe('Field Red 50 %');
    expect(told('#1d5c7c')).toBe('Field #1d5c7c');
    expect(told('cmyk(0, 100, 80, 10)')).toBe('Field C 0 M 100 Y 80 K 10');
    expect(told(null, 'None')).toBe('Field None');
    expect(told('linear(0, #fff, #000)')).toBe('Field Linear');
  });

  it('is one of the document’s, a plain one, or none', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', colours, none: 'None' });
    await open();
    press(colour('@accent'));
    expect(colour('@accent').getAttribute('aria-pressed')).toBe('true');
    press(colour('@accent'));
    press(colour('#b0322a'));
    press(all('.names button')[0]);
    expect(told).toEqual(['@accent', '#b0322a', null]);
  });

  it('is there always where there is no word for none', async () => {
    show(ColourField, { value: '#1d5c7c', colours });
    await open();
    expect(all('.names button').map((el) => el.textContent!.trim())).toEqual(['Text', 'Accent']);
  });

  it('is any that is written, and one that cannot be read is marked', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', colours });
    await open();
    say(named('Hex'), 'blue');
    expect(named('Hex').getAttribute('aria-invalid')).toBe('true');
    say(named('Hex'), 'AABBCC');
    expect(told).toEqual(['#aabbcc']);
  });

  it('is told by the chooser of the system when that is done with', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', colours });
    await open();
    const picker = one<HTMLInputElement>('input[type="color"]');
    expect(picker.value).toBe('#1d5c7c');
    picker.value = '#223344';
    picker.dispatchEvent(new Event('input', { bubbles: true }));
    expect(told).toEqual([]);
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    expect(told).toEqual(['#223344']);
  });

  it('is mixed of inks, which say nothing of how much shows', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', colours });
    await open();
    expect(named('Opacity').value).toBe('100 %');
    say(named('Magenta'), '100');
    const black = one<HTMLInputElement>('[aria-label="Inks"] input[aria-label="Black"]');
    say(black, '10 %');
    say(black, '101');
    expect(told).toEqual(['cmyk(0, 100, 0, 0)', 'cmyk(0, 100, 0, 10)']);
    expect(all('[aria-label="Opacity"]')).toEqual([]);
  });

  it('that shows through is no longer the document’s', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', named: '@accent', colours });
    await open();
    say(named('Opacity'), '50');
    expect(told).toEqual(['#1d5c7c80']);
    // Another colour shows as much; but one of the document's as much as it does there.
    press(colour('#b0322a'));
    expect(colour('#b0322a').getAttribute('aria-pressed')).toBe('true');
    press(colour('@accent'));
    expect(told.slice(1)).toEqual(['#b0322a80', '@accent']);
  });

  it('takes the cursor to what is chosen, keeps it there, and gives it back', async () => {
    show(ColourField, { value: '#1d5c7c', named: '@accent', colours });
    await open();
    expect(document.activeElement).toBe(colour('@accent'));
    const inside = all('.inside button, .inside input').filter((el) => el.tabIndex >= 0);
    const first = inside[0];
    first.focus();
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).not.toBe(first);
    key('Tab');
    expect(document.activeElement).toBe(first);
    key('Escape');
    expect(all('.popover')).toEqual([]);
    expect(document.activeElement).toBe(one('.face'));
  });
});

describe('a special ink', () => {
  it('is told by its name, with how much of it is laid, and how it is printed', () => {
    const told = (value: string) => {
      clear();
      show(ColourField, { value, colours });
      return face();
    };
    expect(told('ink(PANTONE 185 C, cmyk(0, 91, 76, 0))')).toBe('Field PANTONE 185 C');
    expect(told('ink(Gold, #c9a227, 40%)')).toBe('Field Gold 40 %');
    expect(told('over(#b0322a)')).toBe('Field Red, Printed over');
    expect(told('out(ink(Gold, #c9a227))')).toBe('Field Gold, Knockout');
  });

  it('is named, laid more thinly, keeps its name as its look is chosen, and is left', async () => {
    const { told } = show(ColourField, { value: '#c9a227', colours });
    await open();
    expect(all('[aria-label="Amount"]')).toEqual([]);
    say(named('Spot colour'), 'All');
    expect(named('Spot colour').getAttribute('aria-invalid')).toBe('true');
    say(named('Spot colour'), 'Gold');
    expect(all('[aria-label="Opacity"]')).toEqual([]);
    say(named('Amount'), '40');
    press(colour('#b0322a'));
    expect(colour('#b0322a').getAttribute('aria-pressed')).toBe('true');
    say(named('Magenta'), '100');
    say(named('Spot colour'), 'PANTONE 185 C');
    say(named('Spot colour'), '');
    expect(told).toEqual([
      'ink(Gold, #c9a227)',
      'ink(Gold, #c9a227, 40%)',
      'ink(Gold, #b0322a, 40%)',
      'ink(Gold, cmyk(0, 100, 0, 0), 40%)',
      'ink(PANTONE 185 C, cmyk(0, 100, 0, 0), 40%)',
      'cmyk(0, 100, 0, 0)',
    ]);
  });

  it('may be the colour of a shading', async () => {
    const { told } = show(ColourField, {
      value: 'linear(0, ink(Gold, #c9a227), #ffffff)',
      colours,
      shades: true,
    });
    await open();
    expect(named('Spot colour').value).toBe('Gold');
    say(named('Amount'), '50');
    expect(told).toEqual(['linear(0, ink(Gold, #c9a227, 50%), #ffffff)']);
  });
});

describe('how a colour is printed', () => {
  it('is over what is under it, cut out of it or as usual, and stays so as the colour is chosen', async () => {
    const { told } = show(ColourField, { value: '#1d5c7c', colours });
    await open();
    press(named('Printed over'));
    press(colour('#b0322a'));
    press(colour('@accent'));
    press(named('Knockout'));
    press(named('As usual'));
    expect(told).toEqual([
      'over(#1d5c7c)',
      'over(#b0322a)',
      'over(@accent)',
      'out(@accent)',
      '@accent',
    ]);
  });

  it('is not said of a shading, nor of no colour', async () => {
    show(ColourField, { value: 'linear(0, #fff, #000)', colours, shades: true });
    await open();
    expect(all('[aria-label="Overprint"]')).toEqual([]);
    clear();
    show(ColourField, { value: null, colours, none: 'None' });
    await open();
    expect(all('[aria-label="Overprint"]')).toEqual([]);
  });
});

describe('a shading', () => {
  it('is offered only where there can be one', async () => {
    show(ColourField, { value: '#1d5c7c', colours });
    await open();
    expect(all('[aria-label="Linear"]')).toEqual([]);
  });

  it('begins from the colour there was, and ends in its first', async () => {
    const { told } = show(ColourField, { value: '@accent', colours, shades: true });
    await open();
    press(named('Linear'));
    press(named('Radial'));
    press(named('One colour'));
    expect(told).toEqual(['linear(0, @accent, #ffffff)', 'round(@accent, #ffffff)', '@accent']);
  });

  it('has each of its colours said by itself, with its place', async () => {
    const { told } = show(ColourField, {
      value: 'linear(350, #1d5c7c, #ffffff)',
      colours,
      shades: true,
    });
    await open();
    press(all('.stops [role="radio"]')[1]);
    press(colour('@accent'));
    say(named('Position'), '80');
    press(one('[aria-label="Direction, more"]'));
    say(named('Direction'), '-90°');
    expect(told).toEqual([
      'linear(350, #1d5c7c, @accent)',
      'linear(350, #1d5c7c, @accent 80%)',
      'linear(5, #1d5c7c, @accent 80%)',
      'linear(270, #1d5c7c, @accent 80%)',
    ]);
  });

  it('has more colours put in, and all but two taken away', async () => {
    const { told } = show(ColourField, {
      value: 'round(#000000, #ffffff)',
      colours,
      shades: true,
    });
    await open();
    expect(all('[aria-label="Remove the colour from the shading"]')).toEqual([]);
    press(named('Add a colour to the shading'));
    press(colour('@accent'));
    press(named('Remove the colour from the shading'));
    expect(told).toEqual([
      'round(#000000, #000000, #ffffff)',
      'round(#000000, @accent, #ffffff)',
      'round(#000000, #ffffff)',
    ]);
  });
});

describe('the colours of a document', () => {
  const setUp = (own: string[] = []) => {
    const said: [string, string | null][] = [];
    show(ColoursList, {
      value: colours,
      own,
      onsay: (name: string, value: string | null) => said.push([name, value]),
    });
    return said;
  };

  it('are each said, and those of the writer’s taken away', async () => {
    const said = setUp(['accent']);
    expect(all('.name').map((el) => el.textContent)).toEqual(['Text', 'Accent']);
    expect(all('[aria-label^="Remove"]')).toHaveLength(1);
    await open();
    press(colour('#b0322a'));
    press(named('Remove Accent'));
    expect(said).toEqual([
      ['text', '#b0322a'],
      ['accent', null],
    ]);
  });

  it('are given names of the writer’s, each once', async () => {
    const said = setUp();
    press(one('[data-add]'));
    await settled();
    expect(document.activeElement).toBe(named('Name'));
    say(named('Name'), 'accent');
    expect(named('Name').getAttribute('aria-invalid')).toBe('true');
    say(named('Name'), 'Deep red');
    await settled();
    expect(said).toEqual([['Deep-red', '#666666']]);
    expect(document.activeElement).toBe(one('[data-add]'));
  });

  it('have no name that was left by Escape', async () => {
    const said = setUp();
    press(one('[data-add]'));
    await settled();
    write(named('Name'), 'Deep');
    expect(key('Escape')).toBe(false);
    await settled();
    expect(all('[aria-label="Name"]')).toEqual([]);
    press(one('[data-add]'));
    await settled();
    write(named('Name'), 'Deeper');
    leave(named('Name'));
    expect(said).toEqual([['Deeper', '#666666']]);
  });
});
