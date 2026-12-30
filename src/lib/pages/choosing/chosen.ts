/**
 * A type chosen for an element by the writer, as Document properties chooses
 * it and the choosing on the pages does, which the element is then typeset
 * with: where what was adjusted for all its pages and the choices that the
 * writer made go with the type it had, or something adjusted in an element is
 * of nothing that the new one has, the writer is told what that is, and asked; and so where they have changed or added something
 * among what the type that is left brought, each of which can be kept (`KeptOfType.svelte`). Then the type is held, with the options of its choices that are taken, in one
 * step of undo (`chooseType`), and the reference style follows it.
 */

import { newTextsIn, ownInType } from '$lib/document/boxes';
import { documents, templateName } from '$lib/document/documents.svelte';
import { choiceName } from '$lib/document/choices';
import { choicesOf } from '$lib/document/held-choices';
import { chooseType, goesWith, isAnother } from '$lib/document/held-types.svelte';
import { idleWith } from '$lib/document/idle';
import { t } from '$lib/i18n';
import { levelsAt } from '$lib/document/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { styleChosen } from '$lib/styles/held-styles.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { changesTold } from '../changes-told';
import { changesDone } from './changing.svelte';
import KeptOfType, { type Keeping } from './KeptOfType.svelte';

/** What a type is called, as this computer or the document has it. */
const nameOf = (project: Project, id: string) =>
  templateName(project, id) ||
  documents.templateSummary(id)?.name ||
  project.heldType(id)?.type.name ||
  id;

/**
 * Chooses a type for the document of `at`, with the options of its choices
 * that are taken, by the ids of the choices, and with `captions` a caption to
 * all that has none: what the writer is told first, and asked, and the choice.
 * What is being changed of an option is done with before. Whether it was chosen.
 */
export async function chooseTypeTold(
  project: Project,
  at: string,
  id: string,
  options: Record<string, string> = {},
  captions = false,
): Promise<boolean> {
  changesDone(project, at);
  const choices = isAnother(project, at, id)
    ? choicesOf(project, at).filter((choice) => choice.own)
    : [];
  const goes = [
    ...changesTold(project, at, await goesWith(project, at, id, options)),
    ...choices.map((choice) => t('pages-type-goes-choice', { name: choiceName(choice) })),
  ];
  const { adjusted, setAs } = await idleWith(project, at, id, options);
  const levels = levelsAt(project, at);
  const nameOfElement = (element: string) => project.node(element)?.title || t('project-untitled');
  const idle = [
    ...[...adjusted].map(([element, changes]) =>
      t('pages-type-idle-in', {
        name: nameOfElement(element),
        what: changesTold(project, at, changes).join('; '),
      }),
    ),
    ...[...setAs].map(([element, as]) =>
      t('pages-type-idle-in', {
        name: nameOfElement(element),
        what: t('pages-type-idle-set-as', { part: levels.called(as) }),
      }),
    ),
  ];
  const own = isAnother(project, at, id) ? ownInType(project, at) : [];
  const keeping: Keeping = { elements: own, place: { name: t('pages-loose-elements') } };
  if (goes.length || idle.length || own.length) {
    const isTold = goes.length > 0 || idle.length > 0;
    const message = [
      ...(goes.length ? [t('pages-type-goes'), goes.join('\n')] : []),
      ...(idle.length ? [t('pages-type-idle'), idle.join('\n')] : []),
      ...(isTold ? [t(idle.length ? 'pages-type-rest-stays' : 'pages-type-stays')] : []),
    ].join('\n\n');
    const title = t('pages-type-title', { name: nameOf(project, id) });
    const about = { project, at, called: {} };
    const props = { about, own, asks: !newTextsIn(project, at), keeping };
    const more = own.length ? { of: KeptOfType, props } : undefined;
    if (!(await confirm({ title, message, confirm: t('pages-type-choose'), more }))) return false;
  }
  try {
    await chooseType(project, at, id, options, captions, keeping);
  } catch (error) {
    notifyError(t('template-save-failed'), error);
    return false;
  }
  // The style of the type is the document's, and one no longer named goes.
  void styleChosen(project);
  return true;
}
