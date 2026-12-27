import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing } from '$lib/api/pages';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { areaWithCaptions, AWAY, isPlacedSaid, placeableOf, placedSaid } from './placing';

const figure = (id: string): Block => ({
  kind: 'figure',
  id,
  file: 'a'.repeat(64),
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
});

/** An element with a paragraph and a picture, which is given an id where it has none. */
function document() {
  const project = new Project(null);
  project.begin('The tides');
  const element = project.addChild(PROJECT, { title: 'Spring and neap' })!;
  project.transact(() =>
    writeBody(project.fragment(element, 'body')!, [paragraph([]), figure('fig-1')]),
  );
  return { project, element };
}

const picture = (element: string, steps: MapThing['place']['steps']) => ({
  page: 1,
  box: { name: 'text', nth: 0 },
  thing: { kind: 'picture' as const, place: { element, steps }, style: 'figure' },
});

describe('what can be placed', () => {
  it('is a picture in the text, named by the id of its block, at home where it was written', () => {
    const { project, element } = document();
    expect(placeableOf(project, picture(element, [{ block: 1 }]))).toEqual({
      id: 'fig-1',
      home: { element, steps: [{ block: 1 }] },
      kind: 'picture',
    });
  });

  it('is one beside another too, but not one of two texts beside each other, nor one placed already', () => {
    const { project, element } = document();
    const row = (id: string): Block => ({
      kind: 'row',
      items: [figure(`${id}-1`), figure(`${id}-2`)],
    });
    writeBody(project.fragment(element, 'body')!, [
      paragraph([]),
      figure('fig-1'),
      row('row'),
      { kind: 'parallel', left: [figure('left')], right: [paragraph([])] },
    ]);
    const other = [{ block: 2 }, { of: 1 }];
    expect(placeableOf(project, picture(element, other))).toEqual({
      id: 'row-2',
      home: { element, steps: other },
      kind: 'picture',
    });
    const beside = [{ block: 3 }, { side: 0 }, { block: 0 }];
    expect(placeableOf(project, picture(element, beside))).toBeNull();
    const placed = { area: { x: 0, y: 0, width: 1, height: 1 }, box: { carries: 'figure' } };
    expect(placeableOf(project, picture(element, [{ block: 1 }]), placed as never)).toBeNull();
    // Nor what a box is there for alone, which is moved with that.
    const box = { carries: 'element', things: [{ kind: 'picture' }] };
    const alone = { ...placed, box } as never;
    expect(placeableOf(project, picture(element, [{ block: 1 }]), alone)).toBeNull();
  });

  it('is not a paragraph', () => {
    const { project, element } = document();
    const way = picture(element, [{ block: 0 }]);
    expect(placeableOf(project, { ...way, thing: { ...way.thing, kind: 'text' } })).toBeNull();
  });
});

describe('a thing placed', () => {
  const thing = (kind: MapThing['kind'], steps: MapThing['place']['steps'], y: number) =>
    ({
      kind,
      place: { element: 'e', steps },
      style: '',
      x: 60,
      y,
      width: 200,
      height: 20,
    }) as MapThing;

  it('takes its captions along, and no other text beside it', () => {
    const project = new Project(null);
    project.begin('Tides');
    const picture: Block = {
      kind: 'figure',
      id: 'a',
      file: 'f'.repeat(64),
      extension: 'png',
      name: '',
      alt: '',
      width: 100,
    };
    const said = (words: string, kind: string) =>
      paragraph([{ kind: 'text', text: words, marks: {} }], kind);
    const element = project.addChild(PROJECT, { title: 'The sea' })!;
    writeBody(project.fragment(element, 'body')!, [
      said('Over it', 'caption'),
      picture,
      said('The tides', 'caption'),
      said('The text', 'text'),
    ]);
    const at = (kind: MapThing['kind'], block: number, y: number) => ({
      ...thing(kind, [{ block }], y),
      place: { element, steps: [{ block }] },
    });
    const box = {
      things: [at('text', 0, 60), at('picture', 1, 100), at('text', 2, 122), at('text', 3, 144)],
    } as MapBox;
    expect(areaWithCaptions(project, box, box.things[1])).toEqual({
      x: 60,
      y: 100,
      width: 200,
      height: 42,
    });
  });

  it('is a box that names it, as wide as it was and as high as what is in it, which texts give room', () => {
    const map = { left: false, margins: { inner: 50, outer: 40, top: 60, foot: 70 } };
    const rect = { x: 80, y: 100, width: 120, height: 90 };
    const placed = { id: 'fig-1', home: { element: 'e' }, kind: 'picture' as const };
    const said = placedSaid(map, { width: 400 }, rect, placed, 8);
    expect(said).toEqual({ carries: { figure: 'fig-1' }, inner: 30, top: 40, width: 120, away: 8 });
    expect(placedSaid(map, { width: 400 }, rect, placed).away).toBe(AWAY);
    expect(isPlacedSaid(said)).toBe(true);
    expect(isPlacedSaid({ carries: { element: 'e' } })).toBe(false);
  });
});
