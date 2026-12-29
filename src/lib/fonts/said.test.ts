import { expect, it } from 'vitest';
import { familyOf, isByName, isWithScripts, scriptsOf, withFamily, withScript } from './said';

const both = { family: 'Andika', scripts: { Grek: 'Literata', Hebr: 'Liberation Sans' } };

it('a font has those for scripts beside it where some are said, and is else its name alone', () => {
  const greek = withScript('Andika', 'Grek', 'Literata');
  expect(greek).toEqual({ family: 'Andika', scripts: { Grek: 'Literata' } });
  expect(withScript(greek, 'Hebr', 'Liberation Sans')).toEqual(both);
  expect(withScript(both, 'Hebr', null)).toEqual(greek);
  expect(withScript(greek, 'Grek', null)).toBe('Andika');
  expect([familyOf(both), familyOf('Andika'), scriptsOf('Andika')]).toEqual([
    'Andika',
    'Andika',
    {},
  ]);
});

it('another family has those for scripts beside it still, and one of the document’s by its name has its own', () => {
  expect(withFamily(both, 'Inter')).toEqual({ ...both, family: 'Inter' });
  expect(withFamily('Andika', 'Inter')).toBe('Inter');
  expect(withFamily(both, '@heading')).toBe('@heading');
  expect([isByName('@heading'), isByName(both)]).toEqual([true, false]);
});

it('a set of fonts by their names is no font, whatever these are called', () => {
  const sets = [{ family: 'Andika', scripts: 'Inter' }, { family: 'Andika', scripts: both }, {}];
  expect([both, ...sets, { by: 1 }, 'Andika', null].map(isWithScripts)).toEqual([
    true,
    ...Array.from({ length: 6 }, () => false),
  ]);
});
