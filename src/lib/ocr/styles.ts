/**
 * The styles found beside the body of a PDF whose shape was kept, as the
 * one who brings it in is asked to name them: what each can be
 * made, and the first guess of a name for a kind of their own, which is
 * its look in words. Nothing is guessed of what a style means: only how it
 * looks.
 */

import type { StyleFoundView } from '$lib/api/imported';
import { kindsOfAllTypes } from '$lib/document/kinds-of-types';
import { kindName } from '$lib/editor/base/kinds';
import { t, worded } from '$lib/i18n';
import { isOfWords, OF_ANY_TEXT, ordinaryKind } from '$lib/project/model/families';

/** A size this much from the body's, the body's being 1, is smaller or larger. */
const SIZE_STEP = 0.05;

/** The look of a style in words, with a capital: "Smaller italic text", "Lines kept". */
export function lookInWords(style: StyleFoundView): string {
  const kept = style.kept ? 'yes' : 'no';
  const words: string[] = [];
  if (style.indent) words.push(t('ocr-style-indented', { kept }));
  if (style.size < 1 - SIZE_STEP) words.push(t('ocr-style-smaller', { kept }));
  else if (style.size > 1 + SIZE_STEP) words.push(t('ocr-style-larger', { kept }));
  if (style.bold) words.push(t('ocr-style-bold', { kept }));
  if (style.italic) words.push(t('ocr-style-italic', { kept }));
  let said: string;
  if (words.length || style.kept) said = t('ocr-style-guess', { kept, look: worded(words) });
  else if (style.family.trim()) said = t('ocr-style-family', { family: style.family.trim() });
  else said = t('ocr-style-other');
  said = said.replace(/\s+/g, ' ').trim();
  return said.charAt(0).toLocaleUpperCase() + said.slice(1);
}

/** What a style can be made, in the list it is chosen from: a kind of your own stands for a name to be given. */
export const OWN = '+own';

/**
 * The kinds of paragraph that a style can be made: the ordinary one first, what every text can have, and those that the
 * document types bring, by what they are called, of which the document that is brought in gets the ones that it is of
 * (`bringKindsOf`); and a kind of your own last.
 */
export function styleOptions(): { value: string; label: string }[] {
  const kinds = kindsOfAllTypes();
  const option = (id: string) => ({ value: id, label: kindName(id, kinds) });
  const ofParagraphs = (ids: readonly string[]) =>
    ids.filter((id) => id !== ordinaryKind() && !isOfWords(id, kinds)).map(option);
  return [
    option(ordinaryKind()),
    ...ofParagraphs(OF_ANY_TEXT),
    ...ofParagraphs(kinds.map(({ id }) => id)).sort((a, b) => a.label.localeCompare(b.label)),
    { value: OWN, label: t('ocr-styles-own') },
  ];
}
