/**
 * What a thing printed is called, by the words a line of the pages is named
 * with (`spots.ts`): the name of its kind or part, or its level of heading.
 * The chip on the pages says it, and Look over what is pointed at.
 */

import { generatedPartWords } from '$lib/document/templates';
import { kindName } from '$lib/editor/kinds';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { partOf } from '$lib/project/parts';
import { isMade, readWhat } from './spots';

export function whatWords(what: string, project: Project): string {
  const read = readWhat(what);
  switch (read.sort) {
    case 'kind':
      return kindName(read.id, project.passageKinds);
    case 'part':
      if (isMade(read.id)) return generatedPartWords(read.id);
      return project.kind(read.id)?.name || partOf(project, read.id)?.label() || read.id;
    case 'heading':
      return t('preview-what-heading', { level: read.level });
    default:
      return t(`preview-what-${read.sort}`);
  }
}
