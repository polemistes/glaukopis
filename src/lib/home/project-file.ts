/**
 * A project as one file: a project saved as a `.glaukopis`
 * file, to be carried elsewhere; and a new project made of one, whose
 * works are resolved against the library first. The file is written and
 * read by the core (`projectfile.rs`); the document, which the core does
 * not read, is the interface's, here.
 */

import * as Y from 'yjs';
import { libraryKept } from '$lib/api/library';
import {
  projectDescribe,
  projectFileRead,
  projectFileReferences,
  projectFileSettle,
  projectFileTakeIn,
  projectFileWrite,
  projectKept,
  projectLoad,
  projectReadableWrite,
  projectSaveState,
  type FileChoice,
  type Finding,
  type FoundWork,
  type ProjectInfo,
} from '$lib/api/projects';
import { inShape } from '$lib/project/model/earlier/shaping';
import { formOf } from '$lib/project/model/form';
import { recordOf } from '$lib/editor/base/references.svelte';
import { gather } from '$lib/org/folder';
import { writeProject } from '$lib/org/write';
import { TIDY } from '$lib/project/model/origins';
import { Project } from '$lib/project/model/project.svelte';
import {
  citedIds,
  citedRecords,
  keepRecords,
  rewriteReferences,
} from '$lib/project/model/rewrite-refs';
import { plainPictures } from '$lib/pictures/plain';
import { library } from '$lib/references/library.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { safeFileName } from '$lib/util/file-name';

/** What the name of a project file ends in. */
export const ENDING = 'glaukopis';

/** A name a file may have on every system, by the one rule the page has for it. */
export function fileName(name: string): string {
  return `${safeFileName(name, 'project')}.${ENDING}`;
}

/** A name no project has: the one given, or it with a number, " (2)" and on. */
export function freeName(name: string, taken: Iterable<string>): string {
  const names = new Set([...taken].map((n) => n.trim().toLowerCase()));
  const wanted = name.replace(/\s+/g, ' ').trim();
  if (!names.has(wanted.toLowerCase())) return wanted;
  for (let n = 2; ; n++) {
    const numbered = `${wanted} (${n})`;
    if (!names.has(numbered.toLowerCase())) return numbered;
  }
}

/** What is chosen for a work where nothing is said; nothing for one that is not asked about. */
export function given(finding: Finding): FileChoice | null {
  switch (finding.kind) {
    case 'differs':
      return 'library';
    case 'alike':
      if (finding.same) return null;
      return finding.certainty === 'certain' ? 'cite' : 'another';
    default:
      return null;
  }
}

/**
 * A project as it is on disk, read and not written, brought into shape as
 * it is when opened, with where things came from that is kept
 * on this computer.
 */
export async function read(info: ProjectInfo): Promise<Project> {
  await projects.closed(info.id);
  const [loaded, kept] = await Promise.all([projectLoad(info.id), projectKept(info.id)]);
  const { state, updates } = inShape(info.name, loaded.state, loaded.updates);
  const project = new Project(null);
  project.loadKept(kept);
  project.load(state, updates);
  project.begin(info.name);
  return project;
}

/**
 * Whether a project has anything of where things came from to go with it:
 * a source, what is known of an element or when it came, the source of a
 * file, or a picture, which may say where, when and with what it was made.
 */
export function hasWhence(project: Project): boolean {
  if (project.kept || project.sources.size || project.usedPictures().length) return true;
  for (const n of project.nodes.values()) if (n.made || Object.keys(n.about).length) return true;
  for (const f of project.files.values()) if (f.source || f.taken || f.madeFrom) return true;
  return false;
}

/**
 * A project read from disk made what goes to others: with
 * where things came from, put back from this computer where it was kept
 * here, where `whence`; else without it, and with its pictures given copies
 * without what they say of themselves.
 */
export async function forOthers(project: Project, whence: boolean) {
  if (whence) {
    project.putBack();
    return;
  }
  // The pictures first, while what is known of their files is still to be taken out with the rest.
  await plainPictures(project);
  project.takeOut({ mark: false });
}

/**
 * Keeps the records of the works a project cites as the library has them;
 * those it lacks, as the project has them.
 */
export async function withLibraryRecords(project: Project) {
  const cited = [...citedIds(project)];
  if (cited.length) keepRecords(project, (await libraryKept(cited)).map(recordOf));
}

/**
 * Writes a project as a file at `path`. What is written is the project as
 * it is on disk: one that is open is written there first (`flush`). The
 * works it cites are written as the library has them; those it lacks, as
 * the project has them. Where things came from goes with it where
 * `whence`, and not else (`forOthers`).
 */
