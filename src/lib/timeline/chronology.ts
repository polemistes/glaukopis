/**
 * A chronology: everything placed in time within the element in view, as
 * a table in the order of time, with when each is and what it is. It is
 * added as an element of its own, under the element in view, to be
 * written on and printed with the document; it is a copy of what the
 * timeline knows at the moment, not a view that follows it.
 */

import { t } from '$lib/i18n';
import { saidWords } from '$lib/project/model/said-words';
import { writeBody } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { type Block, type Inline, type TableCell } from '$lib/api/text';
import { newId } from '$lib/util/id';
import { timelineOf, type Event } from './lanes';
import { describeWhen } from '$lib/project/model/solve';

/** Adds the chronology of the element in view under it. Returns the id of the element made. */
export function addChronology(project: Project, at: string): string | null {
  if (!project.node(at)) return null;
  const timeline = timelineOf(project, at, () => null);
  const events: Event[] = [
    ...timeline.lanes.flatMap((l) => l.events),
    ...timeline.elsewhere,
  ].filter((e) => Number.isFinite(e.placed.from));
  events.sort((a, b) => a.placed.from - b.placed.from || a.placed.to - b.placed.to);
  const text = (words: string): Inline[] => [{ kind: 'text', text: words, marks: {} }];
  const cell = (content: Inline[], header = false): TableCell => ({
    content: [paragraph(content)],
    colspan: 1,
    rowspan: 1,
    header,
  });
  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');
  const rows: TableCell[][] = [
    [
      cell(text(t('timeline-chronology-when')), true),
      cell(text(t('timeline-chronology-what')), true),
    ],
    ...events.map((e) => [
      cell(text(e.node.when ? describeWhen(e.node.when, nameOf, saidWords()) : '')),
      cell(text(e.name || t('project-untitled'))),
    ]),
  ];
  const table: Block = {
    kind: 'table',
    id: newId(),
    caption: [],
    rows,
    label: '',
    width: 0,
  };
  project.checkpoint();
  const id = project.addChild(at, { title: t('timeline-chronology-title') });
  if (!id) return null;
  const body = project.fragment(id, 'body');
  if (body) project.transact(() => writeBody(body, [table]));
  project.checkpoint();
  return id;
}
