/**
 * A box of a design of pages, by its name: what the design of the document says of it, the type's and
 * what was changed since; the same box made another, under a name of its own; and one that goes. A box
 * is said in the design it is of, `pages/<design>/boxes/<name>`, in those based on that, which say what is
 * otherwise there, and at the left of the spine in `pages/<design>/left/boxes/<name>`. Plain functions
 * over the project, tested on their own; whoever calls one that changes something makes the step of undo.
 */

import { asStep, fromStep } from '$lib/document/design-paths';
import { designOf, designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';

/** The design of pages that all others are based on, but where they say another. */
const TEXT = 'text';

type Said = Record<string, unknown>;
const isRecord = (value: unknown): value is Said =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** What is said at some steps into something; nothing where that is not there. */
const saidAt = (of: unknown, ...steps: string[]): unknown =>
  steps.reduce<unknown>((there, step) => (isRecord(there) ? there[step] : undefined), of);

/**
 * The designs of pages of the document, by their names: what its type gave, with what was changed laid over
 * that, in the order the core lays it, but for changes that are to be `without`. Worked out once where several things are
 * asked of them.
 */
export function pagesSaid(
  project: Project,
  at: string,
  without: (path: string) => boolean = () => false,
): Said {
  const { design = {}, changes = [] } = designOf(project, at);
  const root: Said = { pages: structuredClone((design as Said).pages ?? {}) };
  for (const said of changes)
    for (const path of Object.keys(said).sort()) {
      const steps = path.split('/').map(fromStep);
      if (steps[0] !== 'pages' || without(path)) continue;
      let there = root;
      for (const step of steps.slice(0, -1)) {
        if (!isRecord(there[step])) there[step] = {};
        there = there[step] as Said;
      }
      there[steps[steps.length - 1]] = structuredClone(said[path]);
    }
  return isRecord(root.pages) ? root.pages : {};
}

/** A design of pages and those it is based on, the nearest first. */
function chainOf(pages: Said, design: string): string[] {
  const out: string[] = [];
  for (let name: string | null = design; name !== null && !out.includes(name);) {
    out.push(name);
    const based: unknown = saidAt(pages, name, 'based');
    name = typeof based === 'string' ? based : name === TEXT ? null : TEXT;
  }
  return out;
}

/**
 * What a design of pages says of a box, with what those it is based on say: for both sides, nothing where its pages have
 * none such; and besides at the left of the spine, where that holds over all that is said for both.
 */
function sidesOf(pages: Said, design: string, name: string): { both: Said | null; left: Said } {
  // The box of the running text is there without a word of it, on every page that does not say it is gone.
  let out: Said | null = name === TEXT ? { carries: 'text' } : null;
  let atLeft: Said = {};
  for (const one of chainOf(pages, design).reverse()) {
    const said = saidAt(pages, one, 'boxes', name);
    if (said === null) [out, atLeft] = [null, {}];
    else if (isRecord(said)) out = { ...out, ...said };
    const there = saidAt(pages, one, 'left', 'boxes', name);
    if (isRecord(there)) atLeft = { ...atLeft, ...there };
  }
  return { both: out, left: atLeft };
}

/** What a design of pages says of a box at one side, with what those it is based on say; nothing where its pages have none such. */
export function boxSaidIn(
  project: Project,
  at: string,
  design: string,
  name: string,
  left = false,
  pages = pagesSaid(project, at),
): Said | null {
  const { both, left: atLeft } = sidesOf(pages, design, name);
  return both && left ? { ...both, ...atLeft } : both;
}

/** What is said of a box in a design itself, for both sides or at the left of the spine alone. */
export const boxSaidAt = (
  pages: Said,
  design: string,
  name: string,
  left: boolean,
): Said | null => {
  const said = saidAt(pages, design, ...(left ? ['left'] : []), 'boxes', name);
  return isRecord(said) ? said : null;
};

/**
 * The design that a box is of on pages of a design: of those that this is based on, the one furthest out that says
 * anything of it, which the others have it from.
 */
export function homeOf(
  project: Project,
  at: string,
  design: string,
  name: string,
  pages = pagesSaid(project, at),
): string {
  const says = (one: string) =>
    [false, true].some((left) => boxSaidAt(pages, one, name, left) !== null);
  return chainOf(pages, design).findLast(says) ?? design;
}

/**
 * Some changes of a box, each by its path, so that they hold on all pages that have it, whatever their design: they are
 * said in each design too that says that very thing of it itself. What a page laid by hand says of it alone stays.
 */
export function inEveryDesign(
  project: Project,
  at: string,
  changes: Readonly<Said>,
): Record<string, unknown> {
  const pages = pagesSaid(project, at);
  const others = Object.keys(pages).filter((name) => saidAt(pages, name, 'own') !== true);
  return Object.fromEntries(
    Object.entries(changes).flatMap(([path, value]) => {
      const [, design, ...rest] = path.split('/');
      const says = (name: string) => saidAt(pages, name, ...rest.map(fromStep)) !== undefined;
      const also = others.filter((name) => asStep(name) !== design && says(name));
      return [design, ...also.map(asStep)].map((name): [string, unknown] => [
        ['pages', name, ...rest].join('/'),
        value,
      ]);
    }),
  );
}

/** Where some changes say something of a box as a whole, by the path of that; with what they say deeper in it by its path. */
function placesOf(changes: Readonly<Said>, name: string): Map<string, unknown> {
  const out = new Map<string, unknown>();
  // What is said of a whole design lies under what is said of its boxes by themselves.
  for (const path of Object.keys(changes).sort()) {
    const [pages, design, ...rest] = path.split('/').map(fromStep);
    if (pages !== 'pages') continue;
    const value = changes[path];
    if (design === undefined) {
      for (const [one, said] of Object.entries(isRecord(value) ? value : {}))
        for (const [at, of] of within(said, [])) out.set(`pages/${asStep(one)}/${at}`, of);
      continue;
    }
    for (const [at, of] of within(value, rest)) out.set(`pages/${asStep(design)}/${at}`, of);
  }
  return out;

  /** Of what is said in a design at some steps of it, that which is of the box: by the way from the design. */
  function within(value: unknown, steps: readonly string[]): [string, unknown][] {
    const found: [string, unknown][] = [];
    for (const way of [
      ['boxes', name],
      ['left', 'boxes', name],
    ]) {
      if (steps.length >= way.length) {
        if (way.every((step, i) => steps[i] === step))
          found.push([steps.map(asStep).join('/'), value]);
        continue;
      }
      if (!steps.every((step, i) => way[i] === step)) continue;
      const of = way
        .slice(steps.length)
        .reduce<unknown>((at, step) => (isRecord(at) ? at[step] : undefined), value);
      if (of !== undefined) found.push([way.map(asStep).join('/'), of]);
    }
    return found;
  }
}

/** The same, where the box is another, by its name. */
const renamed = (path: string, name: string) => {
  const steps = path.split('/');
  steps[steps.indexOf('boxes') + 1] = asStep(name);
  return steps.join('/');
};

/** The elements that say something of these pages: the document, and those that it is said within. */
export const sayers = (project: Project, at: string): string[] => [
  ...new Set([at, ...project.elementsOfPages().filter((id) => project.pathTo(id).includes(at))]),
];

/** Makes another box of one: everything that the design says of that, wherever it says it, is said of the other too. */
export function copyBox(project: Project, at: string, name: string, copy: string) {
  const { design = {} } = designOf(project, at);
  for (const element of sayers(project, at)) {
    const typed = element === at ? [...placesOf(design as Said, name)] : [];
    const said = [...typed, ...placesOf(designSaidIn(project, at, element), name)];
    const changes = Object.fromEntries(
      said.map(([path, value]) => [renamed(path, copy), value === undefined ? null : value]),
    );
    if (Object.keys(changes).length) sayDesignIn(project, at, changes, element);
  }
}

/** Takes a box away wherever the design says it: what was said of it is said no more, and where the type has it, or a design that was made as a whole, it is said to be gone. */
export function letBoxGoAll(project: Project, at: string, name: string) {
  for (const element of sayers(project, at)) {
    const said = designSaidIn(project, at, element);
    const changes: Said = {};
    const own = new Set(Object.keys(said));
    const places = placesOf(said, name);
    if (element === at) {
      const { design = {} } = designOf(project, at);
      for (const path of placesOf(design as Said, name).keys()) changes[path] = null;
    }
    for (const path of places.keys())
      changes[path] = own.has(path) ? (changes[path] === null ? null : undefined) : null;
    // What is said to be gone has nothing said deeper in it.
    if (Object.keys(changes).length) sayDesignIn(project, at, changes, element);
  }
}

/** The path of a box for both sides, and that of what is otherwise at the left of the spine, whichever of the two is given. */
export function pathsOfBox(path: string): { both: string; left: string } {
  const both = path.replace('/left/boxes/', '/boxes/');
  return { both, left: both.replace(/^(pages\/[^/]+)\/boxes\//, '$1/left/boxes/') };
}

/**
 * What some settings of a box are said by, each by its path, from the path of the box on a page (`MapBox.path`): at the
 * left of the spine only where that very thing is said there, by the design or by one that it is based on, and else for
 * both sides. Of a page laid by hand (`alone`), which stands at one side at a time, they are said for both, so that they
 * hold wherever it comes to stand; and at the left as well where what is said there would hold instead. `pages` is what is
 * said of all designs (`pagesSaid`), where several boxes are asked about.
 */
export function settingsSaid(
  project: Project,
  at: string,
  path: string,
  said: Readonly<Said>,
  alone = false,
  pages?: Said,
): Record<string, unknown> {
  const { both, left } = pathsOfBox(path);
  const steps = both.split('/').map(fromStep);
  const isLeft = path === left;
  const sides =
    isLeft || alone
      ? sidesOf(pages ?? pagesSaid(project, at), steps[1], steps[steps.length - 1])
      : null;
  const atLeft = sides?.left ?? {};
  // One that only the pages at the left have is said nowhere else.
  const isLeftOnly = !!sides && !sides.both && !!Object.keys(atLeft).length;
  return Object.fromEntries(
    Object.entries(said).flatMap(([name, value]) => {
      const of = isLeftOnly ? [left] : name in atLeft ? (alone ? [both, left] : [left]) : [both];
      return of.map((path) => [`${path}/${asStep(name)}`, value]);
    }),
  );
}
