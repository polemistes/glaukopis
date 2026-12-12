import { describe, expect, it } from 'vitest';
import type { KindFamily, Look } from '$lib/api/documents';
import { setValue, valueOf, type Row, type Setting } from '$lib/ui/settings/rows';
import { kindRows, lengthsOk } from './kind-rows';

describe('the lengths of a look', () => {
  it('are well where each is written with its unit, or unsaid', () => {
    expect(lengthsOk({})).toBe(true);
    expect(lengthsOk({ indentLeft: '1.27cm', spaceAfter: '12pt', firstLine: '' })).toBe(true);
    expect(lengthsOk({ spaceBefore: '12' })).toBe(false);
    expect(lengthsOk({ indentRight: 'wide' })).toBe(false);
  });
});

describe('the rows of a look', () => {
  const rows = (family: KindFamily, sign = false): Row<Look>[] =>
    kindRows(family, { sign, fonts: [{ label: 'All', fonts: ['EB Garamond'] }] });
  const labels = (family: KindFamily) =>
    rows(family)
      .map((r) => ('label' in r ? r.label : ''))
      .filter(Boolean);
  const row = (family: KindFamily, label: string) =>
    rows(family).find((r) => 'label' in r && r.label === label) as Setting<Look>;

  it('are every measure for a kind of paragraph, and for words those words can have', () => {
    expect(labels('paragraph')).toEqual([
      'Font',
      'Colour',
      'Size',
      'Italic',
      'Bold',
      'Underlined',
      'Letters',
      'Alignment',
      'Indent on the left',
      'Indent on the right',
      'First line',
      'Space before',
      'Space after',
      'Line spacing',
      'Letters of equal width',
      'Kept with the next',
      'Begins a new page',
    ]);
    expect(labels('words')).toEqual([
      'Font',
      'Colour',
      'Size',
      'Italic',
      'Bold',
      'Underlined',
      'Letters',
      'Letters of equal width',
    ]);
    // A break has a row for its sign besides.
    expect(labels('paragraph')).toHaveLength(rows('paragraph', true).length - 1);
  });

  it('say a measure as the base, yes or no, and leave it unsaid again', () => {
    const look: Look = {};
    const italic = row('paragraph', 'Italic');
    expect(valueOf(italic, look)).toBe('');
    setValue(italic, look, 'yes');
    expect(look).toEqual({ italic: true });
    setValue(italic, look, 'no');
    expect(look).toEqual({ italic: false });
    setValue(italic, look, '');
    expect(look).toEqual({});

    const size = row('words', 'Size');
    expect(valueOf(size, look)).toBeNull();
    setValue(size, look, 11);
    expect(look.size).toBe(11);
    setValue(size, look, null);
    expect(look.size).toBeUndefined();

    const indent = row('paragraph', 'Indent on the left');
    setValue(indent, look, ' 2cm ');
    expect(look.indentLeft).toBe('2cm');
    setValue(indent, look, '');
    expect(look.indentLeft).toBeUndefined();

    const letters = row('paragraph', 'Letters');
    expect(valueOf(letters, look)).toBe('');
    setValue(letters, look, 'upper');
    expect(look.case).toBe('upper');
    setValue(letters, look, '');
    expect(look).toEqual({});

    const colour = row('words', 'Colour');
    expect(valueOf(colour, look)).toBe('');
    setValue(colour, look, '#b0322a');
    expect(look).toEqual({ colour: '#b0322a' });
    setValue(colour, look, '');
    expect(look).toEqual({});
  });

  it('offer the font as the base until one is chosen', () => {
    const look: Look = {};
    const [font] = rows('paragraph') as Setting<Look>[];
    expect(font.kind).toBe('font');
    expect(valueOf(font, look)).toBe('');
    setValue(font, look, 'EB Garamond');
    expect(look).toEqual({ font: 'EB Garamond' });
    setValue(font, look, '');
    expect(look).toEqual({});
  });
});
