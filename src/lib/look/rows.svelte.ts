/**
 * The rows by which the look of a kind of paragraph or of words is set,
 * which the panel of the look of a document and the dialog for a kind of
 * the writer's own share (`LookPanel.svelte`, `PassageKindDialog.svelte`):
 * what is not said is as the kind it is based on has it. See ADR 0029.
 */

import type { DocumentFormat, KindFamily, Look, ResolvedLook } from '$lib/api/documents';
import { points } from '$lib/editor/kinds';
import { languages, t } from '$lib/i18n';
import { PLAIN_COLOURS } from '$lib/byhand/hand';
import {
  lengthOk,
  rowsOf,
  shownCm,
  toCm,
  type Choices,
  type FontGroup,
  type Row,
} from '$lib/ui/settings/rows';

// ---- the rows of a look ----

/** Where the rows of a look find it in what they set, and how they change it. */
export interface LookReach<T> {
  /** The look as it is; nothing where nothing is said of it yet. */
  get(target: T): Look | undefined;
  /** Says a measure of the look, or, with nothing, leaves it unsaid. */
  set(target: T, key: keyof Look, value: unknown): void;
}

/** The measures that are lengths, written with their unit. */
const LENGTHS: (keyof Look)[] = [
  'indentLeft',
  'indentRight',
  'firstLine',
  'spaceBefore',
  'spaceAfter',
];

