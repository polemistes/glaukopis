/**
 * The document that the cuts of one marked area go to. The plugin for
 * Firefox and Glaukopis image grab give every cut of one marking the same
 * series, the first and each cut again. Those that wait together are made
 * one document at once (`series.ts`); one that comes later goes to the end
 * of that document, an element of its own. So which document a series went
 * to is remembered, on this computer, also when Glaukopis is closed between
 * two cuts. A document that is deleted is not gone on with: the next cut of
 * its series begins a new one.
 */

import type { InboxItem } from '$lib/api/notebook';
import type { Project } from '$lib/project/model/project.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { settings, type CutsInto } from '$lib/state/settings.svelte';

/** How many series are remembered, the last cut first. */
const REMEMBERED = 20;

/** The series of a cut of a marked area; empty for what is none. */
export const seriesOf = (item: InboxItem): string =>
  item.kind === 'region' || item.kind === 'screen' ? (item.series ?? '').trim() : '';

/** The document that the cuts of a series went to, where it is there. */
export function documentOfCuts(series: string): CutsInto | null {
  if (!series) return null;
  const known = settings.value.cutsInto.find((c) => c.series === series);
  return known && projects.list.some((p) => p.id === known.document) ? known : null;
}

/** Remembers the document that the cuts of a series went to; none, and the series is forgotten. */
export function rememberCuts(series: string, document: string | null) {
  if (!series) return;
  const others = settings.value.cutsInto.filter((c) => c.series !== series);
  const name = projects.list.find((p) => p.id === document)?.name ?? '';
  settings.set(
    'cutsInto',
    document ? [{ series, document, name }, ...others].slice(0, REMEMBERED) : others,
  );
}

/**
 * Names a document that had one cut, and has more now, by the page or the
 * window it was cut from, as several cuts that come together are named: not
 * where the writer has named it since.
 */
export function nameByPage(p: Project, given: string, cut: InboxItem) {
  const window = cut.windows?.find((w) => w.title?.trim());
  const title = cut.kind === 'screen' ? window?.title : cut.title;
  if (title?.trim() && p.name === given) p.setName(title);
}
