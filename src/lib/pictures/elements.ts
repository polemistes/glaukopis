/**
 * What the tools of pictures see of the elements of any tree (stage 8 of
 * `docs/plans/a-general-writing-program.md`): Snippets' tools, which read
 * its snippets and stacks, read elements of any project through this. An
 * element *is a picture* where its text is one figure of a file and nothing
 * else (`Project.pictureOf`); what lies under elements is read in the order
 * of the tree, each element before what is under it, each once, as the
 * surface and the outline show it. A *group* is an element with elements
 * under it, but for the top of a tree and Snippets' boxes, which hold
 * everything and are no group of pictures.
 */

import { PICTURE_ENDINGS } from '$lib/api/ocr';
import { t } from '$lib/i18n';
import { isUnlisted } from '$lib/project/elsewhere';
import type { ElementPicture } from '$lib/project/model/changing/things';
import type { Project } from '$lib/project/model/project.svelte';
import type { About } from '$lib/project/model/sources';
import type { Block } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { eachBlock } from '$lib/notebook/model/pieces';

/** An element as the tools see it. */
export interface Thing {
  id: string;
  name: string;
  made: string | null;
  tags: string[];
  seen: boolean;
  sources: string[];
  about: About;
  /** The picture its text is; none where it is not one picture. */
  picture: ElementPicture | null;
  /** Whether elements stand under it. */
  holds: boolean;
}

/** A picture an element holds in its text, which can be read: by the hash of the file its figure shows. */
export interface HeldPicture {
  hash: string;
  name: string;
  extension: string;
}

/** An element as the tools see it; none where it is not there. */
export function thingOf(project: Project, id: string): Thing | null {
  const node = project.node(id);
  if (!node || id === PROJECT) return null;
  return {
    id,
    name: node.title,
    made: node.made,
    tags: node.tags,
    seen: node.seen,
    sources: node.sources,
    about: node.about,
    picture: node.set.some((s) => s.kind === 'figure') ? project.pictureOf(id) : null,
    holds: (project.tree().children.get(id) ?? []).length > 0,
  };
}

/** The elements given and all under them, in the order of the tree, each before what is under it, each once. */
export function thingsIn(project: Project, ids: readonly string[]): Thing[] {
  const children = project.tree().children;
  const out: Thing[] = [];
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const thing = thingOf(project, id);
    if (thing) out.push(thing);
    for (const child of children.get(id) ?? []) visit(child);
  };
  ids.forEach(visit);
  return out;
}

/** The elements among these and under them that are pictures, in their order. */
export function picturesIn(project: Project, ids: readonly string[]): Thing[] {
  return thingsIn(project, ids).filter((t) => t.picture);
}

/** Whether a picture is of pixels, not a drawing: which is edited, split and straightened. */
export function ofPixels(picture: ElementPicture | null): boolean {
  return !!picture && picture.extension.toLowerCase() !== 'svg';
}

/** The elements among these and under them that are pictures of pixels, in their order. */
export function pixelPicturesIn(project: Project, ids: readonly string[]): Thing[] {
  return picturesIn(project, ids).filter((t) => ofPixels(t.picture));
}

/** The pictures the texts of blocks hold that the reading of text can read, each once, in their order. */
export function heldPicturesOf(
  blocks: Block[],
  into: HeldPicture[] = [],
  seen = new Set<string>(),
) {
  eachBlock(blocks, (b) => {
    if (b.kind !== 'figure' || !b.file || seen.has(b.file)) return;
    if (!PICTURE_ENDINGS.includes(b.extension.toLowerCase())) return;
    seen.add(b.file);
    into.push({ hash: b.file, name: b.name, extension: b.extension });
  });
  return into;
}

/** The pictures the texts of these elements and all under them hold, each once, in their order. */
export function heldPicturesIn(project: Project, ids: readonly string[]): HeldPicture[] {
  const out: HeldPicture[] = [];
  const seen = new Set<string>();
  for (const thing of thingsIn(project, ids)) heldPicturesOf(project.blocksOf(thing.id), out, seen);
  return out;
}

/** Whether an element is a group of what is under it: it holds elements, and is neither the top of its tree nor a box of Snippets. */
export function isGroup(project: Project, id: string): boolean {
  if (id === PROJECT || !project.node(id)) return false;
  if (isUnlisted(project) && project.node(id)?.parent === PROJECT) return false;
  return (project.tree().children.get(id) ?? []).length > 0;
}

/** The group an element stands in: what it stands under, where that is a group; none where it is not. */
export function groupOf(project: Project, id: string): string | null {
  const parent = project.node(id)?.parent ?? null;
  return parent && isGroup(project, parent) ? parent : null;
}

/** The name of an element as the tools say it: its name, or *Untitled*. */
export function nameOf(project: Project, id: string): string {
  return project.node(id)?.title || t('project-untitled');
}