export async function writeProjectFile(
  info: ProjectInfo,
  path: string,
  flush?: () => Promise<void>,
  whence = false,
): Promise<void> {
  await flush?.();
  const project = await read(info);
  try {
    await forOthers(project, whence);
    await withLibraryRecords(project);
    await projectFileWrite(
      path,
      {
        name: info.name,
        description: info.description,
        pictures: project.usedPictures().map((p) => p.hash),
        // The files it carries beside its pictures: its fonts, and the profiles of presses.
        fonts: [...project.fonts, ...project.profiles].map((file) => file.hash),
        records: citedRecords(project),
        form: formOf(project.doc),
      },
      Y.encodeStateAsUpdate(project.doc),
    );
  } finally {
    await project.close();
  }
}

/** What was made of a project file. */
export interface Made {
  info: ProjectInfo;
  /** How many works were added to the library. */
  added: number;
  /** How many pictures were added to the store. */
  pictures: number;
  /** What could not be done with the works, in words. */
  problems: string[];
}

/**
 * Makes a new project of a project file. A document that an earlier version wrote is
 * brought into shape in memory, and one that cannot be is refused before anything
 * else is done; its works are compared with the library, and where something is
 * to be chosen, `ask` is asked, which gives the choices, or nothing to
 * make nothing. Only then are its pictures and its works taken into the
 * library. Where a work is to be cited by another id than in the file, its
 * citations are written anew. The project is on disk, and is among the
 * projects, when this returns.
 */
export async function makeFromFile(
  path: string,
  ask: (name: string, works: FoundWork[]) => Promise<Record<string, FileChoice> | null>,
): Promise<Made | null> {
  const file = await projectFileRead(path);
  const { state, updates } = inShape(file.manifest.name || baseName(path), file.state);
  const project = new Project(null);
  try {
    project.load(state, updates);
    const name = freeName(
      file.manifest.name || project.name || baseName(path),
      projects.list.map((p) => p.name),
    );
    project.begin(name);
    return await make(project, name, file.manifest.description, () => projectFileTakeIn(path), ask);
  } finally {
    await project.close();
  }
}

/** The name of a file without its folder and its ending. */
export const baseName = (path: string) => path.replace(/^.*[\\/]/, '').replace(/\.[^.]*$/, '');

/**
 * Makes a new project of a project read from a file, named `name`: its
 * works are compared with the library, and where something is to be
 * chosen, `ask` is asked, which gives the choices, or nothing to make
 * nothing. When it is known that a project is made, what comes with it is
 * taken in: the pictures by `takePictures`, which gives how many the store did not
 * have, and the works. Where a work is to be cited by another id than it was, its
 * citations are written anew. The project is on disk, with its readable
 * copy, and is among the projects, when this returns.
 */
export async function make(
  project: Project,
  name: string,
  description: string,
  takePictures: () => Promise<number>,
  ask: (name: string, works: FoundWork[]) => Promise<Record<string, FileChoice> | null>,
): Promise<Made | null> {
  const records = citedRecords(project);
  const found = records.length ? await projectFileReferences(records) : [];
  let choices: Record<string, FileChoice> = {};
  if (found.some((w) => given(w.finding))) {
    const chosen = await ask(name, found);
    if (!chosen) return null;
    choices = chosen;
  }
  const pictures = await takePictures();
  const settlement = records.length ? await projectFileSettle(records, choices) : null;
  if (settlement)
    rewriteReferences(
      project,
      settlement.settled.map((s) => ({
        from: s.from,
        to: s.to,
        record: s.reference ? recordOf(s.reference) : null,
      })),
    );
  // Named as the new project is, and saved so, but not undone.
  project.doc.transact(() => project.setName(name), TIDY);

  if (settlement && (settlement.added.length || settlement.changed.length)) void library.reload();

  const made = await projects.create(name);
  let info: ProjectInfo;
  try {
    info = await projectSaveState(made.id, Y.encodeStateAsUpdate(project.doc), project.summary());
    if (description.trim()) info = await projectDescribe(made.id, description.trim());
  } catch (error) {
    // A project that holds nothing of the file is not left behind.
    await projects.remove(made.id).catch(() => {});
    throw error;
  }
  projects.put(info);
  // Its readable copy is there from the first, as it will be after every save.
  try {
    const { org, beside } = gather(project);
    await projectReadableWrite({ id: made.id }, beside, writeProject(org));
  } catch (error) {
    console.warn('the readable copy of the project could not be written', error);
  }
  return {
    info,
    added: settlement?.added.length ?? 0,
    pictures,
    problems: settlement?.problems ?? [],
  };
}
