/**
 * Which of some lines there are, as a design says it: their words with a space
 * between, `top bottom`. And the two that there are: the sides of a border and
 * the lines of a table.
 */

import PanelBottom from '@lucide/svelte/icons/panel-bottom';
import PanelLeft from '@lucide/svelte/icons/panel-left';
import PanelRight from '@lucide/svelte/icons/panel-right';
import PanelTop from '@lucide/svelte/icons/panel-top';
import type { Component } from 'svelte';
import { t } from '$lib/i18n';

export interface Side {
  /** The word it is said by. */
  said: string;
  name: string;
  /** Shown in place of the name, which is then told when it is pointed at. */
  icon?: Component<{ size?: number | string }>;
}

/** The sides of a border; where none is said, it has them all. */
export const borderSides = (): Side[] => [
  { said: 'top', name: t('dials-side-top'), icon: PanelTop },
  { said: 'bottom', name: t('dials-side-bottom'), icon: PanelBottom },
  { said: 'start', name: t('dials-side-start'), icon: PanelLeft },
  { said: 'end', name: t('dials-side-end'), icon: PanelRight },
];

/** The lines of a table. */
export const tableLines = (): Side[] => [
  { said: 'top', name: t('dials-line-top') },
  { said: 'head', name: t('dials-line-head') },
  { said: 'foot', name: t('dials-line-foot') },
  { said: 'rows', name: t('dials-line-rows') },
  { said: 'columns', name: t('dials-line-columns') },
  { said: 'sides', name: t('dials-line-sides') },
];
