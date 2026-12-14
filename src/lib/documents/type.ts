/**
 * The type of a document that is made of a file, chosen where it is brought
 * in: given to it as the tab of Document properties gives one.
 */

import { templatesDesign, type TemplateGroup } from '$lib/api/templates';
import { calledName, documents } from '$lib/document/documents.svelte';
import { chooseType } from '$lib/document/held-types.svelte';
import { templateGroupWords } from '$lib/document/templates';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { styleChosen } from '$lib/styles/held-styles.svelte';
import { mayBeNameless } from './numbers';

/** The groups in the order the tab has them (`DocumentType.svelte`); the plain document stands alone there. */
const GROUPS: readonly TemplateGroup[] = [
  'own',
  'plain',
  'article',
  'book',
  'fiction',
  'poetry',
  'stage',
  'other',
  'journal',
  'publisher',
  'style-guide',
];

/** The types there are to choose among, in their groups. */
export const typesOffered = () =>
  GROUPS.flatMap((group) =>
    documents.templates
      .filter((type) => type.group === group)
      .map((type) => ({
        value: type.id,
        label: calledName(type),
        group: group === 'plain' ? undefined : templateGroupWords(group),
      })),
  );

/** Whether a type divides a document into something that may be without a name; not, where its design could not be read. */
export const typeMayBeNameless = (id: string): Promise<boolean> =>
  templatesDesign(id).then(mayBeNameless, () => false);

/** Gives a document that was just made its type, with the reference style that goes with it. */
export async function giveType(project: Project, id: string) {
  await chooseType(project, PROJECT, id, id);
  await styleChosen(project);
}
