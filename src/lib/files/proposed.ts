/**
 * What a file of the library may be, as the windows that give files to
 * their references show it: the going-through of many and the finding of
 * one (record 0156). Each work proposed is a work of the library, or a new
 * reference the services describe, by the number printed in the file or
 * by a search in words.
 */

import type { Proposal } from '$lib/api/files';
import {
  emptyDraft,
  type Candidate,
  type Draft,
  type Match,
  type Reason,
  type SummaryLite,
} from '$lib/api/library';
import { t } from '$lib/i18n';

/** One work proposed for a file. */
export type Proposed =
  | { kind: 'library'; match: Match }
  | {
      kind: 'new';
      candidate: Candidate;
      summary: SummaryLite;
      /** The service that described it, where a search in words found it. */
      source: string | null;
      reasons: Reason[];
    };

/** A work as the rows say it, from a draft. */
export function lite(draft: Draft): SummaryLite {
  const people = draft.names.author?.length ? draft.names.author : (draft.names.editor ?? []);
  return {
    key: draft.key,
    type: draft.type,
    authors: people.map((p) => p.family).join(', '),
    year: (draft.fields.date ?? draft.fields.year ?? '').slice(0, 4),
    title: draft.fields.title ?? '',
    container: draft.fields.journaltitle ?? draft.fields.booktitle ?? '',
  };
}

/**
 * The works proposed for a file, in order: those of the library, the most
 * certain first; then the new reference the services describe by the
 * number printed in it, or those a search in words found.
 */
export function proposedOf(p: Proposal): Proposed[] {
  const out: Proposed[] = p.matches.map((match) => ({ kind: 'library', match }));
  if (p.lookup) {
    out.push({
      kind: 'new',
      candidate: p.lookup,
      summary: lite(p.lookup.draft),
      source: null,
      reasons: [],
    });
  } else {
    for (const d of p.found ?? [])
      out.push({
        kind: 'new',
        candidate: d.candidate,
        summary: d.summary,
        source: d.source,
        reasons: d.reasons,
      });
  }
  return out;
}

/** A work proposed in a line, as a list to choose from says it. */
export function proposedWords(o: Proposed): string {
  const s = o.kind === 'library' ? o.match.summary : o.summary;
  return `${s.authors || '—'} ${s.year} · ${s.title || t('library-untitled')}`;
}

/** Whether a search in words found it. */
export function bySearch(o: Proposed): boolean {
  const reasons = o.kind === 'library' ? o.match.reasons : o.reasons;
  return reasons.some((r) => r === 'searched' || r === 'words');
}

/** What the form of a new reference is filled with: what the services said of its number, or what the name says. */
export function draftFor(p: Proposal): Draft {
  // A copy, whether what it is made from is held by a rune or not.
  if (p.lookup) return JSON.parse(JSON.stringify(p.lookup.draft)) as Draft;
  const draft = emptyDraft('book');
  if (p.named) {
    if (p.named.families.length)
      draft.names.author = p.named.families.map((family) => ({ family }));
    if (p.named.year) draft.fields.date = String(p.named.year);
    if (p.named.title) draft.fields.title = p.named.title;
  }
  return draft;
}
