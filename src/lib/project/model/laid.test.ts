import { expect, it } from 'vitest';
import { differing, laidOver, saidAll, withChanges } from './laid';

const greek = { family: 'Andika', scripts: { Grek: 'Literata' } };
const hebrew = { family: 'Inter', scripts: { Hebr: 'Liberation Sans' } };
const of = (font: unknown) => ({ fonts: { text: font }, styles: { quote: { font, size: 9 } } });

it('a font and those for scripts beside it are one thing, in every way that a design is gone through', () => {
  for (const over of ['Inter', hebrew]) {
    expect(laidOver(of(greek), of(over))).toEqual(of(over));
    expect(laidOver(of(over), of(greek))).toEqual(of(greek));
    const changes = { 'fonts/text': over, 'styles/quote/font': over };
    expect(withChanges(of(greek), changes)).toEqual(of(over));
    expect([...differing(of(greek), of(over))]).toEqual(Object.keys(changes));
  }
  expect([...saidAll(of(greek))]).toEqual([
    ['fonts/text', greek],
    ['styles/quote/font', greek],
    ['styles/quote/size', 9],
  ]);
  // Fonts of a document that are called so are a set as any other.
  const named = laidOver({ fonts: { text: 'Inter' } }, { fonts: { family: 'A', scripts: 'B' } });
  expect(named).toEqual({ fonts: { text: 'Inter', family: 'A', scripts: 'B' } });
});
