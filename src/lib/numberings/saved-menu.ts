/**
 * The menu *Saved numberings* under the list of the numberings of an element: each set, which is added when it is chosen,
 * and what can be done with them. Replacing and deleting one is asked first, since a set is in no document and has no undo.
 */

import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { step } from './changing';
import {
  deleteSet,
  numberingsOfSet,
  renameSet,
  savedSets,
  saveSet,
  setName,
  setNamed,
  type NumberingSet,
} from './sets';

/** What is asked a name for: a set that is called something else, or the numberings that are saved. */
export interface SetNamed {
  set?: NumberingSet;
}

const sure = (what: 'replace' | 'delete', { name }: Pick<NumberingSet, 'name'>) =>
  confirm({
    title: t(`numberings-${what}-title`, { name }),
    message: t(`numberings-${what}-message`),
    confirm: t(`numberings-${what}`),
    danger: what === 'delete',
  });

/** Saves the numberings of an element in the place of a set, once it is asked whether it is to be. */
async function replaceSet(project: Project, element: string, set: NumberingSet): Promise<boolean> {
  if (!(await sure('replace', set))) return false;
  saveSet(set.name, project.node(element)?.numberings ?? [], set.id);
  return true;
}

/** Does what a name was asked for: what is said where it cannot be, else nothing. Nothing said keeps the name asked. */
export async function nameSet(
  project: Project,
  element: string,
  { set }: SetNamed,
  name: string,
): Promise<string | null> {
  if (set) return renameSet(set.id, name) ? null : t('numberings-name-taken');
  const other = setNamed(name);
  if (other) return (await replaceSet(project, element, other)) ? null : '';
  saveSet(setName(name), project.node(element)?.numberings ?? []);
  return null;
}

export function savedMenu(
  project: Project,
  element: string,
  asks: { name: (named: SetNamed) => void },
): MenuItem[] {
  const sets = savedSets();
  const hasOwn = !!project.node(element)?.numberings.length;
  const each = (
    label: string,
    action: (set: NumberingSet) => void,
    disabled = false,
  ): MenuItem => ({
    kind: 'submenu',
    label,
    disabled,
    items: sets.map((set) => ({ label: set.name, action: () => action(set) })),
  });
  return [
    ...sets.map((set) => ({
      label: set.name,
      action: () => step(project, () => project.addNumberings(element, numberingsOfSet(set))),
    })),
    { kind: 'separator' },
    { label: t('numberings-save-as'), disabled: !hasOwn, action: () => asks.name({}) },
    ...(sets.length
      ? [
          each(t('numberings-rename'), (set) => asks.name({ set })),
          each(t('numberings-replace'), (set) => void replaceSet(project, element, set), !hasOwn),
          each(
            t('numberings-delete'),
            (set) => void sure('delete', set).then((yes) => yes && deleteSet(set.id)),
          ),
        ]
      : []),
  ];
}