/** Whether nothing is said: a measure left unsaid is as the base has it. */
export function unsaid(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

/** Whether every length of a look is written with its unit; one that is unsaid is well. */
export function lengthsOk(look: Look | undefined): boolean {
  return LENGTHS.every((key) => {
    const value = look?.[key];
    return unsaid(value) || lengthOk(String(value));
  });
}

/**
 * Says a measure of a kind in a format, or leaves it unsaid. The format
 * says nothing of a kind of which nothing is left, and has no table of
 * kinds when it is empty, so that what is saved stays small.
 */
export function setKindLook(format: DocumentFormat, id: string, key: keyof Look, value: unknown) {
  if (unsaid(value)) {
    const look = format.kinds?.[id];
    if (!look || !format.kinds) return;
    delete look[key];
    if (Object.keys(look).length) return;
    delete format.kinds[id];
    if (!Object.keys(format.kinds).length) delete format.kinds;
    return;
  }
  format.kinds ??= {};
  const look = (format.kinds[id] ??= {}) as Record<string, unknown>;
  look[key] = value;
}

/**
 * The rows by which a look is set, for a kind of one family: each measure
 * as the base has it unless something is said. A kind of paragraph has
 * them all; a kind of words only what words can have. With `sign`, a row
 * for what stands in a break. With `resolved`, the look as it will stand
 * where nothing is said, each measure of it shown in the place of "as the
 * base", so that the writer sees what the base comes to (ADR 0040).
 * Without `hints`, no row says more than its label, as in Look.
 */
export function lookRows<T>(
  family: KindFamily,
  reach: LookReach<T>,
  options: {
    sign?: boolean;
    /** Whether the rows that have a few words of help say them; so unless said otherwise. */
    hints?: boolean;
    resolved?: ResolvedLook;
    /** Where each measure is in what the rows set, for the line that says where its value comes from. */
    path?: (key: keyof Look) => string;
    /** The fonts to choose among; the font is not offered without them. */
    fonts?: FontGroup[];
    /** The measures a thing can have, in the order of the form; every one where nothing is said. */
    only?: readonly (keyof Look)[];
    /** When a measure's row is shown, where it is not always. */
    when?: Partial<Record<keyof Look, (target: T) => boolean>>;
    /** What a measure that says nothing is as: the text, for a thing printed; the base, for a kind. */
    base?: 'text';
  } = {},
): Row<T>[] {
  const { text, number, choice, length: measure, font, colour } = rowsOf<T>();
  const path = (key: keyof Look) => (options.path ? { path: options.path(key) } : {});
  const { resolved } = options;
  /** A row's words of help, where the rows say them. */
  const help = (words: string) => (options.hints === false ? undefined : words);
  const asText = options.base === 'text';
  const asBase = asText ? t('format-as-the-text') : t('format-as-the-base');
  /** "As the base (…)", with what the base comes to, where that is known. */
  const asBaseIs = (value: string | undefined) =>
    value === undefined
      ? asBase
      : asText
        ? t('format-as-the-text-is', { value })
        : t('format-as-the-base-is', { value });
  const get = (target: T, key: keyof Look) => reach.get(target)?.[key];

  /** As the base, yes, or no. */
  const yesNo = (label: string, key: keyof Look, hint?: string) =>
    choice(
      label,
      {
        get: (target) => {
          const value = get(target, key);
          return unsaid(value) ? '' : value ? 'yes' : 'no';
        },
        set: (target, value) =>
          reach.set(target, key, value === 'yes' ? true : value === 'no' ? false : undefined),
      },
      [
        ['', asBaseIs(resolved ? (resolved[key] ? t('format-yes') : t('format-no')) : undefined)],
        ['yes', t('format-yes')],
        ['no', t('format-no')],
      ],
      { hint, ...path(key) },
    );
  /** One of a few words, or as the base. */
  const oneOf = (label: string, key: keyof Look, choices: Choices) =>
    choice(
      label,
      {
        get: (target) => String(get(target, key) ?? ''),
        set: (target, value) => reach.set(target, key, value === '' ? undefined : value),
      },
      [
        [
          '',
          asBaseIs(
            resolved
              ? (choices.find(([value]) => value === String(resolved[key]))?.[1] ??
                  String(resolved[key]))
              : undefined,
          ),
        ],
        ...choices,
      ],
      path(key),
    );
  /** A length, in centimetres, or nothing for as the base, which the empty field shows. */
  const length = (label: string, key: keyof Look, hint?: string) => {
    const base = resolved ? toCm(String(resolved[key])) : null;
    return measure(
      label,
      {
        get: (target) => String(get(target, key) ?? ''),
        set: (target, value) => reach.set(target, key, value.trim() || undefined),
      },
      {
        blank: base === null ? t('format-as-the-base-blank') : String(shownCm(base)),
        hint,
        ...path(key),
      },
    );
  };

  const italic = yesNo(t('format-italic'), 'italic');
  const bold = yesNo(t('format-bold'), 'bold');
  const underline = yesNo(t('format-underline'), 'underline');
  const letters = oneOf(t('format-letters'), 'case', [
    ['none', t('format-case-none')],
    ['upper', t('format-case-upper')],
    ['smallcaps', t('format-case-smallcaps')],
  ]);
  const size = number(
    t('format-size'),
    {
      get: (target) => (get(target, 'size') as number | undefined) ?? null,
      set: (target, value) => reach.set(target, 'size', value ?? undefined),
    },
    {
      min: 5,
      max: 72,
      unit: 'pt',
      nullable: true,
      // The field is narrow: the size as it will stand, and no more, as the lengths have it.
      blank: resolved && resolved.size > 0 ? String(resolved.size) : t('format-as-the-base-blank'),
      ...path('size'),
    },
  );
  const monospace = yesNo(t('format-equal-width'), 'monospace', help(t('format-equal-width-hint')));
  /** The spacing of its lines: single, a little more, one and a half, double, or as the base. */
  const spacings: [number, string][] = [
    [1, t('format-spacing-single')],
    [1.15, (1.15).toLocaleString(languages.current)],
    [1.5, t('format-spacing-one-and-a-half')],
    [2, t('format-spacing-double')],
  ];
  const spacingWords = (n: number) =>
    spacings.find(([v]) => v === n)?.[1] ?? n.toLocaleString(languages.current);
  const lineSpacing = choice(
    t('format-line-spacing'),
    {
      get: (target) => {
        const value = get(target, 'lineSpacing');
        return unsaid(value) ? '' : (value as number);
      },
      set: (target, value) =>
        reach.set(target, 'lineSpacing', value === '' ? undefined : Number(value)),
    },
    [
      [
        '',
        asBaseIs(
          resolved && resolved.lineSpacing > 0 ? spacingWords(resolved.lineSpacing) : undefined,
        ),
      ],
      ...spacings,
    ],
    path('lineSpacing'),
  );
  const fontRow = options.fonts
    ? font(
        t('format-typeface'),
        {
          get: (target) => String(get(target, 'font') ?? ''),
          set: (target, value) => reach.set(target, 'font', value || undefined),
        },
        options.fonts,
        { blank: asBaseIs(resolved?.font || undefined), ...path('font') },
      )
    : null;
  const colourRow = colour(
    t('format-colour'),
    {
      get: (target) => String(get(target, 'colour') ?? ''),
      set: (target, value) => reach.set(target, 'colour', value || undefined),
    },
    {
      blank: asBaseIs(resolved?.colour ? colourWords(resolved.colour) : undefined),
      shown: resolved?.colour || undefined,
      ...path('colour'),
    },
  );
  const sign = options.sign
    ? text(
        t('format-break-text'),
        {
          get: (target) => String(get(target, 'text') ?? ''),
          set: (target, value) => reach.set(target, 'text', value || undefined),
        },
        {
          hint: help(t('format-break-text-hint')),
          placeholder: resolved?.text || asBase,
          literal: true,
          ...path('text'),
        },
      )
    : null;

  /** Every row, by the measure it sets, in the order of the form. */
  const keyed: [keyof Look, Row<T> | null][] =
    family === 'words'
      ? [
          ['font', fontRow],
          ['colour', colourRow],
          ['italic', italic],
          ['bold', bold],
          ['underline', underline],
          ['case', letters],
          ['monospace', monospace],
          ['size', size],
        ]
      : [
          ['font', fontRow],
          ['colour', colourRow],
          ['italic', italic],
          ['bold', bold],
          ['underline', underline],
          ['case', letters],
          [
            'align',
            oneOf(t('format-alignment'), 'align', [
              ['left', t('format-align-left')],
              ['center', t('format-align-center')],
              ['right', t('format-align-right')],
              ['justified', t('format-align-justified')],
            ]),
          ],
          ['indentLeft', length(t('format-indent-left'), 'indentLeft')],
          ['indentRight', length(t('format-indent-right'), 'indentRight')],
          [
            'firstLine',
            length(t('format-first-line'), 'firstLine', help(t('format-first-line-hint'))),
          ],
          ['spaceBefore', length(t('format-space-before'), 'spaceBefore')],
          ['spaceAfter', length(t('format-space-after'), 'spaceAfter')],
          ['size', size],
          ['lineSpacing', lineSpacing],
          ['monospace', monospace],
          [
            'keepWithNext',
            yesNo(
              t('format-keep-with-next'),
              'keepWithNext',
              help(t('format-keep-with-next-hint')),
            ),
          ],
          ['newPage', yesNo(t('format-new-page'), 'newPage')],
          ['text', sign],
        ];
  const out: Row<T>[] = [];
  for (const [key, row] of keyed) {
    if (!row || (options.only && !options.only.includes(key))) continue;
    const when = options.when?.[key];
    out.push(when ? ({ ...row, when } as Row<T>) : row);
  }
  return out;
}

/** A colour in words: the name of a plain one, else its digits. */
export function colourWords(colour: string): string {
  const plain = PLAIN_COLOURS.find(([, c]) => c === colour);
  return plain ? t(`byhand-colour-${plain[0]}`) : colour;
}

/**
 * What a look says, in a few words: "italic, 10 pt, centred". Nothing where
 * nothing is said. For the line that sums up a kind, as `levelWords` does a
 * level of headings in the format editor.
 */
export function lookWords(look: Look | undefined, family: KindFamily): string {
  if (!look) return '';
  const out: string[] = [];
  const said = (value: boolean | undefined, yes: string, no: string) => {
    if (value === true) out.push(yes);
    else if (value === false) out.push(no);
  };
  const measure = (value: string | undefined, id: string) => {
    if (!unsaid(value)) out.push(t(id, { length: String(value) }));
  };
  if (!unsaid(look.font)) out.push(String(look.font));
  if (!unsaid(look.colour)) out.push(colourWords(String(look.colour)));
  if (!unsaid(look.size)) out.push(t('format-level-size', { size: look.size as number }));
  said(look.bold, t('format-level-bold'), t('format-look-not-bold'));
  said(look.italic, t('format-level-italic'), t('format-look-not-italic'));
  said(look.underline, t('format-look-underlined'), t('format-look-not-underlined'));
  if (look.case === 'upper') out.push(t('format-level-capitals'));
  else if (look.case === 'smallcaps') out.push(t('format-level-small-caps'));
  else if (look.case === 'none') out.push(t('format-look-as-written'));
  if (family === 'paragraph') {
    if (look.align === 'left') out.push(t('format-look-left'));
    else if (look.align === 'center') out.push(t('format-level-centred'));
    else if (look.align === 'right') out.push(t('format-level-right'));
    else if (look.align === 'justified') out.push(t('format-look-justified'));
    measure(look.indentLeft, 'format-look-indent-left');
    measure(look.indentRight, 'format-look-indent-right');
    measure(look.firstLine, 'format-look-first-line');
    measure(look.spaceBefore, 'format-look-space-before');
    measure(look.spaceAfter, 'format-look-space-after');
    if (!unsaid(look.lineSpacing))
      out.push(t('format-look-line-spacing', { spacing: look.lineSpacing as number }));
  }
  said(look.monospace, t('format-look-equal-width'), t('format-look-not-equal-width'));
  if (family === 'paragraph') {
    said(look.keepWithNext, t('format-look-kept'), t('format-look-not-kept'));
    said(look.newPage, t('format-level-new-page-said'), t('format-look-no-new-page'));
    if (look.text !== undefined) out.push(t('format-look-text', { text: look.text }));
  }
  return out.join(', ');
}

/**
 * What a look comes to, in a few words: "11 pt, italic, indent on the left
 * 1cm". For the line under a kind in the layout editor that says how it
 * will stand, whatever says it. Nothing where the look is not known yet.
 */
export function resolvedWords(
  look: ResolvedLook | undefined,
  family: KindFamily,
  text?: ResolvedLook,
): string {
  if (!look) return '';
  const out: string[] = [];
  // The font and the colour where they are not the text's.
  if (look.font && look.font !== text?.font) out.push(look.font);
  if (look.colour && look.colour !== (text?.colour ?? '')) out.push(colourWords(look.colour));
  const measure = (value: string, id: string) => {
    if (points(value) !== 0) out.push(t(id, { length: value }));
  };
  if (look.size > 0) out.push(t('format-level-size', { size: look.size }));
  if (look.bold) out.push(t('format-level-bold'));
  if (look.italic) out.push(t('format-level-italic'));
  if (look.underline) out.push(t('format-look-underlined'));
  if (look.case === 'upper') out.push(t('format-level-capitals'));
  else if (look.case === 'smallcaps') out.push(t('format-level-small-caps'));
  if (family === 'paragraph') {
    if (look.align === 'center') out.push(t('format-level-centred'));
    else if (look.align === 'right') out.push(t('format-level-right'));
    else if (look.align === 'justified') out.push(t('format-look-justified'));
    else out.push(t('format-look-left'));
    measure(look.indentLeft, 'format-look-indent-left');
    measure(look.indentRight, 'format-look-indent-right');
    measure(look.firstLine, 'format-look-first-line');
    measure(look.spaceBefore, 'format-look-space-before');
    measure(look.spaceAfter, 'format-look-space-after');
    if (look.lineSpacing > 0)
      out.push(t('format-look-line-spacing', { spacing: look.lineSpacing }));
  }
  if (look.monospace) out.push(t('format-look-equal-width'));
  if (family === 'paragraph') {
    if (look.keepWithNext) out.push(t('format-look-kept'));
    if (look.newPage) out.push(t('format-level-new-page-said'));
    if (look.text) out.push(t('format-look-text', { text: look.text }));
  }
  return out.join(', ');
}
