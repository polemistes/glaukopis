import { describe, expect, it } from 'vitest';
import type { MapBox } from '$lib/api/pages';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { newForBox } from '$lib/document/boxes';
import { anotherImage, elementWith } from './picture';

const picture = (hash: string, name: string) => ({ hash, name, extension: 'jpg' });
const boxOf = (carries: MapBox['carries'], said: string) => ({ carries, said }) as MapBox;

describe('an image in an element of its own', () => {
  it('is called as its file, and becomes another with the name of that, unless the writer gave it one', () => {
    const project = new Project(null);
    project.begin('The North');
    const id = newForBox(project, PROJECT, elementWith(picture('a', 'owl.at.night.jpg')));
    const box = boxOf('element', id);
    const now = () => [project.node(id)!.title, project.node(id)!.set.map((one) => one.file)];
    expect(now()).toEqual(['owl.at.night', ['a']]);
    anotherImage(project, box, picture('b', 'moon.jpg'));
    expect(now()).toEqual(['moon', ['b']]);
    project.setTitle(id, 'The mark');
    anotherImage(project, box, picture('c', 'sun.jpg'));
    expect(now()).toEqual(['The mark', ['c']]);
  });
});

describe('an image of a text that has a place of its own', () => {
  it('becomes another where it is, and the text keeps its name', () => {
    const project = new Project(null);
    project.begin('The North');
    const id = project.addChild(PROJECT, { title: 'owl', body: 'One.' })!;
    const [first, second] = [picture('a', 'owl.jpg'), picture('b', 'owl.jpg')].flatMap(
      (one) => elementWith(one).blocks,
    );
    project.transact(() => writeBody(project.fragment(id, 'body')!, [first, second]));
    const at = 'id' in second ? second.id : '';
    anotherImage(project, boxOf('figure', at), picture('c', 'moon.jpg'));
    expect(project.blocksOf(id)).toMatchObject([{ file: 'a' }, { file: 'c', id: at }]);
    expect(project.node(id)!.title).toBe('owl');
  });
});
