/**
 * What is said by hand of a number, in a few words, for where the text is shown as it was: which number it had then is not
 * known, but where it was typed.
 */

import type { NumberSaid } from '$lib/api/numberings';
import { t } from '$lib/i18n';
import { numberSaidIn, numbersSaidIn } from '$lib/project/model/numberings-read';

function inWords({ number, position, ...said }: NumberSaid): string {
  const isSo = (['counted', 'shown', 'again', 'joined'] as const).filter((what) => what in said);
  return [
    ...(number ? [number] : []),
    ...isSo.map((what) => t(`history-number-${said[what] ? '' : 'not-'}${what}`)),
    ...(position ? [t('history-number-position', { position })] : []),
  ].join(', ');
}

/** Of a number at a place. */
export const placeSaid = (said: unknown): string => inWords(numberSaidIn(said) ?? {});

/** Of the number of a line, in each numbering. */
export const lineSaid = (numbers: unknown): string =>
  Object.values(numbersSaidIn(numbers) ?? {})
    .map(inWords)
    .join('; ');
