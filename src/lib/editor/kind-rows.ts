/**
 * The rows by which the look of a kind of paragraph or of words of the
 * writer's own is set (`project/PassageKindDialog.svelte`): what is not
 * said is as the kind it is based on has it. See ADR 0029.
 */

import type { KindFamily, Look } from '$lib/api/documents';
import type { Carried } from './fonts.svelte';
import { languages, t } from '$lib/i18n';
import { lengthOk, rowsOf, type Choices, type Row } from '$lib/ui/settings/rows';

/** The measures that are lengths, written with their unit. */
const LENGTHS = ['indentLeft', 'indentRight', 'firstLine', 'spaceBefore', 'spaceAfter'] as const;

/** Whether nothing is said: a measure left unsaid is as the base has it. */
const unsaid = (value: unknown): boolean => value === undefined || value === null || value === '';

/** Whether every length of a look is written with its unit; one that is unsaid is well. */
export function lengthsOk(look: Look): boolean {
  return LENGTHS.every((key) => unsaid(look[key]) || lengthOk(String(look[key])));
}

/** Says a measure of a look, or, with nothing, leaves it unsaid. */
function say(look: Look, key: keyof Look, value: unknown) {
  if (unsaid(value)) delete look[key];
  else (look as Record<string, unknown>)[key] = value;
}

/**
 * The rows for a kind of one family: a kind of paragraph has them all, a
 * kind of words only what words can have. With `sign`, a row for what
 * stands in a break. `carried` are the files of fonts that the document
 * carries, to choose among.
 */
export function kindRows(
  family: KindFamily,
  { sign = false, carried }: { sign?: boolean; carried?: readonly Carried[] } = {},
): Row<Look>[] {
  const { text, number, choice, length, font, colour } = rowsOf<Look>();
  const asBase = t('format-as-the-base');

  /** As the base, yes, or no. */
  const yesNo = (label: string, key: keyof Look, hint?: string) =>
    choice(
      label,
      {
        get: (look) => (unsaid(look[key]) ? '' : look[key] ? 'yes' : 'no'),
        set: (look, value) => say(look, key, value === '' ? undefined : value === 'yes'),
      },
      [
        ['', asBase],
        ['yes', t('format-yes')],
        ['no', t('format-no')],
      ],
      { hint },
    );
  /** One of a few words, or as the base. */
  const oneOf = (label: string, key: keyof Look, choices: Choices) =>
    choice(
      label,
      {
        get: (look) => String(look[key] ?? ''),
        set: (look, value) => say(look, key, value),
      },
      [['', asBase], ...choices],
    );
  /** A length, in centimetres, or nothing for as the base. */
  const measure = (label: string, key: (typeof LENGTHS)[number], hint?: string) =>
    length(
      label,
      { get: (look) => look[key] ?? '', set: (look, value) => say(look, key, value.trim()) },
      { blank: t('format-as-the-base-blank'), hint },
    );

  const ofWords: Row<Look>[] = [
    font(
      t('format-typeface'),
      { get: (look) => look.font ?? '', set: (look, value) => say(look, 'font', value) },
      { blank: asBase, carried },
    ),
    colour(
      t('format-colour'),
      { get: (look) => look.colour ?? '', set: (look, value) => say(look, 'colour', value) },
      { blank: asBase },
    ),
    number(
      t('format-size'),
      { get: (look) => look.size ?? null, set: (look, value) => say(look, 'size', value) },
      { min: 5, max: 72, unit: 'pt', nullable: true, blank: t('format-as-the-base-blank') },
    ),
    yesNo(t('format-italic'), 'italic'),
    yesNo(t('format-bold'), 'bold'),
    yesNo(t('format-underline'), 'underline'),
    oneOf(t('format-letters'), 'case', [
      ['none', t('format-case-none')],
      ['upper', t('format-case-upper')],
      ['smallcaps', t('format-case-smallcaps')],
    ]),
  ];
  const equalWidth = yesNo(t('format-equal-width'), 'monospace', t('format-equal-width-hint'));
  if (family === 'words') return [...ofWords, equalWidth];

  return [
    ...ofWords,
    oneOf(t('format-alignment'), 'align', [
      ['left', t('format-align-left')],
      ['center', t('format-align-center')],
      ['right', t('format-align-right')],
      ['justified', t('format-align-justified')],
    ]),
    measure(t('format-indent-left'), 'indentLeft'),
    measure(t('format-indent-right'), 'indentRight'),
    measure(t('format-first-line'), 'firstLine', t('format-first-line-hint')),
    measure(t('format-space-before'), 'spaceBefore'),
    measure(t('format-space-after'), 'spaceAfter'),
    choice(
      t('format-line-spacing'),
      {
        get: (look) => look.lineSpacing ?? '',
        set: (look, value) => say(look, 'lineSpacing', value === '' ? undefined : Number(value)),
      },
      [
        ['', asBase],
        [1, t('format-spacing-single')],
        [1.15, (1.15).toLocaleString(languages.current)],
        [1.5, t('format-spacing-one-and-a-half')],
        [2, t('format-spacing-double')],
      ],
    ),
    equalWidth,
    yesNo(t('format-keep-with-next'), 'keepWithNext', t('format-keep-with-next-hint')),
    yesNo(t('format-new-page'), 'newPage'),
    ...(sign
      ? [
          text(
            t('format-break-text'),
            { get: (look) => look.text ?? '', set: (look, value) => say(look, 'text', value) },
            { hint: t('format-break-text-hint'), placeholder: asBase, literal: true },
          ),
        ]
      : []),
  ];
}
