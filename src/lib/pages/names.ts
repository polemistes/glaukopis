/**
 * What stands under a name of the engine's in the words of the window: the name of a message by that of a setting,
 * and what a design of pages is called.
 */

import { has, t } from '$lib/i18n';

/** `lineSpacing` as it stands in the name of a message: `line-spacing`. */
export const kebab = (id: string) =>
  id.replace(/[/:]/g, '-').replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** Whether a design of pages has a name: the writer's, or its own; but not one that was made by hand and was given none. */
export const isNamed = (name: string, called?: string): boolean =>
  !!called?.trim() || !/^(design|page)-/.test(name);

/**
 * What a design of pages is called where it is shown: what the writer called it; that of a type by its word, where
 * there is one; and else its name as it is, with its first letter large and its words apart.
 */
export function designName(name: string, called?: string): string {
  if (called?.trim()) return called.trim();
  const id = `adjust-design-${kebab(name)}`;
  if (has(id)) return t(id);
  if (!isNamed(name)) return t('pages-design-own');
  const plain = name.replaceAll(/[-_]+/g, ' ').trim() || name;
  return plain.charAt(0).toLocaleUpperCase() + plain.slice(1);
}
