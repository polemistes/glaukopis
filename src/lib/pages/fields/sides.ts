/**
 * Which of some lines there are, as a design says it: their words with a space
 * between, `top bottom`. And the two that there are: the sides of a border and
 * the lines of a table; and the line at one side of a border by itself.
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

/** The line at one side of a border: how thick it is, in points, and its colour, by its name in the document where it is said so. */
export interface Edge {
  width: number;
  colour: string;
  named?: string | null;
}

/** What is known of a line at a side: what is said of it alone, and what of all sides. */
export interface EdgeSaid {
  own: { width?: unknown; colour?: unknown; named?: string };
  all: { width?: unknown; colour?: unknown; named?: string };
}

/** The line at a side as it is, where the border has one there. */
export function edgeOf({ own, all }: EdgeSaid): Edge {
  const colour = own.colour ? own : all;
  return {
    width: Number(own.width ?? all.width ?? 0),
    colour: String(colour.colour ?? ''),
    named: colour.named ?? null,
  };
}

/** What is said of it once it is another: its thickness, and its colour. What is as that of all sides, and was not said of it, is not said. */
export function edgeSaid(now: Edge, said: EdgeSaid): (number | string | undefined)[] {
  const before = edgeOf(said);
  const isOwn = (value: unknown) => value !== undefined && value !== null;
  return [
    isOwn(said.own.width) || now.width !== before.width ? now.width : undefined,
    said.own.colour || now.colour !== before.colour ? (now.named ?? now.colour) : undefined,
  ];
}

/** The lines of a table. */
export const tableLines = (): Side[] => [
  { said: 'top', name: t('dials-line-top') },
  { said: 'head', name: t('dials-line-head') },
  { said: 'foot', name: t('dials-line-foot') },
  { said: 'rows', name: t('dials-line-rows') },
  { said: 'columns', name: t('dials-line-columns') },
  { said: 'sides', name: t('dials-line-sides') },
];
