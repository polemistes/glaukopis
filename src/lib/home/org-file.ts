/**
 * A project as Org: saved as its readable copy in a
 * folder the writer chooses, and a new project made of an Org file or of
 * the folder that holds one. The Org form is written and read here; the
 * core puts the folder together and reads it back, with the works cited
 * and the pictures beside it.
 */

import { libraryKept } from '$lib/api/library';
import {
  projectReadableRead,
  projectReadableWrite,
  type FileChoice,
  type FoundWork,
  type ProjectInfo,
} from '$lib/api/projects';
import { documents } from '$lib/document/documents.svelte';
import { bringKindsOf } from '$lib/document/kinds-of-types';
import { recordOf } from '$lib/editor/base/references.svelte';
import { countFound } from '$lib/found/gather';
import { gather } from '$lib/org/folder';
import { intoProject } from '$lib/org/of-project';
import { readProject } from '$lib/org/read';
import { writeProject } from '$lib/org/write';
import { Project } from '$lib/project/model/project.svelte';
import { keepRecords } from '$lib/project/model/rewrite-refs';
import { PROJECT, type RefRecord } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { library } from '$lib/references/library.svelte';
import { newId } from '$lib/util/id';
import {
  baseName,
  forOthers,
  freeName,
  make,
  read,
  withLibraryRecords,
  type Made,
} from './project-file';

/** What the name of an Org file ends in. */
export const ORG_ENDING = 'org';

/**
 * Writes a project's readable copy into the folder `path`: its Org form,
 * the works it cites and the pictures it shows. What is written is the
 * project as it is on disk: one that is open is written there first
 * (`flush`). The works are written as the library has them. Where things
 * came from goes with it where `whence`, and not else (`forOthers`). Files
 * of the same names that stand there already are replaced only with
 * `replace`; else it fails with the kind `there-already`.
 */
export async function writeOrgFolder(
  info: ProjectInfo,
  path: string,
  flush?: () => Promise<void>,
  whence = false,
  replace = false,
): Promise<void> {
  await flush?.();
  const project = await read(info);
  try {
    await forOthers(project, whence);
    await withLibraryRecords(project);
    const { org, beside } = gather(project);
    await projectReadableWrite({ path, replace }, beside, writeProject(org));
  } finally {
    await project.close();
  }
}

/** What was made of an Org file, and how many loose citations it has. */
export interface MadeOfOrg extends Made {
  loose: number;
}

/**
 * Makes a new project of an Org file, or of the folder that holds
 * `project.org`, as a project file is made (`make`). The works beside it
 * are cited in the Org form by their keys; each is given an id of its
 * own here, by which the library finds it, takes it in or knows it as
 * one it has. A work that is not beside it is the one among the references
 * with the key, as in a file written by hand; where there is none either, what
 * cites it is a loose citation, as from a Markdown file.
 */
export async function makeFromOrg(
  path: string,
  ask: (name: string, works: FoundWork[]) => Promise<Record<string, FileChoice> | null>,
): Promise<MadeOfOrg | null> {
  const got = await projectReadableRead(path);
  const references: RefRecord[] = got.records.map((r) => ({
    ...r,
    id: newId(),
    modified: '',
    authors: '',
    year: '',
    title: r.fields.title ?? '',
    container: '',
  }));
  await library.load();
  const ids = new Map(library.entries.map((e) => [e.key.toLowerCase(), e.id]));
  const cited = new Set<string>();
  const org = readProject(got.org, references, (key) => {
    const id = ids.get(key.toLowerCase()) ?? null;
    if (id) cited.add(id);
    return id;
  });
  const project = new Project(null);
  try {
    intoProject(org, project);
    if (cited.size) keepRecords(project, (await libraryKept([...cited])).map(recordOf));
    const folder = baseName(path.replace(/[\\/]project\.org$/i, '').replace(/[\\/]+$/, ''));
    const name = freeName(
      project.name || org.title || folder,
      projects.list.map((p) => p.name),
    );
    project.begin(name);
    // What the file calls by a form of Org's own, as a quotation, is of a kind that no document of it may have.
    await documents.load();
    bringKindsOf(project, project.tree().sequence);
    const made = await make(project, name, '', async () => got.pictures, ask);
    return made && { ...made, loose: countFound(project, PROJECT) };
  } finally {
    await project.close();
  }
}
