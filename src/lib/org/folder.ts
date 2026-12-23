/**
 * The readable copy of a project in its folder (ADR 0041, section 7): its
 * Org form, the works it cites and the pictures it shows, written anew
 * after the project is saved as a whole. Never read back, so that it
 * cannot get a project wrong: a copy that fails to be written is said in
 * the log, and nothing else.
 *
 * It is written at most once every few seconds. What is gathered of the
 * project is gathered when the window is idle; the Org form is written
 * in a thread of its own, where there is one, for a large project takes
 * a tenth of a second and more to write.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { citedRecords } from '$lib/project/model/rewrite-refs';
import type { RefRecord } from '$lib/project/model/types';
import { WorkerClient, WorkerError } from '$lib/util/worker-client';
import { orgOf } from './of-project';
import type { OrgProject } from './types';
import { writeProject } from './write';

/** What is written beside the Org form: the pictures by their hash, and the works cited. */
export interface Beside {
  pictures: string[];
  records: RefRecord[];
}

/** Writes the readable copy somewhere: the Org form, and what goes beside it. */
export type Send = (org: string, beside: Beside) => Promise<void>;

/** What a project's readable copy is made of, gathered from it as it is now. */
export function gather(project: Project): { org: OrgProject; beside: Beside } {
  return {
    org: orgOf(project),
    beside: {
      pictures: project.usedPictures().map((p) => p.hash),
      records: citedRecords(project),
    },
  };
}

/**
 * The Org writer's thread, made when it is first needed, through the one
 * client of the workers: a writer that dies or stalls fails the copy it was
 * writing, which the log says, and the next is written by one begun anew;
 * where there can be no thread, the window writes it.
 */
const writer = new WorkerClient<OrgProject>({
  name: 'the writer of the readable copy',
  make: () =>
    typeof Worker === 'undefined'
      ? null
      : new Worker(new URL('./write.worker.ts', import.meta.url), { type: 'module' }),
  here: () => ({ answer: (org) => writeProject(org) }),
  timeout: 60_000,
});

/** The Org form of a project as text: in a thread of its own where there is one. */
export async function writeElsewhere(org: OrgProject): Promise<string> {
  try {
    return await writer.ask<string>(org);
  } catch (error) {
    // What cannot be sent to the thread is written here.
    if (error instanceof WorkerError && error.failure === 'unsent') return writeProject(org);
    throw error;
  }
}

/** Writes a readable copy of what was gathered: its Org form, in a thread of its own, and what goes beside it. */
export async function sendCopy({ org, beside }: { org: OrgProject; beside: Beside }, send: Send) {
  await send(await writeElsewhere(org), beside);
}
