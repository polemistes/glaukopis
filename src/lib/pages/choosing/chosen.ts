/**
 * A type chosen for the document of an element by the writer, as Document
 * properties chooses it and the choosing on the pages does (sketch 1 of the
 * typesetting): what the element is to say of its type is worked out from
 * what it says and what is said over it (`typeSaid`); where what was
 * adjusted for the whole document goes with the type it had, or something
 * adjusted in an element is of nothing that the new one has, the writer is
 * told what that is, and asked; then the type is held, with the options of
 * its choices that are taken, in one step of undo (`chooseType`), and the
 * reference style follows it (record 0183).
 */

import { documents, templateName, usualType } from '$lib/document/documents.svelte';
import { chooseType, goesWith } from '$lib/document/held-types.svelte';
import { idleWith } from '$lib/document/idle';
import { typeSaid } from '$lib/document/templates';
import { t } from '$lib/i18n';
import { levelsAt } from '$lib/project/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { styleChosen } from '$lib/styles/held-styles.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { changesTold } from '../changes-told';

/** The nearest element over `at` that says a type itself, whatever `at` says; nothing where none does. */
function over(project: Project, at: string): string | null {
  const way = project.pathTo(at).filter((id) => id !== at);
  return [...way].reverse().find((id) => project.node(id)?.document.template !== undefined) ?? null;
}

/**
 * What the document of `at` is where its element says nothing of its own:
 * what the nearest element over it chooses, else what the top holds, else
 * the usual.
 */
export function unsaidAt(project: Project, at: string): string {
  const setter = over(project, at);
  return (
    (setter && project.node(setter)?.document.template) ||
    project.node(PROJECT)?.heldType?.type.id ||
    usualType()
  );
}

/** What a type is called, as this computer or the document has it. */
const nameOf = (project: Project, id: string) =>
  templateName(project, id) ||
  documents.templateSummary(id)?.name ||
  project.heldType(id)?.type.name ||
  id;

/**
 * Chooses a type for the document of `at`, with the options of its choices
 * that are taken, by the ids of the choices: what the writer is told first,
 * and asked, and the choice. Whether it was chosen.
 */
export async function chooseTypeTold(
  project: Project,
  at: string,
  id: string,
  options: Record<string, string> = {},
): Promise<boolean> {
  const own = project.node(at)?.document.template;
  const said = typeSaid(id, own, unsaidAt(project, at));
  const goes = changesTold(project, goesWith(project, at, id, said));
  const { adjusted, setAs } = await idleWith(project, at, id, said, options);
  const levels = levelsAt(project, at);
  const nameOfElement = (element: string) => project.node(element)?.title || t('project-untitled');
  const idle = [
    ...[...adjusted].map(([element, changes]) =>
      t('pages-type-idle-in', {
        name: nameOfElement(element),
        what: changesTold(project, changes).join('; '),
      }),
    ),
    ...[...setAs].map(([element, as]) =>
      t('pages-type-idle-in', {
        name: nameOfElement(element),
        what: t('pages-type-idle-set-as', { part: levels.called(as) }),
      }),
    ),
  ];
  if (goes.length || idle.length) {
    const message = [
      ...(goes.length ? [t('pages-type-goes'), goes.join('\n')] : []),
      ...(idle.length ? [t('pages-type-idle'), idle.join('\n')] : []),
      t(idle.length ? 'pages-type-rest-stays' : 'pages-type-stays'),
    ].join('\n\n');
    const title = t('pages-type-title', { name: nameOf(project, id) });
    if (!(await confirm({ title, message, confirm: t('pages-type-choose') }))) return false;
  }
  try {
    await chooseType(project, at, id, said, options);
  } catch (error) {
    notifyError(t('template-save-failed'), error);
    return false;
  }
  // The style of the type is the document's, and one no longer named goes (record 0183).
  void styleChosen(project);
  return true;
}
